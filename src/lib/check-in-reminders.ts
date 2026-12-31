import { checkInDue, continuesJourney } from "@/lib/check-in";
import { formatDate, formatDateShort, formatTime, parseDate } from "@/lib/dates";
import { localToInstant, timeZoneAt } from "@/lib/flight-duration";
import { notifyUsers } from "@/lib/notify";
import { prisma } from "@/lib/prisma";

const HOUR = 3_600_000;

/** Airports don't move, so each one's time zone is looked up once while the server runs. */
const zones = new Map<string, string>();
async function airportZone(code: string, lat: number | null, lng: number | null) {
  const known = zones.get(code);
  if (known) return known;
  const zone = lat === null || lng === null ? null : await timeZoneAt({ lat, lng });
  if (zone) zones.set(code, zone);
  return zone;
}

/**
 * Reminds everyone on a booked flight to check in, once, from the day before. Runs with the to-do reminders
 * every 15 minutes. A flight moved to another day gets a new reminder.
 */
export async function sendCheckInReminders(now = new Date()) {
  const flights = await prisma.flight.findMany({
    where: {
      status: "BOOKED",
      // Local times kept as if UTC: time zones run from 12 hours behind it to 14 ahead. Flights already gone are
      // read too, to tell their connections.
      departAt: { gte: new Date(now.getTime() - 36 * HOUR), lte: new Date(now.getTime() + 38 * HOUR) },
    },
    orderBy: { departAt: "asc" },
    include: {
      travelers: { select: { userId: true } },
      checkInNotices: { select: { userId: true, departOn: true } },
      trip: { select: { id: true, members: { where: { status: "ACCEPTED", user: { guestTripId: null } }, select: { user: { select: { id: true, timeZone: true } } } } } },
    },
  });

  let sent = 0;
  for (const flight of flights) {
    if (flight.departAt.getTime() < now.getTime() - 12 * HOUR) continue;
    const day = formatDate(flight.departAt);
    const reminded = new Set(flight.checkInNotices.filter((notice) => formatDate(notice.departOn) === day).map((notice) => notice.userId));
    const aboard = (one: (typeof flights)[number], userId: string) => one.travelers.length === 0 || one.travelers.some((traveler) => traveler.userId === userId);
    const people = flight.trip.members
      .map((member) => member.user)
      .filter(({ id }) => !reminded.has(id) && aboard(flight, id))
      .filter(({ id }) => !continuesJourney(flight, flights.filter((other) => other.tripId === flight.tripId && aboard(other, id))));
    if (people.length === 0) continue;

    const zone = await airportZone(flight.fromAirport, flight.fromLat, flight.fromLng);
    const userIds: string[] = [];
    for (const person of people) {
      // Without the airport's own time zone, the traveler's is the best guess.
      const departs = new Date(localToInstant(flight.departAt, zone ?? person.timeZone ?? "UTC"));
      if (!checkInDue({ departs, now, timeZone: person.timeZone })) continue;
      // Claimed first, so overlapping runs never send it twice.
      const claimed = await prisma.checkInNotice
        .create({ data: { flightId: flight.id, userId: person.id, departOn: parseDate(day)! } })
        .then(() => true)
        .catch(() => false);
      if (claimed) userIds.push(person.id);
    }
    if (userIds.length === 0) continue;

    const code = flight.confirmation?.trim() ?? "";
    await notifyUsers(flight.trip.id, userIds, {
      kind: "CHECK_IN",
      href: `/trips/${flight.trip.id}`,
      message: code ? "checkInWithCode" : "checkIn",
      values: (locale) => ({
        item: [flight.airline, flight.flightNumber].filter(Boolean).join(" "),
        route: `${flight.fromAirport} → ${flight.toAirport}`,
        when: `${formatDateShort(flight.departAt, locale)}, ${formatTime(flight.departAt)}`,
        code,
      }),
    });
    sent += userIds.length;
  }
  return sent;
}
