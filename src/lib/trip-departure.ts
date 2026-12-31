import type { Prisma } from "@/generated/prisma/client";

/**
 * Takes a traveler off a trip. What they added stays with the group, but their own passport or ID stops being
 * shared, to-dos and packing that were theirs are free again, their votes no longer count, and the trip's notices leave their bell.
 */
export async function departTrip(tx: Prisma.TransactionClient, tripId: string, userId: string) {
  await tx.tripDocumentAttachment.deleteMany({ where: { tripId, personalDocument: { userId } } });
  await tx.tripTask.updateMany({ where: { tripId, assigneeId: userId }, data: { assigneeId: null } });
  await tx.sharedPackingItem.updateMany({ where: { tripId, bringerId: userId }, data: { bringerId: null } });
  await tx.notification.deleteMany({ where: { tripId, userId } });
  await tx.pollVote.deleteMany({ where: { userId, option: { poll: { tripId } } } });
  await tx.tripMember.deleteMany({ where: { tripId, userId } });
}
