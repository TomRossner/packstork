import { ChevronDown } from "lucide-react";
import { BalanceSummary } from "@/components/balance-summary";
import { CopyTripDialog } from "@/components/copy-trip-dialog";
import { FlightDayCard } from "@/components/flight-day-card";
import { HomeCard } from "@/components/home-card";
import { CalendarFill, PaymentsFill, PieFill, PinFill, RouteFill, VoteFill } from "@/components/icons/filled";
import { IconTile } from "@/components/icon-tile";
import { KindIcon } from "@/components/kind-icon";
import { Money } from "@/components/money-view";
import { QuickActions } from "@/components/quick-actions";
import { TravelersCard } from "@/components/travelers-card";
import { getT } from "@/i18n/server";
import { createExpense, scanReceipt } from "@/lib/actions/expenses";
import { PLAN_COLORS } from "@/lib/constants";
import { formatDateLong, formatDayRange } from "@/lib/dates";
import { documentReaderConfigured } from "@/lib/document-reader";
import { guestPayers } from "@/lib/guest-records";
import { coverGuests, withGuestsOf } from "@/lib/guests";
import { netBalances, simplifyDebts, spendingTotals } from "@/lib/money";
import { prisma } from "@/lib/prisma";
import { activityLook } from "@/lib/tag-meta";
import { transportName } from "@/lib/transport";
import { acceptedMembers, type requireTrip } from "@/lib/trip-access";
import { countDifferent, recapDays } from "@/lib/trip-recap";

const DAY_MS = 24 * 60 * 60 * 1000;
/** A longer trip folds its other days away. */
const DAYS_SHOWN = 4;

/** Trip home once the trip is over: settle up, the trip in numbers, what everyone did, and going again. */
export async function EndedTrip({
  trip,
  userId,
  isAdmin,
}: {
  trip: Awaited<ReturnType<typeof requireTrip>>["trip"];
  userId: string;
  isAdmin: boolean;
}) {
  const tripId = trip.id;
  // Something they were on, or that was for everyone.
  const mine = { OR: [{ travelers: { none: {} } }, { travelers: { some: { userId } } }] };
  const [t, tMoney, tTransport, tVotes, members, payers, destinations, expenses, plans, activities, flights, transports, votedPlan] = await Promise.all([
    getT("trips"),
    getT("money"),
    getT("transport"),
    getT("votes"),
    acceptedMembers(tripId),
    guestPayers(prisma, tripId),
    prisma.destination.findMany({ where: { tripId }, orderBy: [{ startDate: "asc" }, { endDate: "asc" }, { sortOrder: "asc" }] }),
    prisma.expense.findMany({ where: { tripId, OR: [{ phase: "ACTUAL" }, { phase: "PLANNED", paid: true }] }, include: { shares: true } }),
    prisma.scheduleItem.findMany({ where: { tripId }, select: { id: true, title: true, kind: true, startAt: true, allDay: true } }),
    prisma.activity.findMany({
      where: { destination: { tripId }, startAt: { not: null } },
      select: { id: true, title: true, tags: true, startAt: true, allDay: true },
    }),
    // Ideas that were never booked didn't happen.
    prisma.flight.findMany({
      where: { tripId, status: "BOOKED", ...mine },
      select: { id: true, fromAirport: true, toAirport: true, departAt: true },
    }),
    prisma.transport.findMany({
      where: { tripId, status: "BOOKED", ...mine },
      select: { id: true, mode: true, operator: true, number: true, fromName: true, toName: true, departAt: true },
    }),
    prisma.tripPlan.findFirst({
      where: { tripId, ownerId: userId },
      select: { id: true, votes: { where: { OR: [{ userId: null }, { userId: { not: userId } }] }, orderBy: { createdAt: "asc" }, select: { name: true } } },
    }),
  ]);
  const locale = t.locale;
  const base = `/trips/${tripId}`;

  const everyone = members.map(({ userId: id, user }) => ({ id, name: user.name.trim().split(/\s+/)[0] || user.name, imageKey: user.imageKey }));
  // Guests someone pays for settle up through that person.
  const people = everyone.filter((person) => !payers.has(person.id));
  const covered = everyone.flatMap(({ id, name }) => (payers.has(id) ? [{ name, payerId: payers.get(id)! }] : []));
  const balances = coverGuests(
    netBalances(
      expenses.map((expense) => ({
        paidById: expense.paidById,
        amountInBase: Number(expense.amountInBase),
        fxRate: Number(expense.fxRate),
        shares: expense.shares.map((share) => ({ userId: share.userId, amount: Number(share.amount) })),
      })),
    ),
    payers,
  );
  const unsettled = simplifyDebts(balances).length > 0;
  const group = everyone.length > 1;
  const spent = spendingTotals(expenses, withGuestsOf(userId, payers));
  const payments =
    unsettled
      ? Object.fromEntries(
          (
            await prisma.user.findMany({
              where: { id: { in: people.map((person) => person.id) } },
              select: { id: true, paypalMe: true, bit: true, paybox: true, hiddenPaymentOptions: true },
            })
          ).map(({ id, ...handles }) => [id, handles]),
        )
      : {};

  const days = recapDays(
    [
      ...flights.map((flight) => ({
        id: flight.id, title: `${flight.fromAirport} → ${flight.toAirport}`, kind: "FLIGHT", tone: PLAN_COLORS.FLIGHT, at: flight.departAt, allDay: false, travel: true, what: "flight",
      })),
      ...transports.map((transport) => ({
        id: transport.id,
        title: [transport.fromName, transport.toName].filter(Boolean).join(" → ") || transportName(transport, tTransport),
        kind: `TRANSPORT_${transport.mode}`, tone: "tone-cyan", at: transport.departAt, allDay: false, travel: true, what: "ride",
      })),
      ...activities.map((activity) => ({
        ...activityLook(activity.tags), id: activity.id, title: activity.title, at: activity.startAt!, allDay: activity.allDay, travel: false, what: "activity",
      })),
      ...plans.map((plan) => ({
        id: plan.id,
        title: plan.title,
        kind: plan.kind,
        tone: PLAN_COLORS[plan.kind as keyof typeof PLAN_COLORS] ?? "tone-slate",
        at: plan.startAt,
        allDay: plan.allDay,
        travel: false,
        what: ["DINNER", "MEETUP", "OTHER"].includes(plan.kind) ? "activity" : "ride",
      })),
    ],
    trip.startDate,
    trip.endDate,
  );
  const done = days.flatMap((day) => day.things);
  const stats = [
    { id: "days", count: Math.round((trip.endDate.getTime() - trip.startDate.getTime()) / DAY_MS) + 1 },
    { id: "places", count: countDifferent(destinations.map((place) => place.name)) },
    { id: "flights", count: done.filter((thing) => thing.what === "flight").length },
    { id: "activities", count: countDifferent(done.filter((thing) => thing.what === "activity").map((thing) => thing.title)) },
  ] as const;

  const dayRow = (day: (typeof days)[number]) => (
    <li key={day.date.getTime()} className="grid gap-2 rounded-2xl bg-surface p-3.5">
      <p className="text-sm font-semibold">{formatDateLong(day.date, locale)}</p>
      <ul className="flex flex-wrap gap-x-4 gap-y-2">
        {day.things.map((thing) => (
          <li key={thing.id} className="flex min-w-0 max-w-full items-center gap-2 text-sm">
            <span className={`${thing.tone} grid size-6 shrink-0 place-items-center rounded-full [&_svg]:text-[var(--tone-icon)]`}>
              <KindIcon kind={thing.kind} className="size-3.5" />
            </span>
            <span className="min-w-0 [overflow-wrap:anywhere]"><bdi>{thing.title}</bdi></span>
          </li>
        ))}
      </ul>
    </li>
  );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-6">
      {/* The flight home can land after the trip's last day. */}
      <FlightDayCard tripId={tripId} userId={userId} members={members.map((member) => ({ id: member.userId, name: member.user.name }))} />

      {group || unsettled ? (
        <HomeCard
          icon={<PaymentsFill />}
          tone="tone-orange"
          title={tMoney("settle.title")}
          href={`${base}/money`}
          linkLabel={t("home.seeMoney")}
          className="lg:col-span-6"
        >
          <BalanceSummary tripId={tripId} currency={trip.baseCurrency} people={people} covered={covered} balances={balances} viewerId={userId} payments={payments} />
        </HomeCard>
      ) : null}
      {/* A last receipt often turns up at home, so adding it stays close until everyone is even. */}
      {unsettled || (group && balances.length === 0) ? (
        <QuickActions
          tripId={tripId}
          moneyOnly
          currency={trip.baseCurrency}
          members={everyone}
          action={createExpense.bind(null, tripId, "ACTUAL")}
          scanReceipt={scanReceipt.bind(null, tripId)}
          canRead={documentReaderConfigured()}
        />
      ) : null}

      <HomeCard icon={<PieFill />} tone="tone-violet" title={t("ended.summary")} className="lg:col-span-6">
        <dl className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {stats
            .filter((stat) => stat.count > 0)
            .map((stat) => (
              <Stat key={stat.id} label={t(`ended.stats.${stat.id}`, { count: stat.count })}>
                {new Intl.NumberFormat(locale).format(stat.count)}
              </Stat>
            ))}
          {spent.group > 0 ? (
            <Stat label={group ? tMoney("stats.groupSpending") : t("ended.spent")}>
              <Money amount={spent.group} currency={trip.baseCurrency} />
            </Stat>
          ) : null}
          {spent.group > 0 && group ? (
            <Stat label={tMoney("stats.yourShare")}>
              <Money amount={spent.yours} currency={trip.baseCurrency} />
            </Stat>
          ) : null}
        </dl>
      </HomeCard>

      <HomeCard
        icon={<RouteFill />}
        tone="tone-teal"
        title={t("ended.did")}
        href={`${base}/schedule`}
        linkLabel={days.length ? t("home.seeSchedule") : undefined}
        className="lg:col-span-6"
      >
        {destinations.length > 0 ? (
          <ol className="flex flex-wrap gap-2">
            {destinations.map((place) => (
              <li key={place.id} className="tone-teal inline-flex min-w-0 max-w-full items-center gap-2 rounded-full py-1.5 ps-2.5 pe-3.5 text-sm">
                <PinFill className="size-4 shrink-0 text-[var(--tone-icon)]" aria-hidden />
                <span className="min-w-0 [overflow-wrap:anywhere]">
                  <bdi className="font-medium">{place.name}</bdi> <span className="opacity-75">{formatDayRange(place.startDate, place.endDate, locale)}</span>
                </span>
              </li>
            ))}
          </ol>
        ) : null}
        {days.length === 0 ? <p className="text-sm text-muted-foreground">{t("ended.didNothing")}</p> : <ol className="grid gap-2">{days.slice(0, DAYS_SHOWN).map(dayRow)}</ol>}
        {days.length > DAYS_SHOWN ? (
          <details className="group/days -mt-2">
            <summary className="flex cursor-pointer list-none items-center justify-center gap-1.5 rounded-2xl py-2.5 text-sm font-medium text-primary outline-none group-open/days:hidden hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
              {t("ended.allDays", { count: days.length })}
              <ChevronDown className="size-4" aria-hidden />
            </summary>
            <ol className="grid gap-2">{days.slice(DAYS_SHOWN).map(dayRow)}</ol>
          </details>
        ) : null}
      </HomeCard>

      <section className="flex flex-col gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] sm:flex-row sm:items-center lg:col-span-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <IconTile tone="tone-emerald" size="sm">
            <CalendarFill />
          </IconTile>
          <div className="min-w-0">
            <h2 className="font-heading text-base font-semibold tracking-tight">{t("ended.again")}</h2>
            <p className="text-sm text-pretty text-muted-foreground">{t("ended.againBody")}</p>
          </div>
        </div>
        <CopyTripDialog trip={trip} label={t("ended.copy")} />
      </section>

      <TravelersCard tripId={tripId} trip={trip} viewerId={userId} members={members} isAdmin={isAdmin} className="lg:col-span-6" />
      {votedPlan && votedPlan.votes.length > 0 ? (
        <HomeCard
          icon={<VoteFill />}
          tone="tone-cyan"
          title={tVotes("invite.title", { count: votedPlan.votes.length })}
          href={`/trips/plan/${votedPlan.id}#votes`}
          linkLabel={tVotes("results.final")}
          className="lg:col-span-6"
        >
          <p className="text-sm text-pretty text-muted-foreground">
            <bdi>{new Intl.ListFormat(locale, { type: "conjunction" }).format(votedPlan.votes.map((vote) => vote.name))}</bdi>
          </p>
        </HomeCard>
      ) : null}
    </div>
  );
}

/** The number leads; the label under it is what a screen reader hears first. */
function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col-reverse justify-end gap-0.5 rounded-2xl bg-surface px-4 py-3 sm:min-w-28 sm:flex-1">
      <dt className="text-xs text-muted-foreground [overflow-wrap:anywhere]">{label}</dt>
      <dd className="font-heading text-xl font-semibold tabular-nums [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}
