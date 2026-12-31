"use server";

import { revalidatePath } from "next/cache";
import { getT } from "@/i18n/server";
import { recordEvent } from "@/lib/events";
import { notifyTrip } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";
import { isPollKind, POLL_LIMITS, readPollOptions } from "@/lib/trip-polls";

/** One vote's place on the page. Its notices all start with this, so they can go when the vote does. */
const pollHref = (tripId: string, pollId: string) => `/trips/${tripId}/votes?poll=${pollId}`;

const refresh = (tripId: string) => revalidatePath(`/trips/${tripId}`, "layout");

function optionsFrom(formData: FormData) {
  return readPollOptions(formData.getAll("optionTitle"), formData.getAll("optionNote"), formData.getAll("optionLink"));
}

async function requirePoll(tripId: string, pollId: string) {
  const t = await getT("polls");
  const { user, membership } = await requireTrip(tripId);
  const poll = await prisma.tripPoll.findFirst({ where: { id: pollId, tripId }, include: { options: { select: { id: true, title: true } } } });
  if (!poll) return { error: t("errors.gone") };
  return { t, user, poll, canManage: membership.role === "ADMIN" || poll.createdById === user.id };
}

export async function createPoll(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("polls");
  const { user } = await requireTrip(tripId);
  const question = String(formData.get("question") ?? "").trim().replace(/\s+/g, " ").slice(0, POLL_LIMITS.question);
  const kind = formData.get("kind");
  if (!question) return { error: t("errors.question") };
  if (!isPollKind(kind)) return { error: t("errors.kind") };
  const read = optionsFrom(formData);
  if ("error" in read) return { error: t(`errors.${read.error}`) };
  if (read.options.length < POLL_LIMITS.minOptions) return { error: t("errors.twoOptions") };
  if (read.options.length > POLL_LIMITS.maxOptions) return { error: t("errors.maxOptions", { max: POLL_LIMITS.maxOptions }) };
  if ((await prisma.tripPoll.count({ where: { tripId } })) >= POLL_LIMITS.perTrip) return { error: t("errors.maxPolls", { max: POLL_LIMITS.perTrip }) };

  const poll = await prisma.tripPoll.create({
    data: { tripId, createdById: user.id, question, kind, options: { create: read.options.map((option, sortOrder) => ({ ...option, sortOrder })) } },
  });
  recordEvent("pollCreated", { userId: user.id, tripId }, { kind, options: read.options.length });
  refresh(tripId);
  await notifyTrip(tripId, user.id, { kind: "POLL", message: "pollCreated", values: { name: user.name ?? "", question }, href: pollHref(tripId, poll.id) });
  return { ok: true };
}

/** Anyone on the trip can suggest another option while the vote is open. */
export async function addPollOption(tripId: string, pollId: string, _: unknown, formData: FormData) {
  const found = await requirePoll(tripId, pollId);
  if ("error" in found) return { error: found.error };
  const { t, poll } = found;
  if (poll.closedAt) return { error: t("errors.closed") };
  const read = optionsFrom(formData);
  if ("error" in read) return { error: t(`errors.${read.error}`) };
  const [option] = read.options;
  if (!option) return { error: t("errors.optionTitle") };
  if (poll.options.some((other) => other.title.toLowerCase() === option.title.toLowerCase())) return { error: t("errors.sameOption") };
  if (poll.options.length >= POLL_LIMITS.maxOptions) return { error: t("errors.maxOptions", { max: POLL_LIMITS.maxOptions }) };
  await prisma.pollOption.create({ data: { ...option, pollId, sortOrder: poll.options.length } });
  refresh(tripId);
  return { ok: true };
}

export async function removePollOption(tripId: string, pollId: string, optionId: string) {
  const found = await requirePoll(tripId, pollId);
  if ("error" in found) return { error: found.error };
  const { t, poll, canManage } = found;
  if (!canManage) return { error: t("errors.manage") };
  if (poll.closedAt) return { error: t("errors.closed") };
  if (poll.options.length <= POLL_LIMITS.minOptions) return { error: t("errors.twoOptions") };
  await prisma.pollOption.deleteMany({ where: { id: optionId, pollId } });
  refresh(tripId);
  return { ok: true };
}

/** Ticks or unticks one option for the person signed in. */
export async function setPollVote(tripId: string, pollId: string, optionId: string, on: boolean) {
  const found = await requirePoll(tripId, pollId);
  if ("error" in found) return { error: found.error };
  const { t, user, poll } = found;
  if (poll.closedAt) return { error: t("errors.closed") };
  if (!poll.options.some((option) => option.id === optionId)) return { error: t("errors.optionGone") };
  if (on) {
    const { count } = await prisma.pollVote.createMany({ data: [{ optionId, userId: user.id }], skipDuplicates: true });
    if (count > 0) recordEvent("pollVoted", { userId: user.id, tripId }, {});
  } else {
    await prisma.pollVote.deleteMany({ where: { optionId, userId: user.id } });
  }
  refresh(tripId);
  return { ok: true };
}

/** Closes the vote with the option that was picked, which needn't be the one in the lead. */
export async function decidePoll(tripId: string, pollId: string, _: unknown, formData: FormData) {
  const found = await requirePoll(tripId, pollId);
  if ("error" in found) return { error: found.error };
  const { t, user, poll, canManage } = found;
  if (!canManage) return { error: t("errors.manage") };
  const winner = poll.options.find((option) => option.id === formData.get("optionId"));
  if (!winner) return { error: t("errors.optionGone") };
  // Two people deciding at once: the first pick stands, and only it is announced.
  const { count } = await prisma.tripPoll.updateMany({ where: { id: pollId, closedAt: null }, data: { closedAt: new Date(), winnerId: winner.id } });
  if (count === 0) return { error: t("errors.closed") };
  recordEvent("pollDecided", { userId: user.id, tripId }, {});
  refresh(tripId);
  await notifyTrip(tripId, user.id, {
    kind: "POLL",
    message: "pollDecided",
    values: { name: user.name ?? "", option: winner.title, question: poll.question },
    href: pollHref(tripId, pollId),
  });
  return { ok: true };
}

export async function reopenPoll(tripId: string, pollId: string) {
  const found = await requirePoll(tripId, pollId);
  if ("error" in found) return { error: found.error };
  if (!found.canManage) return { error: found.t("errors.manage") };
  await prisma.tripPoll.update({ where: { id: pollId }, data: { closedAt: null, winnerId: null } });
  refresh(tripId);
  return { ok: true };
}

/** Deletes the vote with its options, ticks and comments, and the notices about them. */
export async function deletePoll(tripId: string, pollId: string) {
  const found = await requirePoll(tripId, pollId);
  if ("error" in found) return { error: found.error };
  if (!found.canManage) return { error: found.t("errors.manage") };
  await prisma.$transaction([
    prisma.notification.deleteMany({
      where: { tripId, OR: [{ href: pollHref(tripId, pollId) }, { href: { startsWith: `/trips/${tripId}/votes?comments=poll-${pollId}&` } }] },
    }),
    prisma.tripPoll.delete({ where: { id: pollId } }),
  ]);
  refresh(tripId);
  return { ok: true };
}
