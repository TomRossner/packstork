import type { Prisma } from "@/generated/prisma/client";

/*
 * A vote has at most one notice in the plan owner's bell. Its link carries the vote's id, so the notice, which
 * can quote the comment, goes away with the vote.
 */

const planPrefix = (planId: string) => `/trips/plan/${planId}?vote=`;

export const voteNoticeHref = (planId: string, voteId: string) => `${planPrefix(planId)}${voteId}#votes`;

/** Removes the notices about these votes. */
export async function forgetVotes(tx: Prisma.TransactionClient, votes: { id: string; planId: string }[]) {
  if (votes.length === 0) return;
  await tx.notification.deleteMany({ where: { kind: "PLAN_VOTE", href: { in: votes.map((vote) => voteNoticeHref(vote.planId, vote.id)) } } });
}

/** Removes the notices about every vote on a plan. */
export const planVoteNotices = (planId: string) => ({ kind: "PLAN_VOTE", href: { startsWith: planPrefix(planId) } }) satisfies Prisma.NotificationWhereInput;
