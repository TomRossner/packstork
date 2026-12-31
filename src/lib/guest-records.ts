import type { Prisma } from "@/generated/prisma/client";
import { mergeShare } from "@/lib/guests";

type Db = Prisma.TransactionClient;

/** Who pays for each guest of a trip who doesn't pay their own part, guests who were taken off it included. */
export async function guestPayers(db: Db, tripId: string) {
  const guests = await db.user.findMany({
    where: { guestTripId: tripId, guestPayerId: { not: null } },
    select: { id: true, guestPayerId: true },
  });
  return new Map(guests.map((guest) => [guest.id, guest.guestPayerId!]));
}

/** Deletes a trip, and the guests who only existed on it. Every way of deleting a trip people used goes through here. */
export async function deleteTripRecords(tx: Db, tripId: string) {
  const guests = await tx.user.findMany({ where: { guestTripId: tripId }, select: { id: true } });
  // The trip first: its expenses hold on to the people in them.
  await tx.trip.delete({ where: { id: tripId } });
  await tx.user.deleteMany({ where: { id: { in: guests.map((guest) => guest.id) } } });
}

/** Takes a guest off their trip. One who is part of an expense stays behind it, so the balances still add up. */
export async function removeGuestRecords(tx: Db, tripId: string, guestId: string) {
  const trip = await tx.trip.findUniqueOrThrow({ where: { id: tripId }, select: { ownerId: true } });
  await tx.document.updateMany({ where: { tripId, userId: guestId }, data: { userId: trip.ownerId } });
  await tx.insurancePolicy.updateMany({ where: { tripId, userId: guestId }, data: { userId: trip.ownerId } });
  const costs = await tx.expense.count({ where: { OR: [{ paidById: guestId }, { shares: { some: { userId: guestId } } }] } });
  if (costs === 0) {
    await tx.user.delete({ where: { id: guestId } });
    return;
  }
  await tx.sharedPackingItem.updateMany({ where: { bringerId: guestId }, data: { bringerId: null } });
  await tx.sharedPackingCheck.deleteMany({ where: { userId: guestId } });
  await tx.luggage.deleteMany({ where: { userId: guestId } });
  await tx.flightTraveler.deleteMany({ where: { userId: guestId } });
  await tx.transportTraveler.deleteMany({ where: { userId: guestId } });
  // Something only for them stays theirs: with nobody named, it would be for everyone.
  const alsoFor = { travelers: { some: { userId: { not: guestId } } } };
  await tx.stayTraveler.deleteMany({ where: { userId: guestId, stay: alsoFor } });
  await tx.activityTraveler.deleteMany({ where: { userId: guestId, activity: alsoFor } });
  await tx.planTraveler.deleteMany({ where: { userId: guestId, plan: alsoFor } });
  await tx.tripMember.deleteMany({ where: { tripId, userId: guestId } });
  // What stays is only there for the balances.
  await tx.user.update({ where: { id: guestId }, data: { allergies: null } });
}

const number = (value: Prisma.Decimal | null) => (value == null ? null : Number(value));

/** Hands everything a guest has on the trip to the account they turned out to be, then deletes the guest. */
export async function linkGuestRecords(tx: Db, tripId: string, guestId: string, userId: string) {
  await tx.expense.updateMany({ where: { tripId, paidById: guestId }, data: { paidById: userId } });
  const shares = await tx.expenseShare.findMany({ where: { userId: guestId } });
  for (const share of shares) {
    const own = await tx.expenseShare.findUnique({ where: { expenseId_userId: { expenseId: share.expenseId, userId } } });
    if (!own) {
      await tx.expenseShare.update({ where: { id: share.id }, data: { userId } });
      continue;
    }
    const merged = mergeShare({ amount: Number(own.amount), percent: number(own.percent) }, { amount: Number(share.amount), percent: number(share.percent) });
    await tx.expenseShare.update({ where: { id: own.id }, data: { amount: merged.amount!, percent: merged.percent } });
    await tx.expenseShare.delete({ where: { id: share.id } });
    // Their share is now bigger than the others', so it can't be called an equal split any more.
    await tx.expense.updateMany({ where: { id: share.expenseId, splitType: "EQUAL" }, data: { splitType: "EXACT" } });
  }
  // A payment between the two is now one to themselves.
  await tx.expense.deleteMany({
    where: { tripId, category: "SETTLEMENT", paidById: userId, shares: { some: { userId }, none: { userId: { not: userId } } } },
  });

  await tx.budgetRow.updateMany({ where: { table: { tripId }, paidById: guestId }, data: { paidById: userId } });
  for (const share of await tx.budgetTableShare.findMany({ where: { userId: guestId } })) {
    const own = await tx.budgetTableShare.findUnique({ where: { tableId_userId: { tableId: share.tableId, userId } } });
    if (!own) await tx.budgetTableShare.update({ where: { id: share.id }, data: { userId } });
    else {
      const { percent } = mergeShare({ amount: null, percent: number(own.percent) }, { amount: null, percent: number(share.percent) });
      await tx.budgetTableShare.update({ where: { id: own.id }, data: { percent } });
    }
  }
  for (const share of await tx.budgetRowShare.findMany({ where: { userId: guestId } })) {
    const own = await tx.budgetRowShare.findUnique({ where: { rowId_userId: { rowId: share.rowId, userId } } });
    if (!own) await tx.budgetRowShare.update({ where: { id: share.id }, data: { userId } });
    else {
      const merged = mergeShare({ amount: number(own.amount), percent: number(own.percent) }, { amount: number(share.amount), percent: number(share.percent) });
      await tx.budgetRowShare.update({ where: { id: own.id }, data: merged });
    }
  }

  const flights = await tx.flightTraveler.findMany({ where: { userId: guestId }, select: { flightId: true } });
  await tx.flightTraveler.createMany({ data: flights.map(({ flightId }) => ({ flightId, userId })), skipDuplicates: true });
  const rides = await tx.transportTraveler.findMany({ where: { userId: guestId }, select: { transportId: true } });
  await tx.transportTraveler.createMany({ data: rides.map(({ transportId }) => ({ transportId, userId })), skipDuplicates: true });
  const beds = await tx.stayTraveler.findMany({ where: { userId: guestId }, select: { stayId: true } });
  await tx.stayTraveler.createMany({ data: beds.map(({ stayId }) => ({ stayId, userId })), skipDuplicates: true });
  const activities = await tx.activityTraveler.findMany({ where: { userId: guestId }, select: { activityId: true } });
  await tx.activityTraveler.createMany({ data: activities.map(({ activityId }) => ({ activityId, userId })), skipDuplicates: true });
  const plans = await tx.planTraveler.findMany({ where: { userId: guestId }, select: { planId: true } });
  await tx.planTraveler.createMany({ data: plans.map(({ planId }) => ({ planId, userId })), skipDuplicates: true });

  await tx.luggage.updateMany({ where: { tripId, userId: guestId }, data: { userId } });
  const ticked = await tx.sharedPackingCheck.findMany({ where: { userId }, select: { sharedItemId: true } });
  await tx.sharedPackingCheck.updateMany({
    where: { userId: guestId, sharedItemId: { notIn: ticked.map((check) => check.sharedItemId) } },
    data: { userId },
  });
  await tx.sharedPackingItem.updateMany({ where: { bringerId: guestId }, data: { bringerId: userId } });
  await tx.document.updateMany({ where: { tripId, userId: guestId }, data: { userId } });
  await tx.insurancePolicy.updateMany({ where: { tripId, userId: guestId }, data: { userId } });
  const household = await tx.householdMember.findUnique({ where: { tripId_userId: { tripId, userId } } });
  if (!household) await tx.householdMember.updateMany({ where: { tripId, userId: guestId }, data: { userId } });

  // Allergies shouldn't get lost on the way, but what the person wrote themselves comes first.
  const guest = await tx.user.findUniqueOrThrow({ where: { id: guestId }, select: { allergies: true } });
  if (guest.allergies) await tx.user.updateMany({ where: { id: userId, allergies: null }, data: { allergies: guest.allergies } });

  await tx.user.delete({ where: { id: guestId } });
}
