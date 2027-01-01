"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getLocale, getT } from "@/i18n/server";
import type { Translator } from "@/i18n/translate";
import type { ClothingSlot } from "@/generated/prisma/client";
import { CLOSET_ACTIVITY_TAGS, CLOTHING_SLOTS, CONDITION_TAGS } from "@/lib/constants";
import { readQuantity } from "@/lib/packing-list";
import { ITEMS_PER_SAVE } from "@/lib/closet-facts";
import { recordEvent } from "@/lib/events";
import { prisma } from "@/lib/prisma";
import { deleteFiles } from "@/lib/storage";
import { requireUser } from "@/lib/trip-access";
import { takeFileRead } from "@/lib/allowances";
import type { ClosetFacts, FoundClothing } from "@/lib/closet-facts";
import { closetReaderConfigured, readClosetGroup, readClosetItem } from "@/lib/closet-reader";
import { checkUpload, storeImage, uploadErrorText } from "@/lib/uploads";

function readClosetInput(formData: FormData, t: Translator<"closet">) {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const imageUrl = String(formData.get("imageUrl") ?? "").trim() || null;
  const slot = String(formData.get("slot") ?? "");
  const quantity = readQuantity(formData.get("quantity"));
  const tempMinRaw = String(formData.get("tempMin") ?? "").trim();
  const tempMaxRaw = String(formData.get("tempMax") ?? "").trim();
  const conditions = formData
    .getAll("conditions")
    .map(String)
    .filter((tag) => CONDITION_TAGS.includes(tag as (typeof CONDITION_TAGS)[number]));
  const goreTex = formData.get("goreTex") === "yes";
  const driFit = formData.get("driFit") === "yes";
  const activities = formData
    .getAll("activities")
    .map(String)
    .filter((tag) => (CLOSET_ACTIVITY_TAGS as readonly string[]).includes(tag));

  if (!name) return { error: t("errors.name") };
  if (!CLOTHING_SLOTS.includes(slot as (typeof CLOTHING_SLOTS)[number])) {
    return { error: t("errors.slot") };
  }
  if (quantity == null) return { error: t("errors.quantity") };
  if (imageUrl && !/^https?:\/\//i.test(imageUrl)) {
    return { error: t("errors.imageUrl") };
  }

  const tempMin = tempMinRaw ? Number(tempMinRaw) : null;
  const tempMax = tempMaxRaw ? Number(tempMaxRaw) : null;
  if ((tempMinRaw && !Number.isFinite(tempMin)) || (tempMaxRaw && !Number.isFinite(tempMax))) {
    return { error: t("errors.tempNumbers") };
  }
  if (tempMin != null && tempMax != null && tempMax < tempMin) {
    return { error: t("errors.tempOrder") };
  }

  return {
    name,
    description,
    imageUrl,
    slot: slot as ClothingSlot,
    quantity,
    tempMin,
    tempMax,
    conditions,
    activities,
    goreTex,
    driFit,
  };
}

/** Describe an uploaded clothing photo so the add form can be filled in before saving. */
export async function scanClosetItem(
  formData: FormData,
): Promise<{ status: "read"; facts: ClosetFacts } | { status: "unavailable" } | { status: "error"; error: string }> {
  const user = await requireUser();
  const t = await getT("closet");
  const checked = checkUpload(formData.get("file"));
  if (checked.status === "empty") return { status: "error", error: t("errors.chooseImage") };
  if (checked.status === "invalid") return { status: "error", error: await uploadErrorText(checked.error) };
  if (!closetReaderConfigured()) return { status: "unavailable" };
  if (!(await takeFileRead(user.id))) {
    recordEvent("fileRead", { userId: user.id }, { kind: "clothing", outcome: "limit" });
    return { status: "error", error: (await getT("common"))("aiLimit") };
  }

  const facts = await readClosetItem(
    user.id,
    new Uint8Array(await checked.file.arrayBuffer()),
    checked.file.type,
    await getLocale(),
  );
  recordEvent("fileRead", { userId: user.id }, { kind: "clothing", outcome: facts && facts !== "not-clothing" ? "read" : "failed" });
  if (facts === "not-clothing") {
    return { status: "error", error: t("errors.notClothing") };
  }
  if (!facts) return { status: "error", error: t("errors.readFailed") };
  return { status: "read", facts };
}

/** Lists the clothes in a photo of several. The photo isn't kept: the browser cuts out a picture of each item. */
export async function scanClosetGroup(formData: FormData): Promise<{ items: FoundClothing[] } | { error: string }> {
  const user = await requireUser();
  const t = await getT("closet");
  const checked = checkUpload(formData.get("file"));
  if (checked.status === "empty") return { error: t("errors.chooseImage") };
  if (checked.status === "invalid") return { error: await uploadErrorText(checked.error) };
  if (!closetReaderConfigured()) return { error: t("errors.groupFailed") };
  if (!(await takeFileRead(user.id))) {
    recordEvent("fileRead", { userId: user.id }, { kind: "clothing", outcome: "limit" });
    return { error: (await getT("common"))("aiLimit") };
  }
  const items = await readClosetGroup(user.id, new Uint8Array(await checked.file.arrayBuffer()), checked.file.type, await getLocale());
  recordEvent("fileRead", { userId: user.id }, { kind: "clothing", outcome: items?.length ? "read" : "failed" });
  if (!items) return { error: t("errors.groupFailed") };
  return items.length > 0 ? { items } : { error: t("errors.noClothes") };
}

const temperature = z.number().min(-60).max(60).nullable();
const NewItems = z
  .array(
    z.object({
      name: z.string().trim().min(1).max(200),
      description: z.string().max(1000).nullable(),
      slot: z.enum(CLOTHING_SLOTS),
      quantity: z.number().int().min(1).max(99),
      tempMin: temperature,
      tempMax: temperature,
      conditions: z.array(z.enum(CONDITION_TAGS)),
      activities: z.array(z.enum(CLOSET_ACTIVITY_TAGS)),
      goreTex: z.boolean(),
      driFit: z.boolean(),
    }),
  )
  .min(1)
  .max(ITEMS_PER_SAVE);
export type NewClosetItem = z.infer<typeof NewItems>[number];

/** Adds several items at once: all of them or, after a problem, none. An item's picture is in `photo-` and its place in the list. */
export async function addClosetItems(formData: FormData): Promise<{ ok: true } | { error: string }> {
  const user = await requireUser();
  const t = await getT("closet");
  let sent: unknown = null;
  try {
    sent = JSON.parse(String(formData.get("items") ?? ""));
  } catch {}
  const items = NewItems.safeParse(sent);
  if (!items.success) return { error: t("errors.saveSeveral") };

  const keys: (string | null)[] = [];
  try {
    for (const index of items.data.keys()) {
      const stored = await storeImage(formData.get(`photo-${index}`), `closet/${user.id}`);
      if ("error" in stored && stored.error) {
        await deleteFiles(keys);
        return { error: stored.error };
      }
      keys.push("key" in stored && stored.key ? stored.key : null);
    }
    await prisma.closetItem.createMany({ data: items.data.map((item, index) => ({ ...item, userId: user.id, imageKey: keys[index] })) });
  } catch (error) {
    await deleteFiles(keys);
    throw error;
  }
  revalidatePath("/closet");
  return { ok: true };
}

export async function createClosetItem(_: unknown, formData: FormData) {
  const user = await requireUser();
  const t = await getT("closet");
  const parsed = readClosetInput(formData, t);
  if ("error" in parsed) return parsed;

  const stored = await storeImage(formData.get("file"), `closet/${user.id}`);
  if ("error" in stored) return stored;

  await prisma.closetItem.create({
    data: {
      userId: user.id,
      name: parsed.name,
      description: parsed.description,
      imageUrl: parsed.imageUrl,
      imageKey: "key" in stored ? stored.key : null,
      slot: parsed.slot,
      quantity: parsed.quantity,
      tempMin: parsed.tempMin,
      tempMax: parsed.tempMax,
      conditions: parsed.conditions,
      activities: parsed.activities,
      goreTex: parsed.goreTex,
      driFit: parsed.driFit,
    },
  });

  revalidatePath("/closet");
  return { ok: true };
}

export async function updateClosetItem(itemId: string, _: unknown, formData: FormData) {
  const user = await requireUser();
  const t = await getT("closet");
  const item = await prisma.closetItem.findFirst({ where: { id: itemId, userId: user.id } });
  if (!item) return { error: t("errors.notFound") };
  const parsed = readClosetInput(formData, t);
  if ("error" in parsed) return parsed;

  const stored = await storeImage(formData.get("file"), `closet/${user.id}`);
  if ("error" in stored) return stored;

  const imageKey = "key" in stored ? stored.key : parsed.imageUrl ? null : item.imageKey;
  const imageUrl = parsed.imageUrl ?? ("key" in stored ? null : item.imageUrl);

  await prisma.closetItem.update({
    where: { id: itemId },
    data: {
      name: parsed.name,
      description: parsed.description,
      imageUrl,
      imageKey,
      slot: parsed.slot,
      quantity: parsed.quantity,
      tempMin: parsed.tempMin,
      tempMax: parsed.tempMax,
      conditions: parsed.conditions,
      activities: parsed.activities,
      goreTex: parsed.goreTex,
      driFit: parsed.driFit,
    },
  });
  if (item.imageKey !== imageKey) await deleteFiles([item.imageKey]);

  revalidatePath("/closet");
  return { ok: true };
}

export async function deleteClosetItem(itemId: string) {
  const user = await requireUser();
  const t = await getT("closet");
  const item = await prisma.closetItem.findFirst({ where: { id: itemId, userId: user.id } });
  if (!item) return { error: t("errors.notFound") };
  await prisma.closetItem.delete({ where: { id: itemId } });
  await deleteFiles([item.imageKey]);
  revalidatePath("/closet");
  return { ok: true };
}
