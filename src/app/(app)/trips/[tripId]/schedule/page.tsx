import { cookies } from "next/headers";
import { CalendarDays, CalendarPlus, TriangleAlert } from "lucide-react";
import { AddPlanButton, AddPlanProvider } from "@/components/add-plan";
import { InlineAction } from "@/components/action-form";
import { AirlineLogo } from "@/components/airline-logo";
import { CommentCount, CommentsFold, type Thread } from "@/components/comments";
import { SectionStorbert } from "@/components/section-storbert";
import { AskStorbertButton } from "@/components/storbert-panel";
import { plannerConfigured } from "@/lib/planner-agent";
import { BookingStatus } from "@/components/booking-status";
import { bookingIdeaOf } from "@/lib/booking";
import { FormDialog } from "@/components/form-dialog";
import { LinkedText } from "@/components/linked-text";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { FlightDetails } from "@/components/flight-details";
import { TransportDetails } from "@/components/transport-details";
import { TransportEditor } from "@/components/transport-form";
import { transportName } from "@/lib/transport";
import {
  PlanDetails,
  PlanIconTile,
  StayDetails,
} from "@/components/plan-details";
import { getT } from "@/i18n/server";
import { DirectionsButton } from "@/components/place-links";
import { activityPlace, type PlaceTarget } from "@/lib/place-links";
import {
  ActivityEditor,
  DaySection,
  PlanEditor,
  ScheduleItemMenu,
} from "@/components/day-editor";
import { MemberTag } from "@/components/member-tag";
import {
  FlightEditor,
  PlanForm,
  ActivityTags,
  PlanTag,
  StayEditor,
} from "@/components/plan-form";
import { airportInfo } from "@/lib/airports";
import { ScheduleBoard, ScheduleItem } from "@/components/schedule-board";
import type { TimelineEntry } from "@/components/schedule-clock";
import { deleteActivity } from "@/lib/actions/destinations";
import {
  deleteFlight,
  deleteScheduleItem,
  deleteStay,
  deleteTransport,
} from "@/lib/actions/schedule";
import { isolateName } from "@/lib/bidi";
import { SCHEDULE_LAYOUT_COOKIE } from "@/lib/constants";
import { dateKey, eachDate, formatDateLong, formatDayRange, formatTime } from "@/lib/dates";
import { orderDay, stayMoment, type DayPlan } from "@/lib/day-order";
import { flightPlan, itemPlan, stayPlan, stayTimeLabel, transportPlan } from "@/lib/day-plans";
import {
  airlineCodeOf,
  dayOffset,
  formatMinutes,
  MAX_CONNECTION_MINUTES,
  minutesBetween,
  seatList,
  terminalLabel,
} from "@/lib/flight-lookup";
import type { CommentKey } from "@/lib/comment-targets";
import { documentReaderConfigured } from "@/lib/document-reader";
import { startTripEarlier } from "@/lib/actions/trips";
import { WhoLine } from "@/components/trip-people";
import { leavesNightBefore, planOverlaps, type TimedPlan } from "@/lib/overlaps";
import { prisma } from "@/lib/prisma";
import { savedCookie } from "@/lib/renamed-cookies";
import { formatDegreeRange } from "@/lib/temperature";
import { readsFahrenheit } from "@/lib/temperature-unit";
import { activityLook } from "@/lib/tag-meta";
import { acceptedMembers, requireTrip } from "@/lib/trip-access";
import { loadComments } from "@/lib/trip-comments";
import { formatMoney } from "@/lib/utils";
import { idsOf } from "@/lib/who-goes";
import { navTitle } from "@/lib/page-title";

export const generateMetadata = () => navTitle("schedule");

/** Clashing plans named one by one before the rest are counted. */
const CLASHES_SHOWN = 3;

export default async function SchedulePage({
  params,
}: {
  params: Promise<{ tripId: string }>;
}) {
  const { tripId } = await params;
  const fahrenheit = await readsFahrenheit();
  const layoutCookie = savedCookie(await cookies(), SCHEDULE_LAYOUT_COOKIE);
  const initialLayout = layoutCookie === "calendar" ? "calendar" : "list";
  const { trip, membership } = await requireTrip(tripId);
  const t = await getT("schedule");
  const tCommon = await getT("common");
  const tLabels = await getT("labels");
  const tTransport = await getT("transport");
  const locale = t.locale;
  const [members, destinations, flights, transports, stays, items, weatherDays, comments] =
    await Promise.all([
      acceptedMembers(tripId),
      prisma.destination.findMany({
        where: { tripId },
        include: {
          activities: {
            include: { expense: { select: { amount: true, currency: true } }, travelers: { select: { userId: true } } },
          },
        },
        orderBy: [
          { startDate: "asc" },
          { endDate: "asc" },
          { sortOrder: "asc" },
        ],
      }),
      prisma.flight.findMany({
        where: { tripId },
        include: {
          travelers: { include: { user: true } },
          expense: { select: { amount: true, currency: true } },
        },
        orderBy: { departAt: "asc" },
      }),
      prisma.transport.findMany({
        where: { tripId },
        include: {
          travelers: { include: { user: true } },
          expense: { select: { amount: true, currency: true } },
        },
        orderBy: { departAt: "asc" },
      }),
      prisma.stay.findMany({
        where: { tripId },
        include: { expense: { select: { amount: true, currency: true } }, travelers: { select: { userId: true } } },
        orderBy: { checkIn: "asc" },
      }),
      prisma.scheduleItem.findMany({
        where: { tripId },
        include: { travelers: { select: { userId: true } } },
        orderBy: { startAt: "asc" },
      }),
      prisma.weatherDay.findMany({ where: { destination: { tripId } } }),
      loadComments(tripId, { id: membership.userId, admin: membership.role === "ADMIN" }),
    ]);

  const flightLookup = Boolean(process.env.AERODATABOX_API_KEY);
  const canRead = documentReaderConfigured();
  // Flight times are stored as each airport's local wall-clock time, so "YYYY-MM-DDTHH:mm" is that local time.
  const localTime = (date: Date) => date.toISOString().slice(0, 16);
  // A flight connects from an earlier one that lands at its departure airport within a day. Both times
  // are local to that airport, so the gap between them is the real layover.
  const connections = new Map<
    string,
    { from: (typeof flights)[number]; minutes: number }
  >();
  for (const flight of flights) {
    const from = flights
      .filter(
        (other) =>
          other.id !== flight.id && other.toAirport === flight.fromAirport,
      )
      .map((other) => ({
        from: other,
        minutes: minutesBetween(
          localTime(other.arriveAt),
          localTime(flight.departAt),
        ),
      }))
      .filter(
        (option) =>
          option.minutes >= 0 && option.minutes <= MAX_CONNECTION_MINUTES,
      )
      .sort((a, b) => a.minutes - b.minutes)[0];
    if (from) connections.set(flight.id, from);
  }

  const people = members.map((member) => ({
    id: member.userId,
    label: (
      <MemberTag
        userId={member.userId}
        name={member.user.name}
        imageKey={member.user.imageKey}
      />
    ),
  }));
  // One array shared by every form, so the page sends it once.
  const destinationOptions = destinations.map((destination) => ({
    id: destination.id,
    name: destination.name,
  }));
  const days = eachDate(trip.startDate, trip.endDate);
  const tripDays = days.map(dateKey);
  // Something to do at a place that hasn't been given a day (an event Storbert found without a programme, say).
  const undated = destinations.flatMap((destination) =>
    destination.activities
      .filter((activity) => !activity.startAt)
      .map((activity) => ({ ...activity, place: destination.name })),
  );

  // Plans on days the trip no longer covers, after it was made shorter or moved. The days below can't show them.
  // A stay still counts as shown when its check-in or check-out is on one of the trip's days.
  const isOutside = (date: Date) => !tripDays.includes(dateKey(date));
  const staysOutside = stays.filter((stay) => isOutside(stay.checkIn) && isOutside(stay.checkOut));
  const outsideDays = [
    ...new Set(
      [
        ...flights.map((flight) => flight.departAt),
        ...transports.map((transport) => transport.departAt),
        ...items.map((item) => item.startAt),
        ...destinations.flatMap((destination) => destination.activities.flatMap((activity) => activity.startAt ?? [])),
      ]
        .filter(isOutside)
        .concat(staysOutside.map((stay) => stay.checkIn))
        .map(dateKey),
    ),
  ].sort();

  // A flight or train the night before is the start of the trip, not something outside it.
  const startsEve = leavesNightBefore(trip.startDate, [...flights, ...transports].filter((ride) => ride.status === "BOOKED"));

  // Days each repeating plan/activity is on, so its edit form can show (and manage) all of them.
  const seriesDays = new Map<string, string[]>();
  const addSeriesDay = (seriesId: string | null, startAt: Date | null) => {
    if (!seriesId || !startAt) return;
    seriesDays.set(seriesId, [
      ...(seriesDays.get(seriesId) ?? []),
      dateKey(startAt),
    ]);
  };
  for (const item of items) addSeriesDay(item.seriesId, item.startAt);
  for (const destination of destinations) {
    for (const activity of destination.activities)
      addSeriesDay(activity.seriesId, activity.startAt);
  }
  const otherSeriesDays = (seriesId: string | null, startAt: Date | null) =>
    seriesId && startAt
      ? (seriesDays.get(seriesId) ?? []).filter(
          (day) => day !== dateKey(startAt),
        )
      : [];
  const itemClass =
    // Wraps so the place buttons (basis-full, after the menu) get their own full-width row under the text and menu.
    "schedule-item flex flex-wrap items-start justify-between gap-x-3 in-data-[layout=calendar]:flex-nowrap rounded-2xl bg-card px-4 py-3 text-sm shadow-soft ring-1 ring-foreground/[0.05] in-data-[layout=calendar]:bg-surface in-data-[layout=calendar]:shadow-none in-data-[layout=calendar]:ring-0 in-data-[layout=calendar]:items-center in-data-[layout=calendar]:gap-1 in-data-[layout=calendar]:rounded-md in-data-[layout=calendar]:relative in-data-[layout=calendar]:w-full in-data-[layout=calendar]:min-w-0 in-data-[layout=calendar]:overflow-hidden in-data-[layout=calendar]:cursor-pointer in-data-[layout=calendar]:py-1 in-data-[layout=calendar]:pe-6 in-data-[layout=calendar]:ps-1.5 in-data-[layout=calendar]:text-xs in-data-[layout=calendar]:transition-colors in-data-[layout=calendar]:hover:bg-secondary";
  // Every card opens its details dialog, so it reads as clickable in the list too.
  const cardClass = `${itemClass} cursor-pointer transition-[box-shadow,transform] duration-200 hover:-translate-y-px hover:shadow-lift in-data-[layout=calendar]:hover:translate-y-0 in-data-[layout=calendar]:hover:shadow-none`;
  const costOf = (expense: { amount: unknown; currency: string } | null) =>
    expense ? formatMoney(Number(expense.amount), expense.currency, locale) : null;
  const destinationName = (id: string | null) =>
    destinations.find((destination) => destination.id === id)?.name ?? null;
  const detailClass = "in-data-[layout=calendar]:hidden";

  // Every timed entry, so the board can highlight what's happening now and what's next. The ids match each
  // ScheduleItem's timeId.
  const plusMinutes = (date: Date, minutes: number) =>
    new Date(date.getTime() + minutes * 60_000);
  const timeline: TimelineEntry[] = [
    ...flights.map((flight) => ({
      id: `flight-${flight.id}`,
      start: localTime(flight.departAt),
      // The arrival is in another time zone, so the flying time gives the real end when it's known.
      end: localTime(
        flight.durationMinutes
          ? plusMinutes(flight.departAt, flight.durationMinutes)
          : flight.arriveAt,
      ),
      allDay: false,
    })),
    ...transports.map((transport) => ({
      id: `transport-${transport.id}`,
      start: localTime(transport.departAt),
      end: localTime(transport.arriveAt),
      allDay: false,
    })),
    ...stays.flatMap((stay) => [
      {
        id: `stay-${stay.id}-in`,
        start: localTime(stay.checkIn),
        end: null,
        allDay: !stay.checkInTimed,
      },
      {
        id: `stay-${stay.id}-out`,
        start: localTime(stay.checkOut),
        end: null,
        allDay: !stay.checkOutTimed,
      },
    ]),
    ...destinations.flatMap((destination) =>
      destination.activities.flatMap((activity) =>
        activity.startAt
          ? [
              {
                id: `activity-${activity.id}`,
                start: localTime(activity.startAt),
                end: activity.endAt ? localTime(activity.endAt) : null,
                allDay: activity.allDay,
              },
            ]
          : [],
      ),
    ),
    ...items.map((item) => ({
      id: `item-${item.id}`,
      start: localTime(item.startAt),
      end: item.endAt ? localTime(item.endAt) : null,
      allDay: item.allDay,
    })),
  ];
  // Plans still ahead that someone would have to be at together. Rental cars span days, stays have flexible
  // hours, and ideas aren't fixed yet, so none of those clash with anything.
  const today = dateKey(new Date());
  const ridePlan = (id: string, title: string, ride: { departAt: Date; arriveAt: Date; travelers: { userId: string }[] }): TimedPlan => ({
    id,
    title,
    start: ride.departAt,
    end: ride.arriveAt,
    people: idsOf(ride.travelers),
  });
  const clashes = planOverlaps(
    [
      ...flights.filter((flight) => flight.status === "BOOKED").map((flight) => ridePlan(`flight-${flight.id}`, `${flight.airline} ${flight.flightNumber}`, flight)),
      ...transports
        .filter((transport) => transport.status === "BOOKED" && transport.mode !== "CAR")
        .map((transport) => ridePlan(`transport-${transport.id}`, transportName(transport, tTransport), transport)),
      ...items
        .filter((item) => !item.allDay)
        .map((item) => ({ id: `item-${item.id}`, title: item.title, start: item.startAt, end: item.endAt, people: idsOf(item.travelers) })),
      ...destinations.flatMap((destination) =>
        destination.activities.flatMap((activity) =>
          activity.startAt && !activity.allDay
            ? [{ id: `activity-${activity.id}`, title: activity.title, start: activity.startAt, end: activity.endAt, people: idsOf(activity.travelers) }]
            : [],
        ),
      ),
    ].filter((plan) => dateKey(plan.end ?? plan.start) >= today),
  );
  const clashesWith = new Map<string, string[]>();
  for (const [a, b] of clashes) {
    clashesWith.set(a.id, [...(clashesWith.get(a.id) ?? []), b.title]);
    clashesWith.set(b.id, [...(clashesWith.get(b.id) ?? []), a.title]);
  }
  const names = new Intl.ListFormat(locale, { type: "conjunction" });
  /** The line on a card that says what else is on then. */
  const clashNote = (id: string) => {
    const others = clashesWith.get(id);
    return others ? (
      <p className={`mt-1 flex items-start gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-300 ${detailClass}`}>
        <TriangleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
        <span className="min-w-0 [overflow-wrap:anywhere]">{t("overlap.with", { names: names.format(others.map(isolateName)) })}</span>
      </p>
    ) : null;
  };
  const threadOf = (target: CommentKey): Thread => ({ tripId, target, comments: comments.get(target) ?? [] });
  // The directions icon beside a card's menu. The full Maps and directions buttons are in its details dialog,
  // and calendar cells are too small for an extra button.
  const cardActions = (
    target: CommentKey,
    places: { label?: string; place: PlaceTarget }[],
    menu: React.ReactNode,
    route?: { from: PlaceTarget; to: PlaceTarget } | null,
  ) => (
    <div className="flex shrink-0 items-center gap-0.5">
      <CommentCount count={comments.get(target)?.length ?? 0} className={detailClass} />
      <DirectionsButton places={places} route={route} className={detailClass} />
      {menu}
    </div>
  );
  // The whole title in the list, wrapping on a phone; a calendar cell has room for one line.
  const titleTextClass = "min-w-0 flex-1 [overflow-wrap:anywhere] in-data-[layout=calendar]:truncate";
  const titleClass =
    "flex w-full min-w-0 flex-wrap items-center gap-2 font-medium in-data-[layout=calendar]:flex-nowrap in-data-[layout=calendar]:gap-1 in-data-[layout=calendar]:overflow-hidden";

  const chooseDay = (title: string, editor: React.ReactNode, className = "w-full sm:w-fit sm:justify-self-end") => (
    <FormDialog
      title={t("undated.choose")}
      description={title}
      triggerIcon={<CalendarPlus />}
      triggerVariant="outline"
      triggerSize="sm"
      triggerClassName={className}
    >
      {editor}
    </FormDialog>
  );

  /** One day's cards, in order. An outside day is one the trip no longer covers: its plans can be moved to a day of the trip. */
  const scheduleDay = (day: Date, outside = false) => {
    const key = dateKey(day);
    const weather = weatherDays.find(
      (entry) => dateKey(entry.date) === key,
    );
    const dayFlights = flights.filter(
      (flight) => dateKey(flight.departAt) === key,
    );
    const dayTransports = transports.filter(
      (transport) => dateKey(transport.departAt) === key,
    );
    const dayStays = stays.filter((stay) =>
      outside
        ? staysOutside.includes(stay) && dateKey(stay.checkIn) === key
        : dateKey(stay.checkIn) === key || dateKey(stay.checkOut) === key,
    );
    const dayItems = items.filter(
      (item) => dateKey(item.startAt) === key,
    );
    const dayActivities = destinations.flatMap((destination) =>
      destination.activities
        .filter(
          (activity) =>
            activity.startAt && dateKey(activity.startAt) === key,
        )
        .map((activity) => ({
          ...activity,
          place: destination.name,
          target:
            activity.lat != null && activity.lng != null
              ? {
                  name: activity.placeName ?? activity.title,
                  placeId: activity.placeId,
                  lat: activity.lat,
                  lng: activity.lng,
                }
              : {
                  name: destination.name,
                  address: destination.address,
                  placeId: destination.placeId,
                  lat: destination.lat,
                  lng: destination.lng,
                },
        })),
    );
    const empty =
      dayFlights.length +
        dayTransports.length +
        dayStays.length +
        dayItems.length +
        dayActivities.length ===
      0;

    const count =
      dayFlights.length + dayTransports.length + dayStays.length + dayItems.length + dayActivities.length;
    const content = (
      <>
        {empty ? (
          <p
            className={`flex items-center gap-2 text-sm text-muted-foreground ${detailClass}`}
          >
            <CalendarDays className="size-4" />
            {t("page.nothingPlanned")}
          </p>
        ) : null}
        {orderDay<{ plan: DayPlan; node: React.ReactNode | ((moved: boolean) => React.ReactNode) }>([
          ...dayFlights.map((flight) => {
            const connection = connections.get(flight.id);
            const overnight = dayOffset(
              localTime(flight.departAt),
              localTime(flight.arriveAt),
            );
            const flightLabel = `${flight.airline} ${flight.flightNumber}`;
            const menu = (
              <ScheduleItemMenu
                label={flightLabel}
                confirmMessage={tCommon("confirmRemove", { name: flightLabel })}
                remove={deleteFlight.bind(null, tripId, flight.id)}
              >
                <FlightEditor
                  tripId={tripId}
                  people={people}
                  lookup={flightLookup}
                  flight={{
                    id: flight.id,
                    airline: flight.airline,
                    flightNumber: flight.flightNumber,
                    fromAirport: flight.fromAirport,
                    toAirport: flight.toAirport,
                    fromTerminal: flight.fromTerminal ?? "",
                    toTerminal: flight.toTerminal ?? "",
                    durationMinutes: flight.durationMinutes,
                    departAt: localTime(flight.departAt),
                    arriveAt: localTime(flight.arriveAt),
                    confirmation: flight.confirmation ?? "",
                    seats: flight.seats ?? "",
                    notes: flight.notes ?? "",
                    travelerIds: flight.travelers.map(
                      (traveler) => traveler.userId,
                    ),
                  }}
                />
              </ScheduleItemMenu>
            );
            const card = (
              <div className={cardClass}>
                <div className="min-w-0 flex-1">
                  <p className={titleClass}>
                    <PlanTag kind="FLIGHT" />
                    <AirlineLogo
                      code={airlineCodeOf(flight.flightNumber)}
                      className="in-data-[layout=calendar]:hidden"
                    />
                    <span className={titleTextClass}>
                      {formatTime(flight.departAt)} <bdi>{flight.airline}</bdi>{" "}
                      {flight.flightNumber}
                    </span>
                  </p>
                  <p className={`text-muted-foreground ${detailClass}`}>
                    <span className="font-mono">
                      {flight.fromAirport}
                    </span>
                    {flight.fromTerminal
                      ? ` (${terminalLabel(flight.fromTerminal, locale)})`
                      : ""}{" "}
                    →{" "}
                    <span className="font-mono">
                      {flight.toAirport}
                    </span>
                    {flight.toTerminal
                      ? ` (${terminalLabel(flight.toTerminal, locale)})`
                      : ""}
                    {t("page.arrives", { time: formatTime(flight.arriveAt) })}
                    {overnight !== 0 ? (
                      <sup className="ms-0.5">
                        {overnight > 0 ? `+${overnight}` : overnight}
                      </sup>
                    ) : null}
                    {flight.durationMinutes
                      ? ` · ${formatMinutes(flight.durationMinutes, locale)}`
                      : ""}
                    {flight.confirmation
                      ? ` · ${flight.confirmation}`
                      : ""}
                    {flight.seats ? ` · ${t("page.seats", { seats: flight.seats })}` : ""}
                  </p>
                  {connection ? (
                    <p
                      className={`text-xs text-muted-foreground ${detailClass}`}
                    >
                      {connection.from.flightNumber ===
                      flight.flightNumber
                        ? // The same number flying on: a stop, not a change of plane booked separately.
                          t("page.continues", {
                            flight: `${flight.airline} ${flight.flightNumber}`,
                            duration: formatMinutes(connection.minutes, locale),
                            airport: flight.fromAirport,
                          })
                        : t("page.connects", {
                            flight: `${connection.from.airline} ${connection.from.flightNumber}`,
                            duration: formatMinutes(connection.minutes, locale),
                            airport: flight.fromAirport,
                          })}
                    </p>
                  ) : null}
                  {flight.travelers.length > 0 ? (
                    <p
                      className={`mt-1 flex flex-wrap gap-2 ${detailClass}`}
                    >
                      {flight.travelers.map((traveler) => (
                        <MemberTag
                          key={traveler.userId}
                          userId={traveler.userId}
                          name={traveler.user.name}
                          imageKey={traveler.user.imageKey}
                        />
                      ))}
                    </p>
                  ) : null}
                  {clashNote(`flight-${flight.id}`)}
                  <BookingStatus
                    tripId={tripId}
                    kind="flight"
                    id={flight.id}
                    name={flightLabel}
                    idea={bookingIdeaOf(flight)}
                    className={detailClass}
                  />
                </div>
                {cardActions(
                  `flight-${flight.id}`,
                  [
                    {
                      label: t("page.toAirport", { airport: flight.fromAirport }),
                      place: {
                        name: t("page.airportName", { airport: flight.fromAirport }),
                        lat: flight.fromLat,
                        lng: flight.fromLng,
                      },
                    },
                    {
                      label: t("page.toAirport", { airport: flight.toAirport }),
                      place: {
                        name: t("page.airportName", { airport: flight.toAirport }),
                        lat: flight.toLat,
                        lng: flight.toLng,
                      },
                    },
                  ],
                  menu,
                )}
              </div>
            );
            return {
              plan: flightPlan(flight),
              node: (
                <ScheduleItem
                  key={flight.id}
                  timeId={`flight-${flight.id}`}
                  thread={threadOf(`flight-${flight.id}`)}
                  label={flightLabel}
                  opensInList
                  wide
                  icon={
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted ring-1 ring-foreground/10">
                      <AirlineLogo
                        code={airlineCodeOf(flight.flightNumber)}
                        className="size-7"
                      />
                    </span>
                  }
                  description={t("page.flightDescription", {
                    date: formatDateLong(flight.departAt, locale),
                    from: flight.fromAirport,
                    to: flight.toAirport,
                  })}
                  actions={menu}
                  details={
                    <FlightDetails
                      flight={{
                        airline: flight.airline,
                        flightNumber: flight.flightNumber,
                        fromAirport: flight.fromAirport,
                        toAirport: flight.toAirport,
                        fromInfo: airportInfo(flight.fromAirport),
                        toInfo: airportInfo(flight.toAirport),
                        fromTerminal: flight.fromTerminal,
                        toTerminal: flight.toTerminal,
                        fromLat: flight.fromLat,
                        fromLng: flight.fromLng,
                        toLat: flight.toLat,
                        toLng: flight.toLng,
                        departAt: flight.departAt,
                        arriveAt: flight.arriveAt,
                        durationMinutes: flight.durationMinutes,
                        confirmation: flight.confirmation,
                        seats: seatList(flight.seats),
                        notes: flight.notes,
                        checkedAt: flight.checkedAt,
                        travelers: flight.travelers.map((traveler) => ({
                          userId: traveler.userId,
                          name: traveler.user.name,
                          imageKey: traveler.user.imageKey,
                        })),
                        cost: costOf(flight.expense),
                        dayOffset: overnight,
                        connection: connection
                          ? {
                              label: `${connection.from.airline} ${connection.from.flightNumber}`,
                              minutes: connection.minutes,
                              sameNumber:
                                connection.from.flightNumber ===
                                flight.flightNumber,
                            }
                          : null,
                      }}
                    />
                  }
                >
                  {card}
                </ScheduleItem>
              ),
            };
          }),
          ...dayTransports.map((transport) => {
            const label = transportName(transport, tTransport);
            const from = {
              name: transport.fromName,
              placeId: transport.fromPlaceId,
              lat: transport.fromLat,
              lng: transport.fromLng,
            };
            const to = transport.toName
              ? {
                  name: transport.toName,
                  placeId: transport.toPlaceId,
                  lat: transport.toLat,
                  lng: transport.toLng,
                }
              : null;
            const menu = (
              <ScheduleItemMenu
                label={label}
                confirmMessage={tCommon("confirmRemove", { name: label })}
                remove={deleteTransport.bind(null, tripId, transport.id)}
              >
                <TransportEditor
                  tripId={tripId}
                  people={people}
                  transport={{
                    id: transport.id,
                    mode: transport.mode as "TRAIN",
                    operator: transport.operator ?? "",
                    number: transport.number ?? "",
                    from: { name: from.name, placeId: from.placeId ?? "", lat: from.lat, lng: from.lng },
                    to: to
                      ? { name: to.name, placeId: to.placeId ?? "", lat: to.lat, lng: to.lng }
                      : { name: "", placeId: "", lat: null, lng: null },
                    departAt: localTime(transport.departAt),
                    arriveAt: localTime(transport.arriveAt),
                    confirmation: transport.confirmation ?? "",
                    seats: transport.seats ?? "",
                    notes: transport.notes ?? "",
                    travelerIds: transport.travelers.map((traveler) => traveler.userId),
                  }}
                />
              </ScheduleItemMenu>
            );
            const card = (
              <div className={cardClass}>
                <div className="min-w-0 flex-1">
                  <p className={titleClass}>
                    <PlanTag kind={`TRANSPORT_${transport.mode}`} />
                    <span className={titleTextClass}>
                      {formatTime(transport.departAt)} <bdi>{label}</bdi>
                    </span>
                  </p>
                  <p className={`text-muted-foreground ${detailClass}`}>
                    <bdi>{transport.fromName}</bdi>
                    {transport.toName ? (
                      <>
                        {" → "}
                        <bdi>{transport.toName}</bdi>
                      </>
                    ) : null}
                    {t("page.arrives", { time: formatTime(transport.arriveAt) })}
                    {transport.confirmation ? ` · ${transport.confirmation}` : ""}
                    {transport.seats ? ` · ${t("page.seats", { seats: transport.seats })}` : ""}
                  </p>
                  {transport.travelers.length > 0 ? (
                    <p className={`mt-1 flex flex-wrap gap-2 ${detailClass}`}>
                      {transport.travelers.map((traveler) => (
                        <MemberTag
                          key={traveler.userId}
                          userId={traveler.userId}
                          name={traveler.user.name}
                          imageKey={traveler.user.imageKey}
                        />
                      ))}
                    </p>
                  ) : null}
                  {clashNote(`transport-${transport.id}`)}
                  <BookingStatus
                    tripId={tripId}
                    kind="transport"
                    id={transport.id}
                    name={label}
                    idea={bookingIdeaOf(transport)}
                    className={detailClass}
                  />
                </div>
                {cardActions(
                  `transport-${transport.id}`,
                  to
                    ? [
                        { label: t("details.from"), place: from },
                        { label: t("details.to"), place: to },
                      ]
                    : [{ place: from }],
                  menu,
                  to ? { from, to } : null,
                )}
              </div>
            );
            return {
              plan: transportPlan(transport),
              node: (
                <ScheduleItem
                  key={transport.id}
                  timeId={`transport-${transport.id}`}
                  thread={threadOf(`transport-${transport.id}`)}
                  label={label}
                  opensInList
                  wide
                  icon={<PlanIconTile kind={`TRANSPORT_${transport.mode}`} />}
                  description={`${tTransport.dynamic(`modes.${transport.mode}`, undefined, transport.mode)} · ${formatDateLong(transport.departAt, locale)}`}
                  actions={menu}
                  details={
                    <TransportDetails
                      transport={{
                        mode: transport.mode as "TRAIN",
                        operator: transport.operator,
                        number: transport.number,
                        from,
                        to,
                        departAt: transport.departAt,
                        arriveAt: transport.arriveAt,
                        confirmation: transport.confirmation,
                        seats: transport.seats,
                        notes: transport.notes,
                        travelers: transport.travelers.map((traveler) => ({
                          userId: traveler.userId,
                          name: traveler.user.name,
                          imageKey: traveler.user.imageKey,
                        })),
                        cost: costOf(transport.expense),
                      }}
                    />
                  }
                >
                  {card}
                </ScheduleItem>
              ),
            };
          }),
          ...dayStays.map((stay) => {
            const checkingIn = dateKey(stay.checkIn) === key;
            const stayDestination = destinationName(stay.destinationId);
            const plan = stayPlan(stay, checkingIn ? "in" : "out", stayDestination);
            const menu = (
              <ScheduleItemMenu
                label={stay.name}
                confirmMessage={tCommon("confirmRemove", { name: stay.name })}
                remove={deleteStay.bind(null, tripId, stay.id)}
              >
                <StayEditor
                  tripId={tripId}
                  destinations={destinationOptions}
                  stay={{
                    id: stay.id,
                    name: stay.name,
                    address: stay.address ?? "",
                    destinationId: stay.destinationId ?? "",
                    confirmation: stay.confirmation ?? "",
                    notes: stay.notes ?? "",
                    links: stay.links,
                    who: idsOf(stay.travelers),
                    checkIn: stayMoment(stay.checkIn, stay.checkInTimed),
                    checkOut: stayMoment(stay.checkOut, stay.checkOutTimed),
                  }}
                />
              </ScheduleItemMenu>
            );
            const card = (when: string) => (
              <div className={cardClass}>
                <div className="min-w-0 flex-1">
                  <p className={titleClass}>
                    <PlanTag kind="STAY" />
                    <span className={titleTextClass}>
                      <span className="hidden in-data-[layout=calendar]:inline">
                        {plan.noTime ? null : `${formatTime(plan.at)} `}
                      </span>
                      {checkingIn ? t("page.checkIn") : t("page.checkOut")}{" "}
                      · <bdi>{stay.name}</bdi>
                    </span>
                  </p>
                  <p className={`text-muted-foreground ${detailClass}`}>
                    {when}
                    {stay.address ? ` · ${stay.address}` : ""}
                  </p>
                  <WhoLine who={idsOf(stay.travelers)} staying className={detailClass} />
                  {checkingIn ? (
                    <BookingStatus
                      tripId={tripId}
                      kind="stay"
                      id={stay.id}
                      name={stay.name}
                      idea={bookingIdeaOf(stay)}
                      className={detailClass}
                    />
                  ) : null}
                </div>
                {cardActions(
                  `stay-${stay.id}`,
                  [
                    {
                      place: {
                        name: stay.name,
                        address: stay.address,
                        lat: stay.lat,
                        lng: stay.lng,
                      },
                    },
                  ],
                  menu,
                )}
              </div>
            );
            return {
              plan,
              node: (moved: boolean) => (
                <ScheduleItem
                  key={`${stay.id}-${key}`}
                  timeId={`stay-${stay.id}-${checkingIn ? "in" : "out"}`}
                  thread={threadOf(`stay-${stay.id}`)}
                  label={stay.name}
                  opensInList
                  wide
                  icon={<PlanIconTile kind="STAY" />}
                  description={`${checkingIn ? t("page.checkIn") : t("page.checkOut")} · ${formatDateLong(checkingIn ? stay.checkIn : stay.checkOut, locale)}`}
                  actions={menu}
                  details={
                    <StayDetails
                      stay={{
                        name: stay.name,
                        address: stay.address,
                        destination: stayDestination,
                        lat: stay.lat,
                        lng: stay.lng,
                        checkIn: stay.checkIn,
                        checkOut: stay.checkOut,
                        checkInTimed: stay.checkInTimed,
                        checkOutTimed: stay.checkOutTimed,
                        confirmation: stay.confirmation,
                        notes: stay.notes,
                        links: stay.links,
                        who: idsOf(stay.travelers),
                        cost: costOf(stay.expense),
                      }}
                    />
                  }
                >
                  {card(stayTimeLabel(tCommon, plan, moved))}
                </ScheduleItem>
              ),
            };
          }),
          ...dayActivities.map((activity) => {
            const fields = {
              id: activity.id,
              title: activity.title,
              notes: activity.notes ?? "",
              place: activityPlace(activity),
              who: idsOf(activity.travelers),
              startAt: activity.startAt
                ? activity.startAt.toISOString().slice(0, 16)
                : "",
              endAt: activity.endAt
                ? activity.endAt.toISOString().slice(0, 16)
                : "",
              allDay: activity.allDay,
              seriesDays: otherSeriesDays(
                activity.seriesId,
                activity.startAt,
              ),
            };
            const menu = (
              <ScheduleItemMenu
                label={activity.title}
                confirmMessage={tCommon("confirmRemove", { name: activity.title })}
                remove={deleteActivity.bind(null, tripId, activity.id)}
              >
                <ActivityEditor tripId={tripId} tripDays={tripDays} activity={{ ...fields, tags: activity.tags }} />
              </ScheduleItemMenu>
            );
            const card = (
              <div className={cardClass}>
                <div className="min-w-0 flex-1">
                  <p className={titleClass}>
                    <ActivityTags tags={activity.tags} />
                    <span className={titleTextClass}>
                      <span className="hidden in-data-[layout=calendar]:inline">
                        {activity.startAt && !activity.allDay
                          ? `${formatTime(activity.startAt)} `
                          : ""}
                      </span>
                      <bdi>{activity.title}</bdi>
                    </span>
                  </p>
                  <p className={`text-muted-foreground ${detailClass}`}>
                    {activity.placeName ? <bdi>{activity.placeName}</bdi> : activity.place}
                    {activity.allDay
                      ? ` · ${t("page.allDay")}`
                      : activity.startAt
                        ? ` · ${formatTime(activity.startAt)}${activity.endAt ? `–${formatTime(activity.endAt)}` : ""}`
                        : ""}
                  </p>
                  <WhoLine who={idsOf(activity.travelers)} className={detailClass} />
                  {clashNote(`activity-${activity.id}`)}
                </div>
                {cardActions(`activity-${activity.id}`, [{ place: activity.target }], menu)}
              </div>
            );
            // The filter above keeps only activities with a start time.
            const startAt = activity.startAt!;
            return {
              plan: { at: startAt, allDay: activity.allDay } as DayPlan,
              node: (
                <div key={activity.id} className="grid min-w-0 gap-2">
                  <ScheduleItem
                    timeId={`activity-${activity.id}`}
                    thread={threadOf(`activity-${activity.id}`)}
                    label={activity.title}
                    opensInList
                    wide
                    icon={
                      <PlanIconTile {...activityLook(activity.tags)} />
                    }
                    description={t("page.activityIn", { place: activity.place, date: formatDateLong(startAt, locale) })}
                    actions={menu}
                    details={
                      <PlanDetails
                        plan={{
                          start: startAt,
                          end: activity.endAt,
                          allDay: activity.allDay,
                          placeName: activity.placeName,
                          destination: activity.place,
                          tags: activity.tags,
                          who: idsOf(activity.travelers),
                          seriesDays: otherSeriesDays(
                            activity.seriesId,
                            activity.startAt,
                          ),
                          cost: costOf(activity.expense),
                          notes: activity.notes,
                          places: activity.target ? [{ place: activity.target }] : [],
                        }}
                      />
                    }
                  >
                    {card}
                  </ScheduleItem>
                  {outside
                    ? chooseDay(activity.title, <ActivityEditor tripId={tripId} tripDays={tripDays} activity={fields} pickDay />)
                    : null}
                </div>
              ),
            };
          }),
          ...dayItems.map((item) => {
            const fields = {
              id: item.id,
              title: item.title,
              kind: item.kind,
              startAt: item.startAt.toISOString().slice(0, 16),
              endAt: item.endAt
                ? item.endAt.toISOString().slice(0, 16)
                : "",
              allDay: item.allDay,
              seriesDays: otherSeriesDays(
                item.seriesId,
                item.startAt,
              ),
              from: {
                name: item.placeName ?? "",
                placeId: item.placeId ?? "",
                lat: item.lat,
                lng: item.lng,
              },
              to: {
                name: item.toPlaceName ?? "",
                placeId: item.toPlaceId ?? "",
                lat: item.toLat,
                lng: item.toLng,
              },
              notes: item.notes ?? "",
              who: idsOf(item.travelers),
            };
            const menu = (
              <ScheduleItemMenu
                label={item.title}
                confirmMessage={tCommon("confirmRemove", { name: item.title })}
                remove={deleteScheduleItem.bind(null, tripId, item.id)}
              >
                <PlanEditor tripId={tripId} tripDays={tripDays} plan={fields} />
              </ScheduleItemMenu>
            );
            const fromPlace =
              item.placeName || (item.lat != null && item.lng != null)
                ? {
                    name: item.placeName || item.title,
                    placeId: item.placeId,
                    lat: item.lat,
                    lng: item.lng,
                  }
                : null;
            const toPlace = item.toPlaceName
              ? {
                  name: item.toPlaceName,
                  placeId: item.toPlaceId,
                  lat: item.toLat,
                  lng: item.toLng,
                }
              : null;
            const itemPlaces = toPlace
              ? [
                  ...(fromPlace ? [{ label: t("details.from"), place: fromPlace }] : []),
                  { label: t("details.to"), place: toPlace },
                ]
              : fromPlace
                ? [{ place: fromPlace }]
                : [];
            const itemRoute = fromPlace && toPlace ? { from: fromPlace, to: toPlace } : null;
            const placeLine = [item.placeName, item.toPlaceName].filter(Boolean).join(" → ");
            const card = (
              <div className={cardClass}>
                <div className="min-w-0 flex-1">
                  <p className={titleClass}>
                    <PlanTag kind={item.kind} />
                    <span className={titleTextClass}>
                      {item.allDay ? (
                        <span
                          className={`me-1.5 rounded bg-background px-1.5 py-0.5 text-xs font-normal text-muted-foreground ${detailClass}`}
                        >
                          {t("page.allDay")}
                        </span>
                      ) : (
                        `${formatTime(item.startAt)}${item.endAt ? `–${formatTime(item.endAt)}` : ""} `
                      )}
                      <bdi>{item.title}</bdi>
                    </span>
                  </p>
                  {placeLine ? (
                    <p
                      className={`text-muted-foreground ${detailClass}`}
                    >
                      {placeLine}
                    </p>
                  ) : null}
                  <WhoLine who={idsOf(item.travelers)} className={detailClass} />
                  {clashNote(`item-${item.id}`)}
                </div>
                {cardActions(`plan-${item.id}`, itemPlaces, menu, itemRoute)}
              </div>
            );
            return {
              plan: itemPlan(item),
              node: (
                <div key={item.id} className="grid min-w-0 gap-2">
                  <ScheduleItem
                    timeId={`item-${item.id}`}
                    thread={threadOf(`plan-${item.id}`)}
                    label={item.title}
                    opensInList
                    wide
                    icon={<PlanIconTile kind={item.kind} />}
                    description={`${tLabels.dynamic(`planKinds.${item.kind}`, undefined, item.kind)} · ${formatDateLong(item.startAt, locale)}`}
                    actions={menu}
                    details={
                      <PlanDetails
                        plan={{
                          start: item.startAt,
                          end: item.endAt,
                          allDay: item.allDay,
                          placeName: item.placeName,
                          toPlaceName: item.toPlaceName,
                          destination: null,
                          tags: [],
                          who: idsOf(item.travelers),
                          seriesDays: otherSeriesDays(
                            item.seriesId,
                            item.startAt,
                          ),
                          cost: null,
                          notes: item.notes,
                          places: itemPlaces,
                          route: itemRoute,
                        }}
                      />
                    }
                  >
                    {card}
                  </ScheduleItem>
                  {outside
                    ? chooseDay(item.title, <PlanEditor tripId={tripId} tripDays={tripDays} plan={fields} pickDay />)
                    : null}
                </div>
              ),
            };
          }),
        ], (entry) => entry.plan)
          .map(({ thing: { node }, moved }) => (typeof node === "function" ? node(moved) : node))}
        {outside ? null : (
          <div className={`grid ${detailClass}`}>
            <AddPlanButton date={key} className="w-full border-dashed bg-transparent text-muted-foreground shadow-none hover:text-foreground" />
          </div>
        )}
      </>
    );
    return {
      key,
      date: key,
      dateLabel: formatDateLong(day, locale),
      count,
      countLabel: t("head.plans", { count }),
      condition: weather?.condition ?? null,
      forecast: weather
        ? `${tLabels.dynamic(`weather.${weather.condition}`, undefined, weather.condition)} · ${formatDegreeRange(weather.tempMin, weather.tempMax, fahrenheit)}`
        : null,
      content,
    };
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        as="h2"
        title={t("head.title")}
        description={t("head.intro")}
        storbert={plannerConfigured() ? <SectionStorbert tripId={tripId} section="schedule" /> : null}
        actions={
          <PlanForm
            tripId={tripId}
            currency={trip.baseCurrency}
            people={people}
            destinations={destinationOptions}
            tripDays={tripDays}
            flightLookup={flightLookup}
            canRead={canRead}
          />
        }
      />

      {flights.length +
        transports.length +
        stays.length +
        items.length +
        destinations.reduce(
          (sum, destination) => sum + destination.activities.length,
          0,
        ) ===
      0 ? (
        <EmptyState
          icon={CalendarDays}
          title={t("page.emptyTitle")}
          compact
          storbert
          action={plannerConfigured() ? <AskStorbertButton section="schedule" /> : undefined}
        >
          {t("page.emptyBody")}
        </EmptyState>
      ) : null}

      <AddPlanProvider
        tripId={tripId}
        currency={trip.baseCurrency}
        people={people}
        destinations={destinationOptions}
        tripDays={tripDays}
        flightLookup={flightLookup}
        canRead={canRead}
      >
        {undated.length > 0 ? (
          <section className="grid gap-3" aria-labelledby="no-day-yet">
            <div>
              <h3 id="no-day-yet" className="font-heading text-lg font-semibold tracking-tight">
                {t("undated.title")}
              </h3>
              <p className="text-sm text-muted-foreground">{t("undated.hint")}</p>
            </div>
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-2">
              {undated.map((activity) => {
                const fields = {
                  id: activity.id,
                  title: activity.title,
                  notes: activity.notes ?? "",
                  place: activityPlace(activity),
                  who: idsOf(activity.travelers),
                  seriesDays: otherSeriesDays(activity.seriesId, activity.startAt),
                };
                return (
                  <li
                    key={activity.id}
                    data-found={`activity-${activity.id}`}
                    className="grid gap-3 rounded-2xl bg-card px-4 py-3 text-sm shadow-soft ring-1 ring-foreground/[0.05]"
                  >
                    <div className="flex items-start gap-3">
                      <PlanIconTile {...activityLook(activity.tags)} />
                      <div className="grid min-w-0 flex-1 gap-0.5">
                        <p className="font-medium [overflow-wrap:anywhere]">
                          <bdi>{activity.title}</bdi>
                        </p>
                        <p className="text-muted-foreground">{activity.place}</p>
                        <WhoLine who={idsOf(activity.travelers)} />
                        {activity.notes ? (
                          <p dir="auto" className="text-start whitespace-pre-line text-muted-foreground">
                            <LinkedText>{activity.notes}</LinkedText>
                          </p>
                        ) : null}
                      </div>
                      <ScheduleItemMenu
                        label={activity.title}
                        confirmMessage={tCommon("confirmRemove", { name: activity.title })}
                        remove={deleteActivity.bind(null, tripId, activity.id)}
                      >
                        <ActivityEditor tripId={tripId} tripDays={tripDays} activity={{
                            ...fields,
                            startAt: "",
                            endAt: "",
                            allDay: activity.allDay,
                            tags: activity.tags,
                          }}
                        />
                      </ScheduleItemMenu>
                    </div>
                    <CommentsFold
                      thread={threadOf(`activity-${activity.id}`)}
                      // Starts as all day, so a day is enough.
                      action={chooseDay(
                        activity.title,
                        <ActivityEditor tripId={tripId} tripDays={tripDays} activity={{ ...fields, startAt: "", endAt: "", allDay: true }} />,
                        "grow",
                      )}
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
        {clashes.length > 0 ? (
          <div className="tone-amber flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-[var(--tone-icon)]" aria-hidden />
            <div className="grid min-w-0 gap-0.5">
              <p className="font-medium">{t("overlap.title", { count: clashes.length })}</p>
              <ul className="grid gap-0.5">
                {clashes.slice(0, CLASHES_SHOWN).map(([a, b]) => (
                  <li key={`${a.id}+${b.id}`} className="[overflow-wrap:anywhere]">
                    {formatDayRange(b.start, b.start, locale)}: {t("overlap.pair", { first: isolateName(a.title), second: isolateName(b.title) })}
                  </li>
                ))}
                {clashes.length > CLASHES_SHOWN ? <li>{t("overlap.more", { count: clashes.length - CLASHES_SHOWN })}</li> : null}
              </ul>
            </div>
          </div>
        ) : null}
        {outsideDays.length > 0 ? (
          <section className="grid gap-3 rounded-3xl p-3 ring-1 ring-amber-500/40 sm:p-4" aria-labelledby="outside-days">
            <div>
              <h3 id="outside-days" className="font-heading text-lg font-semibold tracking-tight">
                {t("outside.title")}
              </h3>
              <p className="text-sm text-pretty text-muted-foreground">{t("outside.hint")}</p>
            </div>
            {startsEve ? (
              <div className="flex flex-col gap-3 rounded-2xl bg-secondary px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                <p className="text-pretty">{t("outside.nightBefore")}</p>
                <InlineAction
                  action={startTripEarlier.bind(null, tripId, dateKey(trip.startDate))}
                  label={t("outside.startEarlier")}
                  variant="default"
                  fullWidthOnMobile
                />
              </div>
            ) : null}
            {outsideDays.map((key) => {
              const day = scheduleDay(new Date(`${key}T00:00:00Z`), true);
              return (
                <DaySection key={key} date={key} dateLabel={day.dateLabel} condition={null} forecast={null}>
                  {day.content}
                </DaySection>
              );
            })}
          </section>
        ) : null}
        <ScheduleBoard
          initialLayout={initialLayout}
          timeline={timeline}
          days={days.map((day) => scheduleDay(day))}
        />
      </AddPlanProvider>
    </div>
  );
}
