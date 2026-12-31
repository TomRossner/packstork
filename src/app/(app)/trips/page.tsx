import Link from "next/link";
import { Plus } from "lucide-react";
import { AcrossTrips } from "@/components/across-trips";
import { StorbertIcon } from "@/components/storbert";
import { StorbertSays } from "@/components/storbert-says";
import { PageHeader, SectionHeading } from "@/components/page-header";
import { PendingInvites } from "@/components/pending-invites";
import { SavedPlans } from "@/components/saved-plans";
import { ScanQrButton } from "@/components/scan-qr-button";
import { NextTripCard } from "@/components/next-trip-card";
import { TripCard, TripRow } from "@/components/trip-card";
import { WelcomeCard } from "@/components/welcome-card";
import { Button } from "@/components/ui/button";
import { getT } from "@/i18n/server";
import { countryList } from "@/lib/account-details";
import { formatDateRange } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { seasonToday, tripSeason } from "@/lib/season";
import { timingLabel } from "@/lib/timing-label";
import { requireUser } from "@/lib/trip-access";
import { tripTiming } from "@/lib/trip-timing";
import { navTitle } from "@/lib/page-title";
import { cn } from "@/lib/utils";

export const generateMetadata = () => navTitle("trips");

export default async function TripsPage() {
  const user = await requireUser();
  const t = await getT("trips");
  const tStorbert = await getT("storbert");
  const locale = t.locale;
  const memberships = await prisma.tripMember.findMany({
    where: { userId: user.id, status: "ACCEPTED" },
    include: {
      trip: {
        include: {
          destinations: { select: { lat: true } },
          members: {
            where: { status: "ACCEPTED" },
            select: { user: { select: { id: true, name: true, imageKey: true } } },
            take: 4,
          },
          _count: { select: { members: { where: { status: "ACCEPTED" } } } },
        },
      },
    },
    orderBy: { trip: { startDate: "asc" } },
  });

  const trips = memberships.map(({ role, trip }) => ({ role, trip, timing: tripTiming(trip.startDate, trip.endDate) }));
  // The trip that's on, or else the first one coming up, gets the big card.
  const next = trips.find((item) => item.timing.state === "now") ?? trips.find((item) => item.timing.state === "upcoming");
  const groups = (["now", "upcoming"] as const).map((key) => ({ key, items: trips.filter((item) => item.timing.state === key && item !== next) }));
  // Most recent first.
  const past = trips.filter((item) => item.timing.state === "past").reverse();
  const firstName = user.name?.trim().split(/\s+/)[0];
  let index = 0;

  return (
    <div className="grid gap-8">
      <PageHeader
        title={firstName ? t("list.greeting", { name: firstName }) : t("list.greetingAnon")}
        description={t("list.intro")}
        actions={
          <>
            <ScanQrButton className="flex-1" />
            <Button nativeButton={false} variant="cta" className="flex-1 sm:flex-none" render={<Link href="/trips/new" />}>
              <Plus />
              {t("list.newTrip")}
            </Button>
          </>
        }
      />
      <PendingInvites userId={user.id} />
      {memberships.length === 0 ? (
        <>
          <AcrossTrips userId={user.id} />
          <SavedPlans userId={user.id} />
          <WelcomeCard name={user.name} season={seasonToday()} />
        </>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-8 lg:grid-cols-3">
          {next ? <NextTripCard trip={next.trip} timing={next.timing} userId={user.id} className="lg:col-span-2 lg:self-start" /> : null}
          {/* Beside the next trip on wide screens. On phones the money comes right after it, and Storbert last. */}
          <div className={cn("contents lg:gap-4", next ? "lg:flex lg:flex-col" : "lg:col-span-3 lg:grid lg:grid-flow-col lg:auto-cols-fr lg:items-start")}>
            <AcrossTrips userId={user.id} />
            <section aria-labelledby="storbert-next" className="grid content-start gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] max-lg:order-last">
              <h2 id="storbert-next" className="font-heading text-lg font-semibold tracking-tight">
                {tStorbert("next.title")}
              </h2>
              <StorbertSays lines={[tStorbert("next.body"), tStorbert("planner.places"), tStorbert("planner.children"), tStorbert("planner.booking")]} className="max-w-xl" />
              <Button nativeButton={false} variant="outline" className="w-full sm:w-auto sm:justify-self-start" render={<Link href="/trips/plan" />}>
                <StorbertIcon className="size-6" />
                {tStorbert("plan")}
              </Button>
            </section>
          </div>
          {groups.map((group) =>
            group.items.length === 0 ? null : (
              <section key={group.key} className="grid gap-4 lg:col-span-3">
                <SectionHeading title={t(`list.${group.key}`)} />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {group.items.map(({ trip, timing }) => (
                    <TripCard
                      key={trip.id}
                      id={trip.id}
                      index={index++}
                      name={trip.name}
                      season={tripSeason(trip)}
                      dates={formatDateRange(trip.startDate, trip.endDate, locale)}
                      timing={timingLabel(t, timing)}
                      live={timing.state === "now"}
                      flags={trip.countries}
                      flagsLabel={countryList(trip.countries, locale)}
                      note={trip.coverNote}
                      travelers={trip.members.map((member) => member.user)}
                      travelerCount={t("list.travelersShort", { count: trip._count.members })}
                    />
                  ))}
                </div>
              </section>
            ),
          )}
          {past.length > 0 ? (
            <section className="grid gap-4 lg:col-span-3">
              <SectionHeading title={t("list.past")} />
              <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {past.map(({ role, trip }) => (
                  <TripRow
                    key={trip.id}
                    id={trip.id}
                    role={role === "ADMIN" ? t("roles.admin") : t("roles.traveler")}
                    name={trip.name}
                    season={tripSeason(trip)}
                    dates={formatDateRange(trip.startDate, trip.endDate, locale)}
                    flags={trip.countries}
                    flagsLabel={countryList(trip.countries, locale)}
                    morph
                    className="stagger animate-fade-up bg-card shadow-soft"
                    style={{ "--i": index++ } as React.CSSProperties}
                  />
                ))}
              </div>
            </section>
          ) : null}
          <div className="empty:hidden lg:col-span-3">
            <SavedPlans userId={user.id} />
          </div>
        </div>
      )}
    </div>
  );
}
