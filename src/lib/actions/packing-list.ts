"use server";

import type { PackingCategory as PrismaCategory, LuggageKind as PrismaKind } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";
import { getT } from "@/i18n/server";
import { collectPackingSuggestions } from "@/lib/actions/packing";
import type { SuggestClothesStep } from "@/lib/suggest-clothes-steps";
import { prisma } from "@/lib/prisma";
import {
  categoryForSlot,
  isLuggageKind,
  isPackingCategory,
  readQuantity,
} from "@/lib/packing-list";
import { notifyUsers } from "@/lib/notify";
import { itemsToAdd, MAX_SAVED_LISTS, mergeItems, sameName } from "@/lib/saved-packing";
import { requireTrip } from "@/lib/trip-access";

type ActionState = { error?: string; ok?: boolean; count?: number; skipped?: number } | null;

function cleanName(value: FormDataEntryValue | null) {
  return String(value ?? "").trim().slice(0, 80);
}

/** Whose bags someone may pack: their own, and those of travelers without an account, who can't pack for themselves here. */
const packableBy = (tripId: string, userId: string) => ({ OR: [{ id: userId }, { guestTripId: tripId }] });

async function ownedLuggage(tripId: string, userId: string, luggageId: string) {
  return prisma.luggage.findFirst({ where: { id: luggageId, tripId, user: packableBy(tripId, userId) } });
}

/** An item in one of those bags. */
function packableItem(tripId: string, userId: string, itemId: string) {
  return prisma.packingItem.findFirst({
    where: { id: itemId, luggage: { tripId, user: packableBy(tripId, userId) } },
    include: { luggage: { select: { userId: true } } },
  });
}

/** The person a new bag or a tick is for: a traveler without an account when one is named, otherwise the one signed in. */
async function packingFor(tripId: string, userId: string, forId: string) {
  if (!forId || forId === userId) return userId;
  const guest = await prisma.tripMember.findFirst({
    where: { tripId, userId: forId, status: "ACCEPTED", user: { guestTripId: tripId } },
    select: { userId: true },
  });
  return guest?.userId ?? null;
}

async function takenClosetIds(tripId: string, userId: string) {
  const rows = await prisma.packingItem.findMany({
    where: { closetItemId: { not: null }, luggage: { tripId, userId } },
    select: { closetItemId: true },
  });
  return new Set(rows.map((row) => row.closetItemId).filter((id): id is string => Boolean(id)));
}

export async function createLuggage(tripId: string, _state: ActionState, formData: FormData) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const name = cleanName(formData.get("name"));
  const kind = String(formData.get("kind") ?? "");
  if (!name) return { error: t("errors.nameBag") };
  if (!isLuggageKind(kind)) return { error: t("errors.chooseKind") };
  const ownerId = await packingFor(tripId, user.id, String(formData.get("forId") ?? ""));
  if (!ownerId) return { error: t("errors.notAvailable") };
  const count = await prisma.luggage.count({ where: { tripId, userId: ownerId } });
  await prisma.luggage.create({
    data: { tripId, userId: ownerId, name, kind: kind as PrismaKind, sortOrder: count },
  });
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

export async function updateLuggage(tripId: string, luggageId: string, _state: ActionState, formData: FormData) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const luggage = await ownedLuggage(tripId, user.id, luggageId);
  if (!luggage) return { error: t("errors.bagNotYours") };
  const name = cleanName(formData.get("name"));
  const kind = String(formData.get("kind") ?? "");
  if (!name) return { error: t("errors.nameBag") };
  if (!isLuggageKind(kind)) return { error: t("errors.chooseKind") };
  await prisma.luggage.update({ where: { id: luggage.id }, data: { name, kind: kind as PrismaKind } });
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

export async function clearLuggageItems(tripId: string, luggageId: string) {
  const t = await getT("packing");
  if (process.env.NODE_ENV === "production") return { error: t("errors.notAvailable") };
  const { user } = await requireTrip(tripId);
  const luggage = await ownedLuggage(tripId, user.id, luggageId);
  if (!luggage) return { error: t("errors.bagNotYours") };
  await prisma.packingItem.deleteMany({ where: { luggageId: luggage.id } });
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

export async function deleteLuggage(tripId: string, luggageId: string) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const luggage = await ownedLuggage(tripId, user.id, luggageId);
  if (!luggage) return { error: t("errors.bagNotYours") };
  await prisma.luggage.delete({ where: { id: luggage.id } });
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

export async function createPackingItem(tripId: string, luggageId: string, _state: ActionState, formData: FormData) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const luggage = await ownedLuggage(tripId, user.id, luggageId);
  if (!luggage) return { error: t("errors.bagNotYours") };
  const quantity = readQuantity(formData.get("quantity"));
  if (quantity == null) return { error: t("errors.quantity") };
  const categoryValue = String(formData.get("category") ?? "");
  if (!isPackingCategory(categoryValue)) return { error: t("errors.chooseCategory") };

  const closetItemId = String(formData.get("closetItemId") ?? "");
  let name = cleanName(formData.get("name"));
  let category = categoryValue;
  if (closetItemId) {
    // Your clothes go in your own bags.
    if (luggage.userId !== user.id) return { error: t("errors.closetNotYours") };
    const closetItem = await prisma.closetItem.findFirst({ where: { id: closetItemId, userId: user.id } });
    if (!closetItem) return { error: t("errors.closetNotYours") };
    const taken = await takenClosetIds(tripId, user.id);
    if (taken.has(closetItem.id)) return { error: t("errors.closetTaken") };
    if (!name) name = closetItem.name;
    if (!formData.get("category")) category = categoryForSlot(closetItem.slot);
  }
  if (!name) return { error: t("errors.nameItem") };

  const count = await prisma.packingItem.count({ where: { luggageId: luggage.id } });
  await prisma.packingItem.create({
    data: {
      luggageId: luggage.id,
      name,
      category: category as PrismaCategory,
      quantity,
      closetItemId: closetItemId || null,
      sortOrder: count,
    },
  });
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

export async function updatePackingItem(tripId: string, itemId: string, _state: ActionState, formData: FormData) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const item = await packableItem(tripId, user.id, itemId);
  if (!item) return { error: t("errors.itemNotYours") };
  const name = cleanName(formData.get("name"));
  const category = String(formData.get("category") ?? "");
  const luggageId = String(formData.get("luggageId") ?? "");
  const quantity = readQuantity(formData.get("quantity"));
  if (!name) return { error: t("errors.nameItem") };
  if (!isPackingCategory(category)) return { error: t("errors.chooseCategory") };
  if (quantity == null) return { error: t("errors.quantity") };
  const luggage = await ownedLuggage(tripId, user.id, luggageId);
  if (luggage?.userId !== item.luggage.userId) return { error: t("errors.chooseBag") };
  await prisma.packingItem.update({
    where: { id: item.id },
    data: { name, category: category as PrismaCategory, quantity, luggageId: luggage.id },
  });
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

export async function deletePackingItem(tripId: string, itemId: string) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const item = await packableItem(tripId, user.id, itemId);
  if (!item) return { error: t("errors.itemNotYours") };
  await prisma.packingItem.delete({ where: { id: item.id } });
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

export async function movePackingItem(tripId: string, itemId: string, luggageId: string) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const item = await packableItem(tripId, user.id, itemId);
  if (!item) return { error: t("errors.itemNotYours") };
  if (item.luggageId === luggageId) return { ok: true };
  const luggage = await ownedLuggage(tripId, user.id, luggageId);
  if (luggage?.userId !== item.luggage.userId) return { error: t("errors.bagNotYours") };
  const count = await prisma.packingItem.count({ where: { luggageId: luggage.id } });
  await prisma.packingItem.update({
    where: { id: item.id },
    data: { luggageId: luggage.id, sortOrder: count },
  });
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

export async function setPackingItemPacked(tripId: string, itemId: string, packed: boolean) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const item = await packableItem(tripId, user.id, itemId);
  if (!item) return { error: t("errors.itemNotYours") };
  await prisma.packingItem.update({ where: { id: item.id }, data: { packed } });
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

export async function addClosetItems(tripId: string, luggageId: string, _state: ActionState, formData: FormData) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const luggage = await ownedLuggage(tripId, user.id, luggageId);
  if (luggage?.userId !== user.id) return { error: t("errors.bagNotYours") };
  const ids = formData.getAll("closetItemId").map(String).filter(Boolean);
  if (ids.length === 0) return { error: t("errors.chooseCloset") };
  const closetItems = await prisma.closetItem.findMany({ where: { userId: user.id, id: { in: ids } } });
  const taken = await takenClosetIds(tripId, user.id);
  const fresh = closetItems.filter((item) => !taken.has(item.id));
  if (fresh.length === 0) return { error: t("errors.closetAllTaken") };
  const count = await prisma.packingItem.count({ where: { luggageId: luggage.id } });
  await prisma.packingItem.createMany({
    data: fresh.map((item, index) => ({
      luggageId: luggage.id,
      name: item.name,
      category: categoryForSlot(item.slot) as PrismaCategory,
      closetItemId: item.id,
      sortOrder: count + index,
    })),
  });
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

export async function addSuggestedClothes(
  tripId: string,
  _state: ActionState,
  formData: FormData,
  onStep?: (step: SuggestClothesStep) => void | Promise<void>,
) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const collected = await collectPackingSuggestions(tripId, onStep);
  if ("error" in collected) return collected;
  const uniqueIds = [...new Set(collected.suggestions.map((suggestion) => suggestion.closetItemId))];
  const byId = new Map(collected.items.map((item) => [item.id, item]));
  const taken = await takenClosetIds(tripId, user.id);
  const fresh = uniqueIds.flatMap((id) => {
    const item = byId.get(id);
    if (!item || taken.has(item.id)) return [];
    const related = collected.suggestions.filter((suggestion) => suggestion.closetItemId === id);
    const quantity = related.reduce((max, suggestion) => Math.max(max, suggestion.quantity), 1);
    const note = related.find((suggestion) => suggestion.note)?.note ?? null;
    return [{ item, quantity, note }];
  });
  if (fresh.length === 0) {
    return { error: t("errors.nothingNew") };
  }

  await onStep?.("save");
  const requestedId = String(formData.get("luggageId") ?? "");
  let luggage = requestedId ? await ownedLuggage(tripId, user.id, requestedId) : null;
  if (luggage?.userId !== user.id) {
    luggage = await prisma.luggage.findFirst({
      where: { tripId, userId: user.id },
      orderBy: { sortOrder: "asc" },
    });
  }
  if (!luggage) return { error: t("errors.addBagFirst") };

  const count = await prisma.packingItem.count({ where: { luggageId: luggage.id } });
  await prisma.packingItem.createMany({
    data: fresh.map((entry, index) => ({
      luggageId: luggage.id,
      name: entry.item.name,
      category: categoryForSlot(entry.item.slot) as PrismaCategory,
      closetItemId: entry.item.id,
      quantity: entry.quantity,
      note: entry.note,
      sortOrder: count + index,
    })),
  });
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true, count: fresh.length };
}

async function bagForSharedCheck(tripId: string, userId: string, luggageId: string) {
  const chosen = luggageId ? await prisma.luggage.findFirst({ where: { id: luggageId, tripId, userId } }) : null;
  if (chosen) return chosen;
  const existing = await prisma.luggage.findFirst({
    where: { tripId, userId },
    orderBy: { sortOrder: "asc" },
  });
  if (existing) return existing;
  return prisma.luggage.create({
    data: { tripId, userId, name: (await getT("packing"))("bag.defaultName"), kind: "PACK" },
  });
}

/**
 * Reads the optional "luggageId" field of a shared-item form: the bag this
 * person wants their own copy in. "" means the list's default bag; undefined
 * means the form had no bag field, so nothing changes.
 */
async function readSharedBag(tripId: string, userId: string, formData: FormData) {
  if (!formData.has("luggageId")) return { luggageId: undefined };
  const luggageId = String(formData.get("luggageId") ?? "");
  if (!luggageId) return { luggageId: null };
  const luggage = await prisma.luggage.findFirst({ where: { id: luggageId, tripId, userId } });
  if (!luggage) return { error: true as const };
  return { luggageId: luggage.id };
}

/** Saves one person's bag for a shared item, moving their copy if it is already in a bag. */
async function setSharedBag(sharedItemId: string, userId: string, luggageId: string | null) {
  const existing = await prisma.sharedPackingCheck.findUnique({
    where: { sharedItemId_userId: { sharedItemId, userId } },
    include: { packingItem: { select: { id: true, luggageId: true } } },
  });
  if (existing?.packingItem) {
    if (luggageId && existing.packingItem.luggageId !== luggageId) {
      const count = await prisma.packingItem.count({ where: { luggageId } });
      await prisma.packingItem.update({
        where: { id: existing.packingItem.id },
        data: { luggageId, sortOrder: count },
      });
    }
    return;
  }
  if (existing) {
    await prisma.sharedPackingCheck.update({ where: { id: existing.id }, data: { luggageId } });
  } else if (luggageId) {
    await prisma.sharedPackingCheck.create({ data: { sharedItemId, userId, luggageId } });
  }
}

export async function createSharedPackingItem(tripId: string, _state: ActionState, formData: FormData) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const name = cleanName(formData.get("name"));
  const category = String(formData.get("category") ?? "");
  const quantity = readQuantity(formData.get("quantity"));
  if (!name) return { error: t("errors.nameItem") };
  if (!isPackingCategory(category)) return { error: t("errors.chooseCategory") };
  if (quantity == null) return { error: t("errors.quantity") };
  const packerId = await packingFor(tripId, user.id, String(formData.get("forId") ?? ""));
  if (!packerId) return { error: t("errors.notAvailable") };
  const bag = await readSharedBag(tripId, packerId, formData);
  if ("error" in bag) return { error: t("errors.chooseBag") };
  const count = await prisma.sharedPackingItem.count({ where: { tripId } });
  const created = await prisma.sharedPackingItem.create({
    data: { tripId, name, category: category as PrismaCategory, quantity, sortOrder: count },
  });
  if (bag.luggageId) await setSharedBag(created.id, packerId, bag.luggageId);
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

export async function updateSharedPackingItem(tripId: string, itemId: string, _state: ActionState, formData: FormData) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const item = await prisma.sharedPackingItem.findFirst({ where: { id: itemId, tripId, onePerson: false } });
  if (!item) return { error: t("errors.notShared") };
  const name = cleanName(formData.get("name"));
  const category = String(formData.get("category") ?? "");
  const quantity = readQuantity(formData.get("quantity"));
  if (!name) return { error: t("errors.nameItem") };
  if (!isPackingCategory(category)) return { error: t("errors.chooseCategory") };
  if (quantity == null) return { error: t("errors.quantity") };
  const packerId = await packingFor(tripId, user.id, String(formData.get("forId") ?? ""));
  if (!packerId) return { error: t("errors.notAvailable") };
  const bag = await readSharedBag(tripId, packerId, formData);
  if ("error" in bag) return { error: t("errors.chooseBag") };
  if (bag.luggageId !== undefined) await setSharedBag(item.id, packerId, bag.luggageId);
  const checks = await prisma.sharedPackingCheck.findMany({
    where: { sharedItemId: item.id, packingItemId: { not: null } },
    select: { packingItemId: true },
  });
  await prisma.$transaction([
    prisma.sharedPackingItem.update({
      where: { id: item.id },
      data: { name, category: category as PrismaCategory, quantity },
    }),
    ...checks.flatMap((check) =>
      check.packingItemId
        ? [
            prisma.packingItem.update({
              where: { id: check.packingItemId },
              data: { name, category: category as PrismaCategory, quantity },
            }),
          ]
        : [],
    ),
  ]);
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

export async function deleteSharedPackingItem(tripId: string, itemId: string) {
  const t = await getT("packing");
  await requireTrip(tripId);
  const item = await prisma.sharedPackingItem.findFirst({ where: { id: itemId, tripId } });
  if (!item) return { error: t("errors.notShared") };
  await prisma.sharedPackingItem.delete({ where: { id: item.id } });
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

export async function setSharedPackingChecked(tripId: string, itemId: string, checked: boolean, luggageId: string, forId = "") {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const packerId = await packingFor(tripId, user.id, forId);
  if (!packerId) return { error: t("errors.notAvailable") };
  const shared = await prisma.sharedPackingItem.findFirst({ where: { id: itemId, tripId } });
  if (!shared) return { error: t("errors.notShared") };
  if (shared.onePerson && shared.bringerId !== packerId) return { error: t("errors.notBringer") };
  const existing = await prisma.sharedPackingCheck.findUnique({
    where: { sharedItemId_userId: { sharedItemId: shared.id, userId: packerId } },
    include: { packingItem: true },
  });

  if (!checked) {
    if (existing?.packingItem) {
      await prisma.packingItem.update({ where: { id: existing.packingItem.id }, data: { packed: false } });
    }
    revalidatePath(`/trips/${tripId}/packing`);
    return { ok: true };
  }

  if (existing?.packingItem) {
    await prisma.packingItem.update({ where: { id: existing.packingItem.id }, data: { packed: true } });
    revalidatePath(`/trips/${tripId}/packing`);
    return { ok: true };
  }

  const luggage = await bagForSharedCheck(tripId, packerId, existing?.luggageId || luggageId);
  const count = await prisma.packingItem.count({ where: { luggageId: luggage.id } });
  const packingItem = await prisma.packingItem.create({
    data: {
      luggageId: luggage.id,
      name: shared.name,
      category: shared.category,
      quantity: shared.quantity,
      packed: true,
      sortOrder: count,
    },
  });
  if (existing) {
    await prisma.sharedPackingCheck.update({
      where: { id: existing.id },
      data: { packingItemId: packingItem.id },
    });
  } else {
    await prisma.sharedPackingCheck.create({
      data: { sharedItemId: shared.id, userId: packerId, packingItemId: packingItem.id },
    });
  }
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

/** Reads who brings a group item: "" means nobody has taken it on yet. */
async function readBringer(tripId: string, formData: FormData) {
  const bringerId = String(formData.get("bringerId") ?? "");
  if (!bringerId) return { bringerId: null };
  const member = await prisma.tripMember.findFirst({ where: { tripId, userId: bringerId, status: "ACCEPTED" }, select: { userId: true } });
  return member ? { bringerId: member.userId } : { error: true as const };
}

/** Tells someone they were asked to bring something. */
async function askToBring(tripId: string, bringerId: string | null, actor: { id: string; name?: string | null }, item: string) {
  if (!bringerId || bringerId === actor.id) return;
  await notifyUsers(
    tripId,
    [bringerId],
    { kind: "PACKING", message: "bringAsked", values: { name: actor.name ?? "", item }, href: `/trips/${tripId}/packing` },
    actor.id,
  );
}

/** Takes the item out of the bag of whoever was going to bring it, since it is someone else's now. */
async function handOver(itemId: string) {
  const checks = await prisma.sharedPackingCheck.findMany({ where: { sharedItemId: itemId }, select: { packingItemId: true } });
  await prisma.$transaction([
    prisma.sharedPackingCheck.deleteMany({ where: { sharedItemId: itemId } }),
    prisma.packingItem.deleteMany({ where: { id: { in: checks.flatMap((check) => check.packingItemId ?? []) } } }),
  ]);
}

/** Adds something the group needs once, or changes it when `itemId` is given. */
export async function saveGroupItem(tripId: string, itemId: string | null, _state: ActionState, formData: FormData) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const name = cleanName(formData.get("name"));
  const category = String(formData.get("category") ?? "");
  const quantity = readQuantity(formData.get("quantity"));
  if (!name) return { error: t("errors.nameItem") };
  if (!isPackingCategory(category)) return { error: t("errors.chooseCategory") };
  if (quantity == null) return { error: t("errors.quantity") };
  const bringer = await readBringer(tripId, formData);
  if ("error" in bringer) return { error: t("errors.chooseBringer") };
  const values = { name, category: category as PrismaCategory, quantity, bringerId: bringer.bringerId };

  if (!itemId) {
    const count = await prisma.sharedPackingItem.count({ where: { tripId } });
    await prisma.sharedPackingItem.create({ data: { tripId, ...values, onePerson: true, sortOrder: count } });
    await askToBring(tripId, bringer.bringerId, user, name);
  } else {
    const item = await prisma.sharedPackingItem.findFirst({ where: { id: itemId, tripId, onePerson: true }, include: { checks: true } });
    if (!item) return { error: t("errors.notShared") };
    const moved = item.bringerId !== bringer.bringerId;
    if (moved) await handOver(item.id);
    else {
      const copies = item.checks.flatMap((check) => check.packingItemId ?? []);
      await prisma.packingItem.updateMany({ where: { id: { in: copies } }, data: { name, category: category as PrismaCategory, quantity } });
    }
    await prisma.sharedPackingItem.update({ where: { id: item.id }, data: values });
    if (moved) await askToBring(tripId, bringer.bringerId, user, name);
  }
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

/** "I'll bring it": takes on a group item nobody has yet. */
export async function bringGroupItem(tripId: string, itemId: string) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const taken = await prisma.sharedPackingItem.updateMany({ where: { id: itemId, tripId, onePerson: true, bringerId: null }, data: { bringerId: user.id } });
  revalidatePath(`/trips/${tripId}/packing`);
  return taken.count > 0 ? { ok: true } : { error: t("errors.alreadyBrought") };
}

/** Saves what's in some of your own bags as a list to use on any trip: a new one, or in place of one you have. */
export async function savePackingList(tripId: string, _state: ActionState, formData: FormData) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const bags = await prisma.luggage.findMany({
    where: { tripId, userId: user.id, id: { in: formData.getAll("bagId").map(String) } },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { items: { orderBy: { createdAt: "asc" }, select: { name: true, category: true, quantity: true, closetItemId: true } } },
  });
  // Why something was suggested, or whether it was packed, belongs to this trip and stays behind.
  const items = mergeItems(bags.flatMap((bag) => bag.items)).map((item, index) => ({ ...item, sortOrder: index }));
  if (items.length === 0) return { error: t("errors.listEmpty") };

  const lists = await prisma.savedPackingList.findMany({ where: { userId: user.id }, select: { id: true, name: true } });
  const replaceId = String(formData.get("replaceId") ?? "");
  if (replaceId) {
    if (!lists.some((list) => list.id === replaceId)) return { error: t("errors.listNotYours") };
    await prisma.savedPackingList.update({ where: { id: replaceId }, data: { items: { deleteMany: {}, create: items } } });
  } else {
    const name = cleanName(formData.get("name"));
    if (!name) return { error: t("errors.nameList") };
    if (lists.some((list) => sameName(list.name, name))) return { error: t("errors.listNameTaken") };
    if (lists.length >= MAX_SAVED_LISTS) return { error: t("errors.tooManyLists", { max: MAX_SAVED_LISTS }) };
    await prisma.savedPackingList.create({ data: { userId: user.id, name, items: { create: items } } });
  }
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

/** Puts one of your saved lists in a bag, or in a new one named after it. Nothing is ticked, and what's already packed is left out. */
export async function fillFromSavedList(tripId: string, _state: ActionState, formData: FormData) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const list = await prisma.savedPackingList.findFirst({
    where: { id: String(formData.get("listId") ?? ""), userId: user.id },
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });
  if (!list) return { error: t("errors.listNotYours") };

  const luggageId = String(formData.get("luggageId") ?? "");
  const luggage = luggageId ? await ownedLuggage(tripId, user.id, luggageId) : null;
  if (luggageId && !luggage) return { error: t("errors.bagNotYours") };
  const ownerId = luggage ? luggage.userId : await packingFor(tripId, user.id, String(formData.get("forId") ?? ""));
  if (!ownerId) return { error: t("errors.notAvailable") };

  const packed = await prisma.packingItem.findMany({
    where: { luggage: { tripId, userId: ownerId } },
    select: { name: true, closetItemId: true },
  });
  // Your clothes are only linked in your own bags. For someone else they're just things to bring.
  const items = list.items.map((item) => (ownerId === user.id ? item : { ...item, closetItemId: null }));
  const fresh = itemsToAdd(items, packed);
  const skipped = mergeItems(items).length - fresh.length;
  if (fresh.length === 0) return { ok: true, count: 0, skipped };

  const rows = (from: number) =>
    fresh.map(({ name, category, quantity, closetItemId }, index) => ({ name, category, quantity, closetItemId, sortOrder: from + index }));
  if (luggage) {
    const count = await prisma.packingItem.count({ where: { luggageId: luggage.id } });
    await prisma.packingItem.createMany({ data: rows(count).map((row) => ({ ...row, luggageId: luggage.id })) });
  } else {
    const sortOrder = await prisma.luggage.count({ where: { tripId, userId: ownerId } });
    await prisma.luggage.create({ data: { tripId, userId: ownerId, name: list.name, kind: "BAG", sortOrder, items: { create: rows(0) } } });
  }
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true, count: fresh.length, skipped };
}

export async function renameSavedList(tripId: string, listId: string, _state: ActionState, formData: FormData) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const name = cleanName(formData.get("name"));
  if (!name) return { error: t("errors.nameList") };
  const lists = await prisma.savedPackingList.findMany({ where: { userId: user.id }, select: { id: true, name: true } });
  if (!lists.some((list) => list.id === listId)) return { error: t("errors.listNotYours") };
  if (lists.some((list) => list.id !== listId && sameName(list.name, name))) return { error: t("errors.listNameTaken") };
  await prisma.savedPackingList.update({ where: { id: listId }, data: { name } });
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}

export async function deleteSavedList(tripId: string, listId: string) {
  const t = await getT("packing");
  const { user } = await requireTrip(tripId);
  const { count } = await prisma.savedPackingList.deleteMany({ where: { id: listId, userId: user.id } });
  if (count === 0) return { error: t("errors.listNotYours") };
  revalidatePath(`/trips/${tripId}/packing`);
  return { ok: true };
}
