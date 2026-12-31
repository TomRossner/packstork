import type { Translator } from "@/i18n/translate";
import { getT } from "@/i18n/server";
import { PLAN_COLORS } from "@/lib/constants";
import { dateKey, dayOfWeek, formatDateShort, weekdayNames } from "@/lib/dates";
import type { FoundKind } from "@/lib/found";
import { prisma } from "@/lib/prisma";
import { activityLook } from "@/lib/tag-meta";
import { transportName } from "@/lib/transport";
import { withTheirGuests } from "@/lib/trip-access";
import { forPeople } from "@/lib/who-goes";

const DAY = 86_400_000;

/**
 * The next few things on a trip's calendar for this traveler, whatever kind they are. `from` is a wall-clock time;
 * all-day plans count from the start of its day. What the group does without them, or their children, stays on
 * the Schedule; with `ownRides`, so do flights and transport others take without them.
 */
export async function loadNextUp(tripId: string, userId: string, { from, take, ownRides = false }: { from: Date; take: number; ownRides?: boolean }) {
  const [tTransport, people] = await Promise.all([getT("transport"), withTheirGuests(tripId, userId)]);
  const mine = forPeople(people);
  const rides = ownRides ? mine : {};
  const upcoming = { OR: [{ startAt: { gte: from } }, { allDay: true, startAt: { gte: new Date(`${dateKey(from)}T00:00:00Z`) } }] };
  const [plans, activities, flights, transports] = await Promise.all([
    prisma.scheduleItem.findMany({
      where: { tripId, AND: [upcoming, mine] },
      orderBy: { startAt: "asc" },
      take,
      select: { id: true, title: true, kind: true, startAt: true, allDay: true, placeName: true },
    }),
    prisma.activity.findMany({
      where: { destination: { tripId }, AND: [upcoming, mine] },
      orderBy: { startAt: "asc" },
      take,
      select: { id: true, title: true, tags: true, startAt: true, allDay: true, placeName: true, destination: { select: { name: true } } },
    }),
    prisma.flight.findMany({
      where: { tripId, departAt: { gte: from }, ...rides },
      orderBy: { departAt: "asc" },
      take,
      select: { id: true, airline: true, flightNumber: true, fromAirport: true, toAirport: true, departAt: true },
    }),
    prisma.transport.findMany({
      where: { tripId, departAt: { gte: from }, ...rides },
      orderBy: { departAt: "asc" },
      take,
      select: { id: true, mode: true, operator: true, number: true, fromName: true, toName: true, departAt: true },
    }),
  ]);
  const found = (kind: FoundKind, id: string) => ({ id, found: { kind, id } });

  return [
    ...plans.map((plan) => ({
      ...found("plan", plan.id),
      title: plan.title,
      kind: plan.kind as string,
      tone: PLAN_COLORS[plan.kind as keyof typeof PLAN_COLORS] ?? "tone-slate",
      at: plan.startAt,
      allDay: plan.allDay,
      where: plan.placeName,
    })),
    ...activities.map((activity) => ({
      ...activityLook(activity.tags),
      ...found("activity", activity.id),
      title: activity.title,
      at: activity.startAt!,
      allDay: activity.allDay,
      where: activity.placeName ?? activity.destination.name,
    })),
    ...flights.map((flight) => ({
      ...found("flight", flight.id),
      title: `${flight.airline} ${flight.flightNumber}`,
      kind: "FLIGHT",
      tone: PLAN_COLORS.FLIGHT,
      at: flight.departAt,
      allDay: false,
      where: `${flight.fromAirport} → ${flight.toAirport}`,
    })),
    ...transports.map((transport) => ({
      ...found("transport", transport.id),
      title: transportName(transport, tTransport),
      kind: `TRANSPORT_${transport.mode}`,
      tone: "tone-cyan",
      at: transport.departAt,
      allDay: false,
      where: [transport.fromName, transport.toName].filter(Boolean).join(" → "),
    })),
  ]
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, take);
}

/** "Today", "Tomorrow", or "Tue, 5 Jan". `today` is midnight of the traveler's day. */
export function nextUpDay(date: Date, today: Date, t: Translator<"trips">) {
  const diff = Math.round((new Date(`${dateKey(date)}T00:00:00Z`).getTime() - today.getTime()) / DAY);
  if (diff === 0) return t("home.today");
  if (diff === 1) return t("home.tomorrow");
  return `${weekdayNames(t.locale)[dayOfWeek(date, t.locale)]}, ${formatDateShort(date, t.locale)}`;
}
