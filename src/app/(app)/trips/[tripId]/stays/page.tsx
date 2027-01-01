import { BedDouble, CalendarX2, CircleCheck, Copy } from "lucide-react";
import { bookingIdeaOf } from "@/lib/booking";
import { SectionStorbert } from "@/components/section-storbert";
import { AskStorbertButton } from "@/components/storbert-panel";
import { plannerConfigured } from "@/lib/planner-agent";
import { EmptyState } from "@/components/empty-state";
import { MemberTag } from "@/components/member-tag";
import { PageHeader, SectionHeading } from "@/components/page-header";
import { StayCard, StayFormToggle, type StayStatus } from "@/components/stay-form";
import { deleteStay } from "@/lib/actions/schedule";
import { getT } from "@/i18n/server";
import { isolateName } from "@/lib/bidi";
import { dateKey, formatDayRange } from "@/lib/dates";
import { documentReaderConfigured } from "@/lib/document-reader";
import { missingBeds, nightsBetween, stayOverlaps } from "@/lib/overlaps";
import { stayMoment } from "@/lib/day-order";
import { prisma } from "@/lib/prisma";
import { acceptedMembers, requireTrip } from "@/lib/trip-access";
import { loadComments } from "@/lib/trip-comments";
import { formatMoney } from "@/lib/utils";
import { idsOf } from "@/lib/who-goes";
import { navTitle } from "@/lib/page-title";

export const generateMetadata = () => navTitle("stays");

/** Missing nights named one by one before the rest are counted. */
const GAP_DATES_SHOWN = 3;

export default async function StaysPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const { trip, membership } = await requireTrip(tripId);
  const t = await getT("schedule");
  const tCommon = await getT("common");
  const locale = t.locale;
  const [members, destinations, savedStays, comments, flights, transports] = await Promise.all([
    acceptedMembers(tripId),
    prisma.destination.findMany({ where: { tripId }, orderBy: [{ startDate: "asc" }, { endDate: "asc" }, { sortOrder: "asc" }] }),
    prisma.stay.findMany({
      where: { tripId },
      include: { expense: { select: { amount: true, currency: true } }, travelers: { select: { userId: true } } },
      orderBy: { checkIn: "asc" },
    }),
    loadComments(tripId, { id: membership.userId, admin: membership.role === "ADMIN" }),
    prisma.flight.findMany({ where: { tripId }, select: { departAt: true, arriveAt: true, travelers: { select: { userId: true } } } }),
    prisma.transport.findMany({ where: { tripId, mode: { not: "CAR" } }, select: { departAt: true, arriveAt: true, travelers: { select: { userId: true } } } }),
  ]);
  const stays = savedStays.map((stay) => ({ ...stay, people: idsOf(stay.travelers) }));
  const rides = [...flights, ...transports].map((ride) => ({ ...ride, people: idsOf(ride.travelers) }));
  const destinationOptions = destinations.map(({ id, name }) => ({ id, name }));
  // Stay times are the place's local wall-clock time, so compare by calendar day rather than to the minute.
  const today = dateKey(new Date());
  const statusOf = (checkIn: Date, checkOut: Date): StayStatus =>
    dateKey(checkOut) < today ? "past" : dateKey(checkIn) <= today ? "current" : "upcoming";
  const nightsOf = (stay: (typeof stays)[number]) => nightsBetween(stay.checkIn, stay.checkOut);
  const nights = stays.reduce((sum, stay) => sum + nightsOf(stay).length, 0);

  // Nights of the trip without a stay, for everyone or for some, that aren't spent on the way.
  const tripNights = nightsBetween(trip.startDate, trip.endDate);
  const { nobody: gaps, some: someGaps } = missingBeds(tripNights, members.map((member) => member.userId), stays, rides);
  const list = new Intl.ListFormat(locale, { type: "conjunction" });
  const datesOf = (missing: string[]) => {
    const shown = missing.slice(0, GAP_DATES_SHOWN).map((night) => formatDayRange(new Date(night), new Date(night), locale));
    if (missing.length > GAP_DATES_SHOWN) shown.push(t("staysPage.more", { count: missing.length - GAP_DATES_SHOWN }));
    return list.format(shown);
  };
  const namesOf = (ids: string[]) => list.format(members.filter((member) => ids.includes(member.userId)).map((member) => isolateName(member.user.name)));

  // Two booked stays for the same nights: a double booking, or a group that splits up. Ideas are there to choose from.
  const doubles = stayOverlaps(stays.filter((stay) => stay.status === "BOOKED" && dateKey(stay.checkOut) >= today));

  const cardFor = (stay: (typeof stays)[number], index: number) => {
    const status = statusOf(stay.checkIn, stay.checkOut);
    const stayNights = nightsOf(stay).length;
    const night =
      status !== "current"
        ? undefined
        : dateKey(stay.checkOut) === today
          ? ("checkout" as const)
          : { current: nightsBetween(stay.checkIn, new Date(today)).length + 1, total: stayNights };
    return (
      <div key={stay.id} style={{ "--i": index } as React.CSSProperties} className="contents">
        <StayCard
          tripId={tripId}
          destinations={destinationOptions}
          thread={{ tripId, target: `stay-${stay.id}`, comments: comments.get(`stay-${stay.id}`) ?? [] }}
          remove={deleteStay.bind(null, tripId, stay.id)}
          details={{
            lat: stay.lat,
            lng: stay.lng,
            cost: stay.expense ? formatMoney(Number(stay.expense.amount), stay.expense.currency, locale) : null,
            status,
            night,
            outsideTrip:
              dateKey(stay.checkIn) < dateKey(trip.startDate) || dateKey(stay.checkOut) > dateKey(trip.endDate),
            idea: bookingIdeaOf(stay),
          }}
          stay={{
            id: stay.id,
            name: stay.name,
            address: stay.address ?? "",
            destinationId: stay.destinationId ?? "",
            confirmation: stay.confirmation ?? "",
            notes: stay.notes ?? "",
            links: stay.links,
            who: stay.people,
            checkIn: stayMoment(stay.checkIn, stay.checkInTimed),
            checkOut: stayMoment(stay.checkOut, stay.checkOutTimed),
          }}
        />
      </div>
    );
  };
  const ahead = stays.filter((stay) => statusOf(stay.checkIn, stay.checkOut) !== "past");
  const past = stays.filter((stay) => statusOf(stay.checkIn, stay.checkOut) === "past");

  return (
    <div className="grid gap-6">
      <PageHeader
        as="h2"
        title={t("staysPage.title")}
        description={t("staysPage.intro")}
        storbert={plannerConfigured() ? <SectionStorbert tripId={tripId} section="stays" /> : null}
        actions={
          <StayFormToggle
            tripId={tripId}
            destinations={destinationOptions}
            currency={trip.baseCurrency}
            people={members.map(({ userId, user }) => ({ id: userId, label: <MemberTag userId={userId} name={user.name} imageKey={user.imageKey} /> }))}
            flightLookup={Boolean(process.env.AERODATABOX_API_KEY)}
            canRead={documentReaderConfigured()}
          />
        }
      />

      {stays.length === 0 ? (
        <EmptyState storbert icon={BedDouble} title={t("stays.emptyTitle")} action={plannerConfigured() ? <AskStorbertButton section="stays" /> : undefined}>
          {t("stays.emptyBody")}
        </EmptyState>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 font-medium text-secondary-foreground">
              <BedDouble className="size-3.5" aria-hidden />
              {t("stays.count", { count: stays.length })} · {tCommon("nights", { count: nights })}
            </span>
            {tripNights.length > 0 && gaps.length === 0 && someGaps.length === 0 && doubles.length === 0 ? (
              <span className="tone-green inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium">
                <CircleCheck className="size-3.5 text-[var(--tone-icon)]" aria-hidden />
                {t("staysPage.covered")}
              </span>
            ) : null}
          </div>
          {/* The nights still without a bed: the thing worth knowing while planning where to sleep. */}
          {gaps.length > 0 ? (
            <p className="tone-amber flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium">
              <CalendarX2 className="mt-0.5 size-4 shrink-0 text-[var(--tone-icon)]" aria-hidden />
              {t("staysPage.gap", { count: gaps.length, dates: datesOf(gaps) })}
            </p>
          ) : null}
          {someGaps.length > 0 ? (
            <div className="tone-amber flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium">
              <CalendarX2 className="mt-0.5 size-4 shrink-0 text-[var(--tone-icon)]" aria-hidden />
              <div className="grid min-w-0 gap-0.5">
                {someGaps.map((gap) => (
                  <p key={gap.people.join()} className="[overflow-wrap:anywhere]">
                    {t("staysPage.gapFor", { names: namesOf(gap.people), count: gap.nights.length, dates: datesOf(gap.nights) })}
                  </p>
                ))}
              </div>
            </div>
          ) : null}
          {doubles.length > 0 ? (
            <div className="tone-amber flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm">
              <Copy className="mt-0.5 size-4 shrink-0 text-[var(--tone-icon)]" aria-hidden />
              <div className="grid min-w-0 gap-0.5">
                {doubles.map(({ a, b, nights: shared }) => (
                  <p key={`${a.id}-${b.id}`} className="font-medium [overflow-wrap:anywhere]">
                    {t.rich("staysPage.double", {
                      count: shared.length,
                      first: <bdi>{a.name}</bdi>,
                      second: <bdi>{b.name}</bdi>,
                      dates: formatDayRange(new Date(shared[0]), new Date(shared[shared.length - 1]), locale),
                    })}
                  </p>
                ))}
                <p>{t("staysPage.doubleHint")}</p>
              </div>
            </div>
          ) : null}

          {ahead.length > 0 ? (
            <div className="grid items-start gap-4 lg:grid-cols-2">{ahead.map(cardFor)}</div>
          ) : null}
          {past.length > 0 ? (
            <section className="grid gap-4">
              <SectionHeading title={t("staysPage.past")} />
              <div className="grid items-start gap-4 opacity-80 lg:grid-cols-2">{past.map(cardFor)}</div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
