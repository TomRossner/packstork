"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { getT } from "@/i18n/server";
import { readAllergies } from "@/lib/emergency";
import { recordEvent } from "@/lib/events";
import { linkGuestRecords, removeGuestRecords } from "@/lib/guest-records";
import { canManageGuest, GUEST_LIMITS, guestEmail } from "@/lib/guests";
import { notifyTrip, notifyUsers } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";

/** The name and who pays, from the form. "" as the payer means the guest pays their own part. */
async function readGuest(tripId: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim().replace(/\s+/g, " ").slice(0, GUEST_LIMITS.name);
  if (!name) return { invalid: "guestName" as const };
  const guestPayerId = String(formData.get("payerId") ?? "") || null;
  if (guestPayerId && !(await accountOnTrip(tripId, guestPayerId))) return { invalid: "notOnTrip" as const };
  return { data: { name, guestPayerId } };
}

function accountOnTrip(tripId: string, userId: string) {
  return prisma.tripMember.findFirst({
    where: { tripId, userId, status: "ACCEPTED", user: { guestTripId: null } },
    select: { userId: true },
  });
}

/** The signed-in traveler and a guest of this trip they may change. */
async function requireGuest(tripId: string, guestId: string) {
  const t = await getT("trips");
  const { user, membership } = await requireTrip(tripId);
  const guest = await prisma.user.findFirst({
    where: { id: guestId, guestTripId: tripId, memberships: { some: { tripId } } },
    select: { id: true, name: true, guestTripId: true, guestPayerId: true, guestAddedById: true },
  });
  if (!guest) return { error: t("errors.notOnTrip") };
  if (!canManageGuest({ id: user.id, admin: membership.role === "ADMIN" }, guest)) return { error: t("errors.guestManage") };
  return { user, guest, t };
}

/** Adds someone without an account to the trip. Any traveler can. */
export async function addGuest(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("trips");
  const { user, trip } = await requireTrip(tripId);
  const read = await readGuest(tripId, formData);
  if (read.invalid) return { error: t(`errors.${read.invalid}`) };
  const count = await prisma.tripMember.count({ where: { tripId, user: { guestTripId: tripId } } });
  if (count >= GUEST_LIMITS.perTrip) return { error: t("errors.guestLimit", { max: GUEST_LIMITS.perTrip }) };

  await prisma.user.create({
    data: {
      ...read.data,
      email: guestEmail(randomBytes(12).toString("hex")),
      guestTripId: tripId,
      guestAddedById: user.id,
      memberships: { create: { tripId, role: "MEMBER", status: "ACCEPTED" } },
    },
  });
  recordEvent("guestAdded", { userId: user.id, tripId }, {});
  revalidatePath(`/trips/${tripId}`, "layout");
  await notifyTrip(tripId, user.id, {
    kind: "JOIN",
    message: "guestAdded",
    values: { name: user.name ?? "", guest: read.data.name, trip: trip.name },
    href: `/trips/${tripId}`,
  });
  return { ok: true };
}

export async function updateGuest(tripId: string, guestId: string, _: unknown, formData: FormData) {
  const found = await requireGuest(tripId, guestId);
  if ("error" in found) return { error: found.error };
  const read = await readGuest(tripId, formData);
  if (read.invalid) return { error: found.t(`errors.${read.invalid}`) };
  await prisma.user.update({ where: { id: guestId }, data: read.data });
  revalidatePath(`/trips/${tripId}`, "layout");
  return { ok: true };
}

/** What helpers should know about a guest, who can't write it themselves. */
export async function updateGuestAllergies(tripId: string, guestId: string, _: unknown, formData: FormData) {
  const found = await requireGuest(tripId, guestId);
  if ("error" in found) return { error: found.error };
  await prisma.user.update({ where: { id: guestId }, data: { allergies: readAllergies(formData) } });
  revalidatePath(`/trips/${tripId}`, "layout");
  return { ok: true };
}

export async function removeGuest(tripId: string, guestId: string) {
  const found = await requireGuest(tripId, guestId);
  if ("error" in found) return { error: found.error };
  await prisma.$transaction((tx) => removeGuestRecords(tx, tripId, guestId));
  revalidatePath(`/trips/${tripId}`, "layout");
  return { ok: true };
}

/** The guest has signed up and joined: their costs, seats and bags become that account's. */
export async function linkGuest(tripId: string, guestId: string, _: unknown, formData: FormData) {
  const found = await requireGuest(tripId, guestId);
  if ("error" in found) return { error: found.error };
  const { user, guest, t } = found;
  const accountId = String(formData.get("accountId") ?? "");
  if (!accountId || !(await accountOnTrip(tripId, accountId))) return { error: t("errors.guestAccount") };
  await prisma.$transaction((tx) => linkGuestRecords(tx, tripId, guestId, accountId), { timeout: 30_000 });
  revalidatePath(`/trips/${tripId}`, "layout");
  if (accountId !== user.id) {
    await notifyUsers(tripId, [accountId], {
      kind: "JOIN",
      message: "guestLinked",
      values: { name: user.name ?? "", guest: guest.name },
      href: `/trips/${tripId}`,
    });
  }
  return { ok: true };
}
