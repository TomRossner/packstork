import Link from "next/link";
import { BellRing, Plus } from "lucide-react";
import { ChecklistFill, LuggageFill, PartlyCloudyFill, PinFill, UpcomingFill, VoteFill, WalletFill } from "@/components/icons/filled";
import { BookingStartCard } from "@/components/booking-start-card";
import { EndedTrip } from "@/components/ended-trip";
import { HomeCard } from "@/components/home-card";
import { TravelersCard } from "@/components/travelers-card";
import { DestinationRow } from "@/components/destination-card";
import { FlightDayCard } from "@/components/flight-day-card";
import { IconTile } from "@/components/icon-tile";
import { KindIcon } from "@/components/kind-icon";
import { MissingCard } from "@/components/missing-card";
import { MemberTag } from "@/components/member-tag";
import { Money } from "@/components/money-view";
import { LetVotersJoin } from "@/components/plan-share";
import { ProgressRing } from "@/components/progress-ring";
import { QuickActions } from "@/components/quick-actions";
import { TodayCard } from "@/components/today-card";
import { WeatherArt } from "@/components/weather-art";
import { WeatherDayDialog } from "@/components/weather-day-dialog";
import { weatherLook } from "@/components/weather-mark";
import { Button } from "@/components/ui/button";
import { getT } from "@/i18n/server";
import { PLAN_COLORS } from "@/lib/constants";
import { FORECAST_DAYS_AHEAD } from "@/lib/weather";
import { dateKey, dayOfWeek, formatDate, weekdayNames, formatDateLong, formatDayRange, formatDateShort, formatTime } from "@/lib/dates";
import { documentReaderConfigured } from "@/lib/document-reader";
import { settlerOf } from "@/lib/households";
import { balancesOf, loadSettlers, SETTLED_BY } from "@/lib/settle-up";
import { plannerConfigured } from "@/lib/planner-agent";
import { prisma } from "@/lib/prisma";
import { activityLook } from "@/lib/tag-meta";
import { loadTaskViews } from "@/lib/task-views";
import { loadPolls } from "@/lib/poll-views";
import { unansweredPolls } from "@/lib/trip-polls";
import { acceptedMembers, requireTrip, withTheirGuests } from "@/lib/trip-access";
import { tripTiming } from "@/lib/trip-timing";
import { transportName } from "@/lib/transport";
import { formatDegrees } from "@/lib/temperature";
import { readsFahrenheit } from "@/lib/temperature-unit";
import { wallClockNow } from "@/lib/wall-clock";
import { forPeople } from "@/lib/who-goes";
import { createExpense, scanReceipt } from "@/lib/actions/expenses";
import { deleteDestination } from "@/lib/actions/destinations";
import { cn } from "@/lib/utils";

const DAY_MS = 24 * 60 * 60 * 1000;

export default async function TripOverviewPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const { trip, membership } = await requireTrip(tripId);
  const [t, tLabels, tTodos, tTransport, tVotes, tPolls] = await Promise.all([getT("trips"), getT("labels"), getT("todos"), getT("transport"), getT("votes"), getT("polls")]);
  const timing = tripTiming(trip.startDate, trip.endDate);
  const locale = t.locale;
  const me = await prisma.user.findUnique({ where: { id: membership.userId }, select: { timeZone: true } });
  // Plans are stored as wall-clock times, so "now" is the clock where the traveler is.
  const now = wallClockNow(me?.timeZone);
  const today = new Date(`${dateKey(now)}T00:00:00Z`);
  const isAdmin = membership.role === "ADMIN";

  // Over: the planning gives way to settling up and looking back.
  if (timing.state === "past") return <EndedTrip trip={trip} userId={membership.userId} isAdmin={isAdmin} />;

  // During the trip the Today card lists today, so "Next up" starts tomorrow. Before it, what's over is left out.
  const nextUpFrom = timing.state === "now" ? new Date(today.getTime() + DAY_MS) : now;
  const upcoming = { OR: [{ startAt: { gte: nextUpFrom } }, { allDay: true, startAt: { gte: timing.state === "now" ? nextUpFrom : today } }] };

  const fahrenheit = await readsFahrenheit();
  // What the group does without them, or their children, stays on the Schedule.
  const mine = forPeople(await withTheirGuests(tripId, membership.userId));

  const [members, settlers, invites, destinations, expenses, plans, activities, flights, transports, weather, bags, todoViews, votedPlan, hasBookings, polls] =
    await Promise.all([
      acceptedMembers(tripId),
      loadSettlers(prisma, tripId, membership.userId),
      prisma.tripInvite.findMany({ where: { tripId, status: "PENDING" }, orderBy: { createdAt: "desc" } }),
      prisma.destination.findMany({ where: { tripId }, orderBy: [{ startDate: "asc" }, { endDate: "asc" }, { sortOrder: "asc" }] }),
      prisma.expense.findMany({
        where: { tripId, ...SETTLED_BY },
        include: { shares: true },
      }),
      prisma.scheduleItem.findMany({
        where: { tripId, AND: [upcoming, mine] },
        orderBy: { startAt: "asc" },
        take: 4,
        select: { id: true, title: true, kind: true, startAt: true, allDay: true, placeName: true },
      }),
      prisma.activity.findMany({
        where: { destination: { tripId }, AND: [upcoming, mine] },
        orderBy: { startAt: "asc" },
        take: 4,
        select: { id: true, title: true, tags: true, startAt: true, allDay: true, placeName: true, destination: { select: { name: true } } },
      }),
      prisma.flight.findMany({
        where: { tripId, departAt: { gte: nextUpFrom } },
        orderBy: { departAt: "asc" },
        take: 4,
        select: { id: true, airline: true, flightNumber: true, fromAirport: true, toAirport: true, departAt: true },
      }),
      prisma.transport.findMany({
        where: { tripId, departAt: { gte: nextUpFrom } },
        orderBy: { departAt: "asc" },
        take: 4,
        select: { id: true, mode: true, operator: true, number: true, fromName: true, toName: true, departAt: true },
      }),
      prisma.weatherDay.findMany({
        where: { destination: { tripId }, date: { gte: today > trip.startDate ? today : trip.startDate } },
        orderBy: { date: "asc" },
        take: 21,
        select: {
          date: true,
          tempMin: true,
          tempMax: true,
          precipitation: true,
          windSpeed: true,
          condition: true,
          destination: { select: { id: true, name: true } },
        },
      }),
      prisma.luggage.findMany({
        where: { tripId, userId: membership.userId },
        select: { items: { select: { packed: true } } },
      }),
      loadTaskViews(tripId, membership.userId, locale),
      // The plan this trip came from, so its owner can always get back to the votes.
      prisma.tripPlan.findFirst({
        where: { tripId, ownerId: membership.userId },
        select: {
          id: true,
          votersMayJoin: true,
          votes: { where: { OR: [{ userId: null }, { userId: { not: membership.userId } }] }, orderBy: { createdAt: "asc" }, select: { name: true } },
        },
      }),
      Promise.all([prisma.flight.findFirst({ where: { tripId }, select: { id: true } }), prisma.stay.findFirst({ where: { tripId }, select: { id: true } })]).then((some) => some.some(Boolean)),
      loadPolls(tripId, { id: membership.userId, admin: isAdmin }),
    ]);

  // The next few things on the calendar, whatever kind they are.
  const nextUp = [
    ...plans.map((plan) => ({
      id: plan.id,
      title: plan.title,
      kind: plan.kind,
      tone: PLAN_COLORS[plan.kind as keyof typeof PLAN_COLORS] ?? "tone-slate",
      at: plan.startAt,
      allDay: plan.allDay,
      where: plan.placeName,
    })),
    ...activities.map((activity) => {
      return {
        ...activityLook(activity.tags),
        id: activity.id,
        title: activity.title,
        at: activity.startAt!,
        allDay: activity.allDay,
        where: activity.placeName ?? activity.destination.name,
      };
    }),
    ...flights.map((flight) => ({
      id: flight.id,
      title: `${flight.airline} ${flight.flightNumber}`,
      kind: "FLIGHT",
      tone: PLAN_COLORS.FLIGHT,
      at: flight.departAt,
      allDay: false,
      where: `${flight.fromAirport} → ${flight.toAirport}`,
    })),
    ...transports.map((transport) => ({
      id: transport.id,
      title: transportName(transport, tTransport),
      kind: `TRANSPORT_${transport.mode}`,
      tone: "tone-cyan",
      at: transport.departAt,
      allDay: false,
      where: [transport.fromName, transport.toName].filter(Boolean).join(" → "),
    })),
  ]
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, 4);

  const weekdays = weekdayNames(locale);
  const weekday = (date: Date) => weekdays[dayOfWeek(date, locale)];
  const dayLabel = (date: Date) => {
    const diff = Math.round((new Date(`${dateKey(date)}T00:00:00Z`).getTime() - today.getTime()) / DAY_MS);
    if (diff === 0) return t("home.today");
    if (diff === 1) return t("home.tomorrow");
    return `${weekday(date)}, ${formatDateShort(date, locale)}`;
  };

  // One forecast per day: the first destination listed for that date.
  const forecast = [...new Map(weather.map((day) => [dateKey(day.date), day])).values()].slice(0, 7);
  // With stops but no forecast: too far ahead, already over, or simply not loaded yet.
  const weatherGap =
    destinations.length === 0
      ? "none"
      : destinations.every((destination) => destination.endDate < today)
        ? "past"
        : (destinations[0].startDate.getTime() - today.getTime()) / DAY_MS > FORECAST_DAYS_AHEAD
          ? "later"
          : "notLoaded";

  // Your own open to-dos, soonest first (loadTaskViews sorts them).
  const myOpenTasks = todoViews.tasks.filter((task) => task.canTick && !task.done);
  const items = bags.flatMap((bag) => bag.items);
  const packed = items.filter((item) => item.packed).length;

  const balances = balancesOf(expenses, settlers);
  const myNet = balances.find((row) => row.userId === membership.userId)?.net ?? 0;

  const dateHint = t("overview.dateHint", {
    start: formatDateLong(trip.startDate, locale),
    end: formatDateLong(trip.endDate, locale),
  });
  const base = `/trips/${tripId}`;
  const voted = votedPlan && votedPlan.votes.length > 0 ? votedPlan : null;
  // Whether the people who voted may join is asked at the top. Once that's settled, the votes stay at the end of the page.
  const askVoters = isAdmin && voted?.votersMayJoin === null;
  const votesCard = voted ? (
    <HomeCard
      icon={<VoteFill />}
      tone="tone-cyan"
      title={tVotes("invite.title", { count: voted.votes.length })}
      href={`/trips/plan/${voted.id}#votes`}
      linkLabel={tVotes("results.final")}
      className="lg:col-span-6"
    >
      <p className="text-sm text-pretty text-muted-foreground">
        {askVoters ? tVotes("invite.body") : <bdi>{new Intl.ListFormat(locale, { type: "conjunction" }).format(voted.votes.map((vote) => vote.name))}</bdi>}
      </p>
      {askVoters ? <LetVotersJoin planId={voted.id} allowed={null} /> : null}
    </HomeCard>
  ) : null;

  const waiting = unansweredPolls(polls, membership.userId);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-6">
      {timing.state === "now" ? (
        <QuickActions
          tripId={tripId}
          currency={trip.baseCurrency}
          members={members.map(({ userId, user }) => ({ id: userId, name: user.name.trim().split(/\s+/)[0] || user.name, imageKey: user.imageKey, settlerId: settlerOf(settlers, userId) }))}
          payerId={membership.userId}
          action={createExpense.bind(null, tripId, "ACTUAL")}
          scanReceipt={scanReceipt.bind(null, tripId)}
          canRead={documentReaderConfigured()}
          storbert={plannerConfigured()}
        />
      ) : null}
      <FlightDayCard tripId={tripId} userId={membership.userId} members={members.map((member) => ({ id: member.userId, name: member.user.name }))} />
      {timing.state === "now" ? (
        <TodayCard tripId={tripId} userId={membership.userId} day={timing.day} totalDays={timing.totalDays} />
      ) : null}
      {askVoters ? votesCard : null}
      {documentReaderConfigured() ? (
        <BookingStartCard
          show={!hasBookings}
          tripId={tripId}
          currency={trip.baseCurrency}
          people={members.map(({ userId, user }) => ({ id: userId, label: <MemberTag userId={userId} name={user.name} imageKey={user.imageKey} /> }))}
          destinations={destinations.map(({ id, name }) => ({ id, name }))}
          flightLookup={Boolean(process.env.AERODATABOX_API_KEY)}
        />
      ) : null}
      {/* Only while an answer is missing: a vote everyone waits on shouldn't be easy to miss. */}
      {waiting.length > 0 ? (
        <HomeCard icon={<VoteFill />} tone="tone-green" title={tPolls("home.title", { count: waiting.length })} href={`${base}/votes`} linkLabel={tPolls("home.seeAll")} className="lg:col-span-6">
          <ul className="grid gap-2 sm:grid-cols-2">
            {waiting.slice(0, 4).map((poll) => (
              <li key={poll.id} className="flex min-w-0 items-center justify-between gap-3 rounded-2xl bg-surface p-3 ps-4">
                <span className="grid min-w-0">
                  <bdi className="font-medium [overflow-wrap:anywhere]">{poll.question}</bdi>
                  <span className="text-sm text-muted-foreground">{tPolls("card.answered", { count: poll.answered, total: poll.total })}</span>
                </span>
                <Button nativeButton={false} size="sm" render={<Link href={`${base}/votes?poll=${poll.id}`} />}>
                  {tPolls("home.vote")}
                </Button>
              </li>
            ))}
          </ul>
        </HomeCard>
      ) : null}
      <HomeCard
        icon={<UpcomingFill />}
        tone="tone-sky"
        title={t("home.nextUp")}
        href={`${base}/schedule`}
        linkLabel={t("home.seeSchedule")}
        className="lg:col-span-4"
      >
        {nextUp.length === 0 ? (
          <div className="flex flex-1 flex-col items-start gap-3 rounded-2xl bg-surface p-4">
            <p className="text-sm text-muted-foreground">{t(timing.state === "now" ? "home.nextUpToday" : "home.nextUpEmpty")}</p>
            <Button nativeButton={false} size="sm" render={<Link href={`${base}/schedule`} />}>
              <Plus />
              {t("home.addPlans")}
            </Button>
          </div>
        ) : (
          <ol className="grid grid-cols-[minmax(0,1fr)] gap-2">
            {nextUp.map((item, index) => (
              <li
                key={item.id}
                style={{ "--i": index } as React.CSSProperties}
                className="stagger flex min-w-0 animate-fade-up items-center gap-3 rounded-2xl bg-surface p-3"
              >
                <IconTile tone={item.tone}>
                  <KindIcon kind={item.kind} />
                </IconTile>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium"><bdi>{item.title}</bdi></p>
                  {item.where ? <p className="truncate text-sm text-muted-foreground"><bdi>{item.where}</bdi></p> : null}
                </div>
                <div className="shrink-0 text-end">
                  <p className={cn("text-sm font-medium", index === 0 && "text-primary")}>{dayLabel(item.at)}</p>
                  {item.allDay ? null : <p className="text-sm text-muted-foreground tabular-nums">{formatTime(item.at)}</p>}
                </div>
              </li>
            ))}
          </ol>
        )}
      </HomeCard>

      <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-1">
        <HomeCard icon={<LuggageFill />} tone="tone-violet" title={t("home.packing")} href={`${base}/packing`} linkLabel={items.length ? t("home.startPacking") : undefined}>
          {items.length === 0 ? (
            <div className="grid place-items-start gap-3">
              <p className="text-sm text-muted-foreground">{t("home.packingEmpty")}</p>
              <Button nativeButton={false} size="sm" variant="outline" render={<Link href={`${base}/packing`} />}>
                {t("home.startPacking")}
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <ProgressRing value={packed / items.length} size={64} stroke={7}>
                <span className="text-sm font-semibold tabular-nums">{Math.round((packed / items.length) * 100)}%</span>
              </ProgressRing>
              <p className="text-sm text-muted-foreground">{t("home.packed", { done: packed, total: items.length })}</p>
            </div>
          )}
        </HomeCard>

        <HomeCard
          icon={<ChecklistFill />}
          tone="tone-fuchsia"
          title={tTodos("home.title")}
          href={`${base}/todos`}
          linkLabel={todoViews.tasks.length ? tTodos("home.seeAll") : undefined}
        >
          {todoViews.tasks.length === 0 ? (
            <div className="grid place-items-start gap-3">
              <p className="text-sm text-muted-foreground">{tTodos("home.empty")}</p>
              <Button nativeButton={false} size="sm" variant="outline" render={<Link href={`${base}/todos`} />}>
                {tTodos("home.add")}
              </Button>
            </div>
          ) : myOpenTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">{tTodos("home.allDone")}</p>
          ) : (
            <ul className="grid gap-2">
              {myOpenTasks.slice(0, 3).map((task) => (
                <li key={task.id} className="flex min-w-0 items-start gap-2.5 rounded-2xl bg-surface px-3 py-2">
                  <BellRing
                    className={cn(
                      "mt-0.5 size-4 shrink-0",
                      task.status === "overdue" ? "text-destructive" : task.status === "today" ? "text-primary" : "text-muted-foreground",
                    )}
                    aria-hidden
                  />
                  <span className="grid min-w-0 flex-1">
                    <span className="text-sm font-medium break-words">
                      <bdi>{task.title}</bdi>
                    </span>
                    <span
                      className={cn(
                        "text-xs",
                        task.status === "overdue" ? "text-destructive" : task.status === "today" ? "font-semibold text-primary" : "text-muted-foreground",
                      )}
                    >
                      {task.dueLabel == null
                        ? tTodos("status.none")
                        : task.status === "overdue"
                          ? tTodos("status.overdue", { date: task.dueLabel })
                          : task.status === "today"
                            ? tTodos("status.today")
                            : tTodos("status.upcoming", { date: task.dueLabel })}
                    </span>
                  </span>
                </li>
              ))}
              {myOpenTasks.length > 3 ? (
                <li className="px-1 text-xs text-muted-foreground">{tTodos("home.more", { count: myOpenTasks.length - 3 })}</li>
              ) : null}
            </ul>
          )}
        </HomeCard>

        <HomeCard icon={<WalletFill />} tone="tone-emerald" title={t("home.balance")} href={`${base}/money`} linkLabel={t("home.seeMoney")}>
          <div className="grid gap-0.5">
            <p className="text-sm text-muted-foreground">
              {myNet > 0.004 ? t("home.owed") : myNet < -0.004 ? t("home.owe") : t("home.settled")}
            </p>
            <p
              className={cn(
                "font-heading text-2xl font-semibold tabular-nums",
                myNet > 0.004 ? "text-success" : myNet < -0.004 ? "text-destructive" : "text-foreground",
              )}
            >
              <bdi dir="ltr">
                {myNet > 0.004 ? "+" : myNet < -0.004 ? "−" : ""}
                <Money amount={Math.abs(myNet)} currency={trip.baseCurrency} />
              </bdi>
            </p>
          </div>
        </HomeCard>
      </div>

      <MissingCard tripId={tripId} trip={trip} userId={membership.userId} />

      <HomeCard
        icon={<PartlyCloudyFill />}
        tone="tone-cyan"
        title={t("home.weather")}
        href={`${base}/weather`}
        linkLabel={forecast.length ? t("home.seeWeather") : undefined}
        className="lg:col-span-6"
      >
        {forecast.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {weatherGap === "none"
              ? t.rich("overview.noDestinations", {
                  link: (chunks) => (
                    <Link href={`${base}/map`} className="font-medium text-primary underline-offset-4 hover:underline">
                      {chunks}
                    </Link>
                  ),
                })
              : weatherGap === "notLoaded"
                ? t.rich("homeWeather.notLoaded", {
                    link: (chunks) => (
                      <Link href={`${base}/weather`} className="font-medium text-primary underline-offset-4 hover:underline">
                        {chunks}
                      </Link>
                    ),
                  })
                : t(`homeWeather.${weatherGap}`)}
          </p>
        ) : (
          <ol className="scrollbar-none relative -mx-5 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 [mask-image:linear-gradient(to_right,transparent,black_1.25rem,black_calc(100%-1.25rem),transparent)] sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0 sm:[mask-image:none]">
            {forecast.map((day) => {
              const look = weatherLook(day.condition);
              return (
                // Each day opens in full, as on the weather page; its scene moves while hovered or focused.
                <li key={dateKey(day.date)} className="flex min-w-[5.5rem] shrink-0 snap-start">
                  <WeatherDayDialog
                    destinationId={day.destination.id}
                    place={day.destination.name}
                    dateKey={formatDate(day.date)}
                    fahrenheit={fahrenheit}
                    dateLabel={formatDateLong(day.date, locale)}
                    summary={{
                      tempMax: day.tempMax,
                      tempMin: day.tempMin,
                      precipitation: day.precipitation,
                      windSpeed: day.windSpeed,
                      condition: day.condition,
                    }}
                    className={cn("grid justify-items-center gap-1 rounded-2xl px-2 py-3 text-center", look.panel)}
                  >
                    <span className="text-xs font-medium">{weekday(day.date)}</span>
                    <WeatherArt condition={day.condition} animate="hover" className="size-9" />
                    <span className="sr-only">{tLabels(`weather.${day.condition}` as "weather.Clear")}</span>
                    <span dir="ltr" className="text-sm font-semibold tabular-nums">{formatDegrees(day.tempMax, fahrenheit)}</span>
                    <span dir="ltr" className="text-xs tabular-nums opacity-70">{formatDegrees(day.tempMin, fahrenheit)}</span>
                  </WeatherDayDialog>
                </li>
              );
            })}
          </ol>
        )}
      </HomeCard>

      <TravelersCard tripId={tripId} trip={trip} viewerId={membership.userId} members={members} invites={invites} isAdmin={isAdmin} className="lg:col-span-3" />

      <HomeCard icon={<PinFill />} tone="tone-teal" title={t("home.route")} className="lg:col-span-3">
        {destinations.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t.rich("overview.noDestinations", {
              link: (chunks) => (
                <Link href={`${base}/map`} className="font-medium text-primary underline-offset-4 hover:underline">
                  {chunks}
                </Link>
              ),
            })}
          </p>
        ) : (
          <ol className="relative grid gap-2 text-sm before:absolute before:inset-y-4 before:start-[1.0625rem] before:w-0.5 before:rounded-full before:bg-border">
            {destinations.map((destination, index) => (
              <li key={destination.id} className="relative flex items-start gap-3">
                <span className="relative z-10 mt-2.5 grid size-[2.125rem] shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground ring-4 ring-card">
                  {index + 1}
                </span>
                <ul className="min-w-0 flex-1">
                  <DestinationRow
                    tripId={tripId}
                    // The trip's dates above already carry the years.
                    dates={formatDayRange(destination.startDate, destination.endDate, locale)}
                    dateHint={dateHint}
                    remove={deleteDestination.bind(null, tripId, destination.id)}
                    destination={{
                      id: destination.id,
                      name: destination.name,
                      address: destination.address,
                      placeId: destination.placeId,
                      lat: destination.lat,
                      lng: destination.lng,
                      startDate: formatDate(destination.startDate),
                      endDate: formatDate(destination.endDate),
                      notes: destination.notes,
                    }}
                  />
                </ul>
              </li>
            ))}
          </ol>
        )}
      </HomeCard>
      {askVoters ? null : votesCard}
    </div>
  );
}
