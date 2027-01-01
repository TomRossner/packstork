import { randomBytes } from "crypto";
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

/** The secret in a trip's join link (/join/<token>). */
export function newJoinToken() {
  return randomBytes(24).toString("hex");
}

/**
 * Keeps someone an admin removed from letting themselves back in: the join link they know gets a new address,
 * email invitations still open for them are closed, and the voting page stops offering a way in until it's allowed again.
 */
export async function closeWaysBack(tx: Prisma.TransactionClient, tripId: string, userId: string) {
  const { email } = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { email: true } });
  await tx.trip.update({ where: { id: tripId }, data: { joinToken: newJoinToken() } });
  await tx.tripInvite.updateMany({
    where: { tripId, status: "PENDING", email: { equals: email, mode: "insensitive" } },
    data: { status: "DECLINED" },
  });
  await tx.tripPlan.updateMany({ where: { tripId, votersMayJoin: true }, data: { votersMayJoin: false } });
}
