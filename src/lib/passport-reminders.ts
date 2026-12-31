import { formatDateText } from "@/lib/dates";
import { notifyUsers } from "@/lib/notify";
import { passportNotice } from "@/lib/passport-expiry";
import { prisma } from "@/lib/prisma";
import { localDateAndHour, REMINDER_HOUR } from "@/lib/trip-tasks";

/** Not in the evening or at night: this can always wait until the morning. */
const LAST_HOUR = 20;

/**
 * Tells people that their passport runs out before a trip, too soon after it, or in the coming months. Runs with
 * the to-do reminders. Only the passport that lasts longest counts, and only its owner hears about it.
 */
export async function sendPassportReminders(now = new Date()) {
  const passports = await prisma.personalDocument.findMany({
    where: { kind: "PASSPORT", expiresOn: { not: null } },
    orderBy: { expiresOn: "desc" },
    distinct: ["userId"],
    select: {
      id: true,
      expiresOn: true,
      expiryNotices: true,
      user: {
        select: {
          id: true,
          timeZone: true,
          country: true,
          passportCountries: true,
          memberships: {
            where: { status: "ACCEPTED", trip: { endDate: { gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) } } },
            orderBy: { trip: { startDate: "asc" } },
            select: { trip: { select: { id: true, name: true, endDate: true, countries: true } } },
          },
        },
      },
    },
  });

  let sent = 0;
  for (const passport of passports) {
    const { user } = passport;
    const local = localDateAndHour(now, user.timeZone);
    if (local.hour < REMINDER_HOUR || local.hour >= LAST_HOUR) continue;
    const expiresOn = passport.expiresOn!;
    const notice = passportNotice({
      expiresOn,
      trips: user.memberships.map((membership) => membership.trip),
      homeCountries: [...user.passportCountries, ...(user.country ? [user.country] : [])],
      sent: passport.expiryNotices,
      today: new Date(`${local.date}T00:00:00Z`),
    });
    if (!notice) continue;
    // Claimed first, so overlapping runs never send it twice.
    const claimed = await prisma.personalDocument.updateMany({
      where: { id: passport.id, expiresOn, expiryNotices: { equals: passport.expiryNotices } },
      data: { expiryNotices: notice.markSent },
    });
    if (claimed.count === 0) continue;
    const { trip } = notice;
    await notifyUsers(trip?.id ?? null, [user.id], {
      kind: "PASSPORT",
      href: trip ? `/trips/${trip.id}/documents` : "/documents",
      message: notice.problem === "expired" ? "passportExpired" : notice.problem === "soon" ? "passportSoon" : "passportDate",
      values: (locale) => ({ trip: trip?.name ?? "", date: formatDateText(expiresOn, locale) }),
    });
    sent += 1;
  }
  return sent;
}
