import type { Translator } from "@/i18n/translate";
import { getT } from "@/i18n/server";
import { dateKey, formatTime } from "@/lib/dates";
import { orderDay, type DayPlan } from "@/lib/day-order";
import { flightPlan, itemPlan, stayPlan, stayTimeLabel, transportPlan } from "@/lib/day-plans";
import type { FoundKind } from "@/lib/found";
import type { PlaceTarget } from "@/lib/place-links";
import { prisma } from "@/lib/prisma";
import { activityLook } from "@/lib/tag-meta";
import { transportName } from "@/lib/transport";
import { withTheirGuests } from "@/lib/trip-access";
import { wallClockNow } from "@/lib/wall-clock";
import { forPeople } from "@/lib/who-goes";

const DAY = 86_400_000;

export type TodayItem = {
  id: string;
  /** Where it's found on the trip's pages. */
  found: { kind: FoundKind; id: string };
  kind: string;
  /** The color of its icon, for kinds without one of their own. */
  tone?: string;
  title: string;
  where: string | null;
  at: Date;
  end: Date | null;
  allDay: boolean;
  /** How its time reads, for checking in and out. */
  when?: string;
  /** Checking in or out without a time: some time today. */
  noTime?: boolean;
  places: { label?: string; place: PlaceTarget }[];
  route?: { from: PlaceTarget; to: PlaceTarget } | null;
};

export const point = (name: string | null, lat: number | null, lng: number | null, placeId?: string | null, address?: string | null) =>
  ({ name, lat, lng, placeId, address }) satisfies PlaceTarget;

/**
 * What the traveler's day on a trip looks like: today's plans in order, the day's weather, and the booked flights
 * and stays around it. With `ownRides`, flights and transport others take without them are left out too.
 */
export async function loadToday(tripId: string, userId: string, { ownRides = false } = {}) {
  const [t, tTransport, tCommon] = await Promise.all([getT("today"), getT("transport"), getT("common")]);
  const me = await prisma.user.findUnique({ where: { id: userId }, select: { timeZone: true } });
  const now = wallClockNow(me?.timeZone);
  const todayKey = dateKey(now);
  const dayStart = new Date(`${todayKey}T00:00:00Z`);
  const dayEnd = new Date(dayStart.getTime() + DAY);

  // What the group does without them, or their children, stays on the Schedule.
  const mine = forPeople(await withTheirGuests(tripId, userId));
  const rides = ownRides ? mine : {};

  const going = { travelers: { select: { userId: true } } } as const;

  // Today is about what is booked: an unbooked idea from the planner gets no check-in nudge or "tonight".
  const [destinations, flights, transports, stays, items, weather] = await Promise.all([
    prisma.destination.findMany({
      where: { tripId },
      orderBy: [{ startDate: "asc" }, { sortOrder: "asc" }],
      include: { activities: { where: { startAt: { gte: dayStart, lt: dayEnd }, ...mine } } },
    }),
    prisma.flight.findMany({
      where: { tripId, status: "BOOKED", departAt: { gte: dayStart, lt: new Date(dayStart.getTime() + 3 * DAY) }, ...rides },
      orderBy: { departAt: "asc" },
      include: { travelers: { select: { userId: true } }, checkInNotices: { where: { userId }, select: { departOn: true } } },
    }),
    prisma.transport.findMany({ where: { tripId, status: "BOOKED", departAt: { gte: dayStart, lt: dayEnd }, ...rides }, orderBy: { departAt: "asc" }, include: going }),
    prisma.stay.findMany({ where: { tripId, status: "BOOKED", checkIn: { lt: dayEnd }, checkOut: { gte: dayStart }, ...mine }, orderBy: { checkIn: "asc" }, include: { ...going, destination: { select: { name: true } } } }),
    prisma.scheduleItem.findMany({ where: { tripId, startAt: { gte: dayStart, lt: dayEnd }, ...mine }, orderBy: { startAt: "asc" }, include: going }),
    prisma.weatherDay.findMany({ where: { destination: { tripId }, date: dayStart }, include: { destination: { select: { id: true } } } }),
  ]);

  const here =
    destinations.find((destination) => dateKey(destination.startDate) <= todayKey && dateKey(destination.endDate) >= todayKey) ?? null;
  const todaysWeather = weather.find((entry) => entry.destination.id === here?.id) ?? weather[0] ?? null;

  const list: (TodayItem & { plan?: DayPlan })[] = [
    ...flights
      .filter((flight) => dateKey(flight.departAt) === todayKey)
      .map((flight) => ({
        id: `flight-${flight.id}`,
        found: { kind: "flight" as const, id: flight.id },
        kind: "FLIGHT",
        title: `${flight.airline} ${flight.flightNumber}`,
        where: `${flight.fromAirport} → ${flight.toAirport}`,
        at: flight.departAt,
        end: null,
        allDay: false,
        plan: flightPlan(flight),
        places: [{ label: t("airport", { code: flight.fromAirport }), place: point(t("airport", { code: flight.fromAirport }), flight.fromLat, flight.fromLng) }],
      })),
    ...transports.map((transport) => {
      const from = point(transport.fromName, transport.fromLat, transport.fromLng, transport.fromPlaceId);
      const to = transport.toName ? point(transport.toName, transport.toLat, transport.toLng, transport.toPlaceId) : null;
      return {
        id: `transport-${transport.id}`,
        found: { kind: "transport" as const, id: transport.id },
        kind: `TRANSPORT_${transport.mode}`,
        title: transportName(transport, tTransport),
        where: [transport.fromName, transport.toName].filter(Boolean).join(" → "),
        at: transport.departAt,
        end: transport.arriveAt,
        allDay: false,
        plan: transportPlan(transport),
        places: [{ place: from }],
        route: to ? { from, to } : null,
      };
    }),
    ...stays.flatMap((stay) => {
      const place = point(stay.name, stay.lat, stay.lng, null, stay.address);
      return [
        ...(dateKey(stay.checkIn) === todayKey
          ? [{ id: `in-${stay.id}`, found: { kind: "stay" as const, id: stay.id }, kind: "STAY", title: t("checkIn", { name: stay.name }), where: stay.address, at: stay.checkIn, end: null, allDay: false, plan: stayPlan(stay, "in", stay.destination?.name), places: [{ place }] }]
          : []),
        ...(dateKey(stay.checkOut) === todayKey
          ? [{ id: `out-${stay.id}`, found: { kind: "stay" as const, id: stay.id }, kind: "STAY", title: t("checkOut", { name: stay.name }), where: stay.address, at: stay.checkOut, end: null, allDay: false, plan: stayPlan(stay, "out", stay.destination?.name), places: [{ place }] }]
          : []),
      ];
    }),
    ...items.map((item) => {
      const from = item.placeName ? point(item.placeName, item.lat, item.lng, item.placeId) : null;
      const to = item.toPlaceName ? point(item.toPlaceName, item.toLat, item.toLng, item.toPlaceId) : null;
      return {
        id: `item-${item.id}`,
        found: { kind: "plan" as const, id: item.id },
        kind: item.kind,
        title: item.title,
        where: [item.placeName, item.toPlaceName].filter(Boolean).join(" → ") || null,
        at: item.startAt,
        end: item.endAt,
        allDay: item.allDay,
        plan: itemPlan(item),
        places: [...(from ? [{ place: from }] : []), ...(to ? [{ place: to }] : [])],
        route: from && to ? { from, to } : null,
      };
    }),
    ...destinations.flatMap((destination) =>
      destination.activities.map((activity) => ({
        id: `activity-${activity.id}`,
        found: { kind: "activity" as const, id: activity.id },
        ...activityLook(activity.tags),
        title: activity.title,
        where: activity.placeName ?? destination.name,
        at: activity.startAt!,
        end: activity.endAt,
        allDay: activity.allDay,
        places: [
          {
            place:
              activity.lat != null && activity.lng != null
                ? point(activity.placeName ?? activity.title, activity.lat, activity.lng, activity.placeId)
                : point(destination.name, destination.lat, destination.lng, destination.placeId, destination.address),
          },
        ],
      })),
    ),
  ];
  const ordered: TodayItem[] = orderDay(list, (item) => item.plan ?? item).map(({ thing: { plan, ...item }, moved }) =>
    plan?.stay ? { ...item, when: stayTimeLabel(tCommon, plan, moved), noTime: plan.noTime } : item,
  );

  return { now, todayKey, here, todaysWeather, list: ordered, flights, stays };
}

/** Started, and not over yet. */
export const isOn = (item: TodayItem, now: Date) => !item.allDay && item.at <= now && item.end != null && item.end > now;
export const isOver = (item: TodayItem, now: Date) => !item.allDay && !item.noTime && (item.end ?? item.at) < now && !isOn(item, now);
/** What to show for its time: "09:40", "Now", "All day", or when a stay can be checked in to. */
export const timeOf = (item: TodayItem, now: Date, t: Translator<"today">) => (item.allDay ? t("allDay") : isOn(item, now) ? t("now") : (item.when ?? formatTime(item.at)));
