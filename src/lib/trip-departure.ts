import type { Prisma } from "@/generated/prisma/client";
import { netBalances } from "@/lib/money";

/**
 * Takes a traveler off a trip. What they added stays with the group, but their own passport or ID stops being
 * shared, to-dos that were theirs are free again, and the trip's notices leave their bell.
 */
export async function departTrip(tx: Prisma.TransactionClient, tripId: string, userId: string) {
  await tx.tripDocumentAttachment.deleteMany({ where: { tripId, personalDocument: { userId } } });
  await tx.tripTask.updateMany({ where: { tripId, assigneeId: userId }, data: { assigneeId: null } });
  await tx.notification.deleteMany({ where: { tripId, userId } });
  await tx.tripMember.deleteMany({ where: { tripId, userId } });
}

/** What one traveler gets back (above zero) or owes (below) on a trip, in its own currency. */
export async function tripBalance(tx: Prisma.TransactionClient, tripId: string, userId: string) {
  const expenses = await tx.expense.findMany({
    where: { tripId, OR: [{ phase: "ACTUAL" }, { phase: "PLANNED", paid: true }] },
    select: { paidById: true, amountInBase: true, fxRate: true, shares: { select: { userId: true, amount: true } } },
  });
  const balances = netBalances(
    expenses.map((expense) => ({
      paidById: expense.paidById,
      amountInBase: Number(expense.amountInBase),
      fxRate: Number(expense.fxRate),
      shares: expense.shares.map((share) => ({ userId: share.userId, amount: Number(share.amount) })),
    })),
  );
  return balances.find((row) => row.userId === userId)?.net ?? 0;
}
