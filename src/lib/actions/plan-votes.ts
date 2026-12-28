"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { getT } from "@/i18n/server";
import { reportError } from "@/lib/errors";
import { recordEvent } from "@/lib/events";
import { notifyUsers } from "@/lib/notify";
import { readOptions } from "@/lib/plan-prices";
import { cleanVote, commentPreview, VOTE_LIMITS, VOTE_TOKEN } from "@/lib/plan-votes";
import { runIsStale } from "@/lib/planner";
import { prisma } from "@/lib/prisma";
import { takeRateLimit } from "@/lib/rate-limit";
import { clientAddress } from "@/lib/request-address";
import { currentUser, requireUser } from "@/lib/trip-access";
import { forgetVotes, planVoteNotices, voteNoticeHref } from "@/lib/vote-notices";
import { ensureVoterKey, voterKey } from "@/lib/voter";

const newToken = () => randomBytes(24).toString("base64url");

/** Waits for anything else changing this plan, so a vote can't land on plans that were just replaced. */
const lockPlan = (tx: Prisma.TransactionClient, planId: string) => tx.$queryRaw`SELECT "id" FROM "TripPlan" WHERE "id" = ${planId} FOR UPDATE`;

/** Turns the voting link on, or gives it a new address so the old one stops working. */
export async function sharePlan(planId: string) {
  const t = await getT("votes");
  const user = await requireUser();
  const plan = await prisma.tripPlan.findFirst({ where: { id: planId, ownerId: user.id }, select: { options: true, tripId: true } });
  if (!plan || plan.tripId || readOptions(plan.options).length === 0) return { error: t("errors.share") };
  await prisma.tripPlan.update({ where: { id: planId }, data: { shareToken: newToken() } });
  recordEvent("planShared", { userId: user.id }, {});
  revalidatePath(`/trips/plan/${planId}`);
  return { ok: true };
}

/** Turns the link off. The votes stay on the plan's page. */
export async function stopSharingPlan(planId: string) {
  const user = await requireUser();
  await prisma.tripPlan.updateMany({ where: { id: planId, ownerId: user.id }, data: { shareToken: null } });
  revalidatePath(`/trips/plan/${planId}`);
  return { ok: true };
}

/**
 * Saves a vote from the shared page, by someone signed in or a guest. `round` is the planner run the page
 * showed: if the plans were made again since, the numbers would point to other plans.
 */
export async function saveVote(token: string, round: string, _: unknown, formData: FormData) {
  const t = await getT("votes");
  if (typeof token !== "string" || !VOTE_TOKEN.test(token)) return { error: t("errors.gone") };
  if (!takeRateLimit(`vote:${await clientAddress()}`, 30, 10 * 60 * 1000).ok) return { error: t("errors.tooMany") };
  const found = await prisma.tripPlan.findUnique({ where: { shareToken: token }, select: { id: true } });
  if (!found) return { error: t("errors.gone") };

  const user = await currentUser();
  const guestKey = user ? await voterKey(found.id) : await ensureVoterKey(found.id);
  const text = (name: string) => String(formData.get(name) ?? "");
  const input = { name: user?.name?.trim() || text("name"), works: formData.getAll("works").map(String), favorite: text("favorite"), comment: text("comment") };

  const saved = await prisma.$transaction(async (tx) => {
    await lockPlan(tx, found.id);
    const plan = await tx.tripPlan.findUnique({
      where: { id: found.id },
      select: { shareToken: true, ownerId: true, tripId: true, options: true, runs: { orderBy: { createdAt: "desc" }, take: 1, select: { id: true } } },
    });
    if (!plan || plan.shareToken !== token) return { error: t("errors.gone") };
    if (plan.tripId) return { error: t("errors.closed") };
    const count = readOptions(plan.options).length;
    if (count === 0 || (plan.runs[0]?.id ?? "") !== round) return { error: t("errors.changed") };
    const vote = cleanVote(input, count);
    if ("problem" in vote) return { error: t(`errors.${vote.problem}`) };

    const mine = await tx.planVote.findMany({
      where: { planId: found.id, OR: [...(user ? [{ userId: user.id }] : []), ...(guestKey ? [{ voterKey: guestKey, userId: null }] : [])] },
      orderBy: { userId: { sort: "asc", nulls: "last" } },
    });
    // Someone who voted as a guest and then signed in keeps one vote, now under their account.
    const [kept, ...extra] = mine;
    if (extra.length > 0) {
      await forgetVotes(tx, extra);
      await tx.planVote.deleteMany({ where: { id: { in: extra.map((one) => one.id) } } });
    }
    const who = user ? { userId: user.id, voterKey: null } : { voterKey: guestKey };
    const newComment = vote.comment !== (kept?.comment ?? null);
    let voteId = kept?.id;
    if (kept) {
      await tx.planVote.update({ where: { id: kept.id }, data: { ...vote, ...who } });
      // The notice quotes the old comment.
      if (newComment) await forgetVotes(tx, [kept]);
    } else {
      if ((await tx.planVote.count({ where: { planId: found.id } })) >= VOTE_LIMITS.perPlan) return { error: t("errors.full") };
      voteId = (await tx.planVote.create({ data: { ...vote, ...who, planId: found.id }, select: { id: true } })).id;
    }
    return { first: !kept, voteId: voteId!, ownerId: plan.ownerId, name: vote.name, comment: newComment ? vote.comment : null };
  });
  if ("error" in saved) return saved;

  // The owner hears about each new vote, and later about a new or changed comment, but not about changed picks.
  if ((saved.first || saved.comment) && saved.ownerId !== user?.id) {
    await notifyUsers(null, [saved.ownerId], {
      kind: "PLAN_VOTE",
      message: !saved.comment ? "planVoted" : saved.first ? "planVotedComment" : "planCommented",
      values: { name: saved.name, ...(saved.comment ? { comment: commentPreview(saved.comment) } : {}) },
      href: voteNoticeHref(found.id, saved.voteId),
    })
      // The vote is in; a notice that fails must not tell the voter otherwise.
      .catch((error) => reportError("notify", error, "Could not announce a vote"));
  }
  if (saved.first && user) recordEvent("planVoted", { userId: user.id }, {});
  revalidatePath(`/vote/${token}`);
  revalidatePath(`/trips/plan/${found.id}`);
  return { ok: true, message: t("form.saved") };
}

/** Takes this person's own vote back. */
export async function removeOwnVote(token: string) {
  const t = await getT("votes");
  if (typeof token !== "string" || !VOTE_TOKEN.test(token)) return { error: t("errors.gone") };
  const plan = await prisma.tripPlan.findUnique({ where: { shareToken: token }, select: { id: true } });
  if (!plan) return { error: t("errors.gone") };
  const user = await currentUser();
  const key = await voterKey(plan.id);
  if (!user && !key) return;
  await prisma.$transaction(async (tx) => {
    const mine = await tx.planVote.findMany({
      where: { planId: plan.id, OR: [...(user ? [{ userId: user.id }] : []), ...(key ? [{ voterKey: key }] : [])] },
      select: { id: true, planId: true },
    });
    await forgetVotes(tx, mine);
    await tx.planVote.deleteMany({ where: { id: { in: mine.map((vote) => vote.id) } } });
  });
  revalidatePath(`/vote/${token}`);
  revalidatePath(`/trips/plan/${plan.id}`);
}

/** Lets a plan's owner remove any vote on it. */
export async function removeVote(planId: string, voteId: string) {
  const user = await requireUser();
  await prisma.$transaction(async (tx) => {
    const { count } = await tx.planVote.deleteMany({ where: { id: voteId, planId, plan: { ownerId: user.id } } });
    if (count > 0) await forgetVotes(tx, [{ id: voteId, planId }]);
  });
  revalidatePath(`/trips/plan/${planId}`);
}

/**
 * Once a plan is a trip, decides whether the people who voted may join it. Yes puts a Join button on the voting
 * page for them alone (voting is closed by then, so nobody can vote to get in) and tells those with an account.
 */
export async function letVotersJoin(planId: string, allow: boolean) {
  const t = await getT("votes");
  const user = await requireUser();
  const plan = await prisma.tripPlan.findFirst({
    where: { id: planId, ownerId: user.id, trip: { members: { some: { userId: user.id, role: "ADMIN", status: "ACCEPTED" } } } },
    select: { shareToken: true, votersMayJoin: true, tripId: true, trip: { select: { name: true, members: { select: { userId: true } } } }, votes: { select: { userId: true } } },
  });
  if (!plan?.tripId || !plan.trip) return { error: t("errors.join") };
  // With the link turned off, voters would have no page to join from.
  const shareToken = plan.shareToken ?? (allow ? newToken() : null);
  const { count } = await prisma.tripPlan.updateMany({
    where: { id: planId, OR: [{ votersMayJoin: null }, { votersMayJoin: !allow }] },
    data: { votersMayJoin: allow, shareToken },
  });
  if (allow && count > 0) {
    const members = new Set(plan.trip.members.map((member) => member.userId));
    const voters = plan.votes.flatMap((vote) => (vote.userId && !members.has(vote.userId) ? [vote.userId] : []));
    await notifyUsers(plan.tripId, voters, { kind: "INVITE", message: "votersInvited", values: { name: user.name ?? "", trip: plan.trip.name }, href: `/vote/${shareToken}` });
    recordEvent("votersInvited", { userId: user.id, tripId: plan.tripId }, {});
  }
  revalidatePath(`/trips/plan/${planId}`);
  revalidatePath(`/trips/${plan.tripId}`);
  return { ok: true };
}

/** Deletes a saved plan that never became a trip, with its votes. */
export async function deletePlan(planId: string) {
  const t = await getT("votes");
  const user = await requireUser();
  const plan = await prisma.tripPlan.findFirst({
    where: { id: planId, ownerId: user.id, tripId: null },
    select: { runs: { where: { ms: 0 }, select: { startedAt: true } } },
  });
  if (!plan) return { error: t("errors.delete") };
  if (plan.runs.some((run) => !runIsStale(run.startedAt))) return { error: t("errors.planning") };
  await prisma.$transaction([
    // The runs stay, without the plan, so deleting plans doesn't refill the day's allowance.
    prisma.planRun.updateMany({ where: { planId, ms: 0 }, data: { ms: 1, error: "Plan deleted", progress: Prisma.DbNull } }),
    prisma.planRun.updateMany({ where: { planId }, data: { planId: null } }),
    prisma.notification.deleteMany({ where: planVoteNotices(planId) }),
    prisma.tripPlan.deleteMany({ where: { id: planId, ownerId: user.id, tripId: null } }),
  ]);
  revalidatePath("/trips");
}
