import { prisma } from "@/lib/prisma";
import { isPollKind, type PollKind } from "@/lib/trip-polls";

type Person = { id: string; name: string; imageKey: string | null };

export type PollView = {
  id: string;
  question: string;
  kind: PollKind;
  /** Whoever asked, or null once their account is gone. */
  askedBy: string | null;
  closed: boolean;
  winnerId: string | null;
  options: { id: string; title: string; note: string | null; link: string | null; voters: Person[] }[];
  /** How many people have answered, of the travelers who can. */
  answered: number;
  total: number;
  /** Whoever asked, and admins, can pick an option, remove one, or delete the vote. */
  canManage: boolean;
};

/** The trip's votes, open ones first, newest first. Travelers without an account can't sign in to vote, so they aren't waited for. */
export async function loadPolls(tripId: string, viewer: { id: string; admin: boolean }): Promise<PollView[]> {
  const [polls, members] = await Promise.all([
    prisma.tripPoll.findMany({
      where: { tripId },
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: { select: { name: true } },
        options: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          include: { votes: { orderBy: { createdAt: "asc" }, include: { user: { select: { id: true, name: true, imageKey: true } } } } },
        },
      },
    }),
    prisma.tripMember.findMany({ where: { tripId, status: "ACCEPTED", user: { guestTripId: null } }, select: { userId: true } }),
  ]);
  return polls
    .map((poll) => ({
      id: poll.id,
      question: poll.question,
      kind: isPollKind(poll.kind) ? poll.kind : ("OTHER" as const),
      askedBy: poll.createdBy?.name ?? null,
      closed: poll.closedAt !== null,
      winnerId: poll.winnerId,
      options: poll.options.map((option) => ({
        id: option.id,
        title: option.title,
        note: option.note,
        link: option.link,
        voters: option.votes.map((vote) => vote.user),
      })),
      answered: new Set(poll.options.flatMap((option) => option.votes.map((vote) => vote.userId))).size,
      total: members.length,
      canManage: viewer.admin || poll.createdById === viewer.id,
    }))
    .sort((a, b) => Number(a.closed) - Number(b.closed));
}
