"use server";

import { revalidatePath } from "next/cache";
import { getT } from "@/i18n/server";
import { COMMENT_MAX, commentColumn, commentHref, commentKeyOf, readCommentKey, type CommentKind } from "@/lib/comment-targets";
import { recordEvent } from "@/lib/events";
import { notifyTrip } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";

/** Longer comments are cut in the notice. */
const NOTICE_LENGTH = 140;

/** The name of the thing being commented on, if it is on this trip. */
async function targetTitle(tripId: string, kind: CommentKind, id: string): Promise<string | null> {
  const where = { id, tripId };
  switch (kind) {
    case "activity":
      return (await prisma.activity.findFirst({ where: { id, destination: { tripId } }, select: { title: true } }))?.title ?? null;
    case "plan":
      return (await prisma.scheduleItem.findFirst({ where, select: { title: true } }))?.title ?? null;
    case "stay":
      return (await prisma.stay.findFirst({ where, select: { name: true } }))?.name ?? null;
    case "poll":
      return (await prisma.tripPoll.findFirst({ where, select: { question: true } }))?.question ?? null;
    case "flight": {
      const flight = await prisma.flight.findFirst({ where, select: { airline: true, flightNumber: true } });
      return flight && `${flight.airline} ${flight.flightNumber}`;
    }
    case "transport": {
      const ride = await prisma.transport.findFirst({ where, select: { operator: true, number: true, fromName: true, toName: true } });
      return ride && ([ride.operator, ride.number].filter(Boolean).join(" ") || [ride.fromName, ride.toName].filter(Boolean).join(" → "));
    }
  }
}

export async function addComment(tripId: string, key: string, _: unknown, formData: FormData) {
  const t = await getT("comments");
  const { user } = await requireTrip(tripId);
  const target = readCommentKey(key);
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return { error: t("errors.empty") };
  if (body.length > COMMENT_MAX) return { error: t("errors.long", { max: COMMENT_MAX }) };
  const title = target ? await targetTitle(tripId, target.kind, target.id) : null;
  if (!target || title === null) return { error: t("errors.gone") };

  const comment = await prisma.tripComment.create({ data: { tripId, userId: user.id, body, [commentColumn(target.kind)]: target.id } });
  recordEvent("commentAdded", { userId: user.id, tripId }, { on: target.kind });
  revalidatePath(`/trips/${tripId}`, "layout");
  const line = body.replace(/\s+/g, " ");
  await notifyTrip(tripId, user.id, {
    kind: "COMMENT",
    message: "commentAdded",
    values: { name: user.name ?? "", item: title, comment: line.length > NOTICE_LENGTH ? `${line.slice(0, NOTICE_LENGTH).trimEnd()}…` : line },
    href: commentHref(tripId, target.kind, target.id, comment.id),
  });
  return { ok: true };
}

/** Whoever wrote it, or an admin. The notice that quotes it goes too. */
export async function deleteComment(tripId: string, commentId: string) {
  const t = await getT("comments");
  const { user, membership } = await requireTrip(tripId);
  const comment = await prisma.tripComment.findFirst({ where: { id: commentId, tripId } });
  if (!comment) return { error: t("errors.deleted") };
  if (comment.userId !== user.id && membership.role !== "ADMIN") return { error: t("errors.notYours") };
  const target = readCommentKey(commentKeyOf(comment));
  await prisma.$transaction([
    ...(target ? [prisma.notification.deleteMany({ where: { tripId, href: commentHref(tripId, target.kind, target.id, comment.id) } })] : []),
    prisma.tripComment.delete({ where: { id: comment.id } }),
  ]);
  revalidatePath(`/trips/${tripId}`, "layout");
  return { ok: true };
}
