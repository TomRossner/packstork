import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";
import { summaryDue } from "@/lib/notice-prefs";
import { renderAll } from "@/lib/notice-texts";
import { sendPush } from "@/lib/notify";
import { prisma } from "@/lib/prisma";

/**
 * One alert in the evening about everything new, for people who asked for that instead of an alert each time.
 * Runs with the reminders every 15 minutes. What they have already read in the bell isn't counted.
 */
export async function sendDailySummaries(now = new Date()) {
  const people = await prisma.user.findMany({
    where: { dailySummary: true, notifications: { some: { held: true } } },
    select: { id: true, locale: true, timeZone: true, summarySentAt: true },
  });
  let sent = 0;
  for (const person of people) {
    if (!summaryDue(now, person.timeZone, person.summarySentAt)) continue;
    // Claimed first, so overlapping runs never send it twice.
    const claimed = await prisma.user.updateMany({ where: { id: person.id, summarySentAt: person.summarySentAt }, data: { summarySentAt: now } });
    if (claimed.count === 0) continue;
    const held = await prisma.notification.findMany({
      where: { userId: person.id, held: true },
      select: { id: true, readAt: true, tripId: true, trip: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    });
    await prisma.notification.updateMany({ where: { id: { in: held.map((notice) => notice.id) } }, data: { held: false } });
    const unread = held.filter((notice) => !notice.readAt);
    if (unread.length === 0) continue;
    const locale = isLocale(person.locale) ? person.locale : DEFAULT_LOCALE;
    const trips = new Map(unread.flatMap((notice) => (notice.tripId && notice.trip ? [[notice.tripId, notice.trip.name] as const] : [])));
    const names = new Intl.ListFormat(locale, { type: "conjunction" }).format(trips.values());
    const message = renderAll(names ? "summary" : "summaryPlain", { count: unread.length, trips: names })[locale];
    await sendPush(new Map([[person.id, message]]), trips.size === 1 ? `/trips/${[...trips.keys()][0]}` : "/trips");
    sent += 1;
  }
  return sent;
}
