import webpush from "web-push";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages/en";
import type { Values } from "@/i18n/translate";
import { noticeDelivery, noticeGroup } from "@/lib/notice-prefs";
import { renderAll } from "@/lib/notice-texts";
import { prisma } from "@/lib/prisma";

type Notices = Messages["notifications"];

/** The notifications messages that have a title and a body. */
export type NoticeMessage = {
  [K in keyof Notices]: Notices[K] extends { title: unknown; body: unknown } ? K : never;
}[keyof Notices];

export type TripNotice = {
  kind: string;
  href: string;
  message: NoticeMessage;
  /**
   * Filled into the message. `name` is who did it; an empty name reads as "A traveler". A function gets
   * the recipient's language, for values that are text themselves.
   */
  values?: Values | ((locale: Locale) => Values);
};

const localeOf = (locale: string | null | undefined): Locale => (isLocale(locale) ? locale : DEFAULT_LOCALE);

/** Travelers without an account have no bell or phone to reach. */
async function recipients(userIds: string[]) {
  return prisma.user.findMany({ where: { id: { in: userIds }, guestTripId: null }, select: { id: true, locale: true } });
}

export async function notifyTrip(tripId: string, actorId: string, notice: TripNotice) {
  const members = await prisma.tripMember.findMany({
    where: { tripId, status: "ACCEPTED", userId: { not: actorId }, user: { guestTripId: null } },
    select: { user: { select: { id: true, locale: true } } },
  });
  if (members.length === 0) return;
  await deliver(
    tripId,
    members.map((member) => member.user),
    notice,
    actorId,
  );
}

/** Notifies these users about something no traveler did, such as an airline changing a flight. A plan's votes come before there is a trip. Pass `actorId` when it is someone's doing after all. */
export async function notifyUsers(tripId: string | null, userIds: string[], notice: TripNotice, actorId?: string) {
  if (userIds.length === 0) return;
  await deliver(tripId, await recipients(userIds), notice, actorId);
}

async function deliver(
  tripId: string | null,
  users: { id: string; locale: string | null }[],
  notice: TripNotice,
  actorId?: string,
) {
  const group = noticeGroup(notice.kind, notice.message);
  const [prefs, muted] = await Promise.all([
    prisma.user.findMany({ where: { id: { in: users.map((user) => user.id) } }, select: { id: true, mutedNotices: true, dailySummary: true } }),
    tripId ? prisma.tripMember.findMany({ where: { tripId, muted: true }, select: { userId: true } }) : [],
  ]);
  const mutedBy = new Set(muted.map((member) => member.userId));
  const delivery = new Map(prefs.map(({ id, ...pref }) => [id, noticeDelivery(group, { ...pref, tripMuted: mutedBy.has(id) })]));
  const wanted = users.filter((user) => (delivery.get(user.id) ?? "now") !== "skip");
  if (wanted.length === 0) return;

  // Every language is stored, so the bell shows the notice in whatever language the app is in when it is
  // read. The push alert goes out in the language the person has now.
  const texts = renderAll(notice.message, notice.values);
  const messages = new Map(wanted.map((user) => [user.id, texts[localeOf(user.locale)]]));
  await prisma.notification.createMany({
    data: wanted.map((user) => ({
      userId: user.id,
      tripId,
      ...(actorId ? { actorId } : {}),
      kind: notice.kind,
      ...messages.get(user.id)!,
      texts,
      href: notice.href,
      held: delivery.get(user.id) === "later",
    })),
  });
  await sendPush(new Map([...messages].filter(([id]) => delivery.get(id) !== "later")), notice.href);
}

/** An alert on each of these people's devices that have them turned on. */
export async function sendPush(messages: Map<string, { title: string; body: string }>, href: string) {
  if (messages.size === 0) return;
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) return;

  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || "mailto:hello@localhost",
    publicKey,
    privateKey,
  );

  const subscriptions = await prisma.pushSubscription.findMany({
    where: { userId: { in: [...messages.keys()] } },
  });

  await Promise.all(
    subscriptions.map(async (subscription) => {
      const message = messages.get(subscription.userId);
      if (!message) return;
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: { p256dh: subscription.p256dh, auth: subscription.auth },
          },
          JSON.stringify({ ...message, href }),
        );
      } catch (error) {
        const statusCode =
          typeof error === "object" && error && "statusCode" in error ? Number(error.statusCode) : 0;
        if (statusCode === 404 || statusCode === 410) {
          await prisma.pushSubscription.delete({ where: { id: subscription.id } }).catch(() => undefined);
        }
      }
    }),
  );
}
