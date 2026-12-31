import type { Prisma } from "@/generated/prisma/client";
import { guestPayers } from "@/lib/guest-records";
import { acrossTrips, buildSettlers, foldBalances, type OpenItem, type Settlers, settlerOf, settlesWith } from "@/lib/households";
import { netBalances, simplifyDebts } from "@/lib/money";
import { prisma } from "@/lib/prisma";

type Db = Prisma.TransactionClient;

const DAY_MS = 24 * 60 * 60 * 1000;
export const REMINDER_KIND = "PAY_REMINDER";

/** What counts towards balances: money that was really spent, and planned costs marked paid. */
export const SETTLED_BY: Prisma.ExpenseWhereInput = { OR: [{ phase: "ACTUAL" }, { phase: "PLANNED", paid: true }] };

type Spent = { paidById: string; amountInBase: unknown; fxRate: unknown; shares: { userId: string; amount: unknown }[] };

/** Where everyone stands, with those who settle together added up. */
export function balancesOf(expenses: Spent[], settlers: Settlers) {
  return foldBalances(
    netBalances(
      expenses.map((expense) => ({
        paidById: expense.paidById,
        amountInBase: Number(expense.amountInBase),
        fxRate: Number(expense.fxRate),
        shares: expense.shares.map((share) => ({ userId: share.userId, amount: Number(share.amount) })),
      })),
    ),
    settlers,
  );
}

/** Who settles up for whom on a trip, as this person sees it. */
export async function loadSettlers(db: Db, tripId: string, viewerId: string): Promise<Settlers> {
  const [payers, households, members] = await Promise.all([
    guestPayers(db, tripId),
    db.householdMember.findMany({ where: { tripId }, select: { userId: true, householdId: true } }),
    db.tripMember.findMany({ where: { tripId, status: "ACCEPTED", user: { guestTripId: null } }, select: { userId: true } }),
  ]);
  return buildSettlers({ payers, households, accounts: new Set(members.map((member) => member.userId)), viewerId });
}

/** Everything open on a trip, as this person sees it. */
export async function loadBalances(db: Db, tripId: string, viewerId: string) {
  const [settlers, expenses] = await Promise.all([
    loadSettlers(db, tripId, viewerId),
    db.expense.findMany({
      where: { tripId, ...SETTLED_BY },
      select: { paidById: true, amountInBase: true, fxRate: true, shares: { select: { userId: true, amount: true } } },
    }),
  ]);
  return { settlers, balances: balancesOf(expenses, settlers) };
}

/**
 * What someone and those they settle for get back (above zero) or owe (below) on a trip, in its own currency.
 * Zero if someone else who can sign in stays to settle for them.
 */
export async function balanceOnLeaving(db: Db, tripId: string, userId: string) {
  const { settlers, balances } = await loadBalances(db, tripId, userId);
  const staying = await db.householdMember.count({
    where: {
      tripId,
      userId: { in: settlesWith(userId, settlers).filter((id) => id !== userId) },
      user: { guestTripId: null, memberships: { some: { tripId, status: "ACCEPTED" } } },
    },
  });
  return staying > 0 ? 0 : (balances.find((row) => row.userId === userId)?.net ?? 0);
}

/** When someone who owes the viewer's household was last reminded, in the past day, by who settles for them. */
export async function recentReminders(tripId: string, viewerId: string, settlers: Settlers) {
  const notices = await prisma.notification.findMany({
    where: { tripId, kind: REMINDER_KIND, actorId: { in: settlesWith(viewerId, settlers) }, createdAt: { gt: new Date(Date.now() - DAY_MS) } },
    select: { userId: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  return new Map(notices.map((notice) => [settlerOf(settlers, notice.userId), notice.createdAt.toISOString()]));
}

/** What is still open between this person and others on all their trips, with the people and trips it's about. */
export async function openAcrossTrips(viewerId: string) {
  const trips = await prisma.trip.findMany({
    where: { members: { some: { userId: viewerId, status: "ACCEPTED" } }, expenses: { some: SETTLED_BY } },
    select: {
      id: true,
      name: true,
      baseCurrency: true,
      members: { where: { status: "ACCEPTED", user: { guestTripId: null } }, select: { userId: true } },
      households: { select: { userId: true, householdId: true } },
      guests: { where: { guestPayerId: { not: null } }, select: { id: true, guestPayerId: true } },
      expenses: { where: SETTLED_BY, select: { paidById: true, amountInBase: true, fxRate: true, shares: { select: { userId: true, amount: true } } } },
    },
    orderBy: { startDate: "desc" },
  });
  // The same payments that trip's Settle up suggests, so the two never disagree.
  const items: OpenItem[] = trips.flatMap((trip) => {
    const payers = new Map(trip.guests.map((guest) => [guest.id, guest.guestPayerId!]));
    const settlers = buildSettlers({ payers, households: trip.households, accounts: new Set(trip.members.map((member) => member.userId)), viewerId });
    return simplifyDebts(balancesOf(trip.expenses, settlers)).flatMap(({ fromUserId, toUserId, amount }) => {
      if (fromUserId !== viewerId && toUserId !== viewerId) return [];
      const other = fromUserId === viewerId ? toUserId : fromUserId;
      // Children go without saying: a parent is the same person on a trip without them.
      const people = settlesWith(other, settlers).filter((id) => !payers.has(id));
      return [{ tripId: trip.id, currency: trip.baseCurrency, amount: toUserId === viewerId ? amount : -amount, people }];
    });
  });
  const users = await prisma.user.findMany({ where: { id: { in: items.flatMap((item) => item.people) } }, select: { id: true, name: true, imageKey: true } });
  const userById = new Map(users.map((user) => [user.id, user]));
  const tripById = new Map(trips.map((trip) => [trip.id, trip]));
  const { totals, entries } = acrossTrips(items);
  const named = entries.map((entry) => ({
    totals: entry.totals,
    people: entry.people.flatMap((id) => userById.get(id) ?? []),
    trips: entry.items.map((item) => ({ id: item.tripId, name: tripById.get(item.tripId)!.name, currency: item.currency, amount: item.amount })),
  }));
  return { totals, entries: named };
}
