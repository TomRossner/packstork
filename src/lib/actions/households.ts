"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { getT } from "@/i18n/server";
import { INTL_LOCALES } from "@/i18n/config";
import { recordEvent } from "@/lib/events";
import { settlerOf, settlesWith } from "@/lib/households";
import { simplifyDebts } from "@/lib/money";
import { notifyTrip, notifyUsers } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { takeRateLimit } from "@/lib/rate-limit";
import { loadBalances, recentReminders, REMINDER_KIND } from "@/lib/settle-up";
import { acceptedMembers, requireTrip } from "@/lib/trip-access";
import { formatMoney } from "@/lib/utils";

const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;

/** People who left stay with their household; when it empties they go to `next`, and one person alone isn't one. */
async function tidyHousehold(tx: Prisma.TransactionClient, tripId: string, householdId: string, current: Set<string>, next: string) {
  const left = await tx.householdMember.findMany({ where: { tripId, householdId }, select: { userId: true } });
  if (!left.some((row) => current.has(row.userId))) {
    await tx.householdMember.updateMany({ where: { tripId, householdId }, data: { householdId: next } });
  } else if (left.length === 1) {
    await tx.householdMember.deleteMany({ where: { tripId, householdId } });
  }
}

/**
 * Puts travelers together to settle up as one, or changes who is in a household. Admins can do it for anyone;
 * others only for a household of their own, without taking anyone out of another.
 */
export async function saveHousehold(tripId: string, householdId: string | null, _: unknown, formData: FormData) {
  const t = await getT("households");
  const { user, membership } = await requireTrip(tripId);
  const members = await acceptedMembers(tripId);
  const chosen = [...new Set(formData.getAll("member").map(String))];
  // A guest someone pays for goes wherever that person goes.
  const people = members.filter((member) => chosen.includes(member.userId) && !member.user.guestPayerId);
  if (people.length !== chosen.length) return { error: t("errors.notOnTrip") };
  if (chosen.length < 2) return { error: t("errors.two") };

  const rows = await prisma.householdMember.findMany({ where: { tripId } });
  if (householdId && !rows.some((row) => row.householdId === householdId)) return { error: t("errors.gone") };
  if (membership.role !== "ADMIN") {
    const mine = !householdId || rows.some((row) => row.householdId === householdId && row.userId === user.id);
    if (!mine || !chosen.includes(user.id)) return { error: t("errors.ownOnly") };
    if (rows.some((row) => chosen.includes(row.userId) && row.householdId !== householdId)) return { error: t("errors.taken") };
  }

  const id = householdId ?? randomUUID();
  const current = new Set(members.map((member) => member.userId));
  const previous = [...new Set(rows.filter((row) => chosen.includes(row.userId) && row.householdId !== id).map((row) => row.householdId))];
  await prisma.$transaction(async (tx) => {
    await tx.householdMember.deleteMany({ where: { tripId, householdId: id, userId: { in: [...current].filter((userId) => !chosen.includes(userId)) } } });
    for (const userId of chosen) {
      await tx.householdMember.upsert({
        where: { tripId_userId: { tripId, userId } },
        create: { tripId, userId, householdId: id },
        update: { householdId: id },
      });
    }
    for (const old of previous) await tidyHousehold(tx, tripId, old, current, id);
  });

  recordEvent("householdSaved", { userId: user.id, tripId }, { size: chosen.length });
  revalidatePath(`/trips/${tripId}`, "layout");
  await notifyTrip(tripId, user.id, {
    kind: "EXPENSE",
    message: "householdSaved",
    values: (locale) => ({
      name: user.name ?? "",
      people: new Intl.ListFormat(INTL_LOCALES[locale], { type: "conjunction" }).format(people.map((person) => firstName(person.user.name))),
    }),
    href: `/trips/${tripId}/money`,
  });
  return { ok: true };
}

/** Everyone in a household settles up on their own again. */
export async function splitHousehold(tripId: string, householdId: string) {
  const t = await getT("households");
  const { user, membership } = await requireTrip(tripId);
  const rows = await prisma.householdMember.findMany({ where: { tripId, householdId }, include: { user: { select: { name: true } } } });
  if (rows.length === 0) return { error: t("errors.gone") };
  if (membership.role !== "ADMIN" && !rows.some((row) => row.userId === user.id)) return { error: t("errors.ownOnly") };
  await prisma.householdMember.deleteMany({ where: { tripId, householdId } });
  revalidatePath(`/trips/${tripId}`, "layout");
  await notifyTrip(tripId, user.id, {
    kind: "EXPENSE",
    message: "householdSplit",
    values: (locale) => ({
      name: user.name ?? "",
      people: new Intl.ListFormat(INTL_LOCALES[locale], { type: "conjunction" }).format(rows.map((row) => firstName(row.user.name))),
    }),
    href: `/trips/${tripId}/money`,
  });
  return {};
}

/**
 * Tells whoever owes you what Settle up says they owe, at most once a day. The amount is worked out here, so it is
 * never more than what's open now.
 */
export async function remindToPay(tripId: string, debtorId: string): Promise<{ error?: string; remindedAt?: string }> {
  const t = await getT("households");
  const { user, trip } = await requireTrip(tripId);
  const { settlers, balances } = await loadBalances(prisma, tripId, user.id);
  const from = settlerOf(settlers, debtorId);
  const debt = simplifyDebts(balances).find((transfer) => transfer.fromUserId === from && transfer.toUserId === user.id);
  if (!debt) return { error: t("errors.nothingOwed") };
  const before = (await recentReminders(tripId, user.id, settlers)).get(from);
  if (before) return { remindedAt: before };

  const people = await prisma.tripMember.findMany({
    where: { tripId, status: "ACCEPTED", userId: { in: settlesWith(from, settlers) }, user: { guestTripId: null } },
    select: { userId: true },
  });
  if (people.length === 0) return { error: t("errors.noAccount") };
  // Two taps at once would both pass the check above.
  if (!takeRateLimit(`pay-reminder:${tripId}:${user.id}:${from}`, 1, 60_000).ok) return { remindedAt: new Date().toISOString() };
  await notifyUsers(
    tripId,
    people.map((person) => person.userId),
    {
      kind: REMINDER_KIND,
      message: "payReminder",
      values: (locale) => ({ name: user.name ?? "", amount: formatMoney(debt.amount, trip.baseCurrency, locale), trip: trip.name }),
      href: `/trips/${tripId}/money`,
    },
    user.id,
  );
  recordEvent("payReminderSent", { userId: user.id, tripId }, {});
  revalidatePath(`/trips/${tripId}`);
  return { remindedAt: new Date().toISOString() };
}
