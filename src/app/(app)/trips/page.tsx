import Link from "next/link";
import { Plus } from "lucide-react";
import { AcrossTrips } from "@/components/across-trips";
import { StorbertIcon } from "@/components/storbert";
import { StorbertSays } from "@/components/storbert-says";
import { PageHeader, SectionHeading } from "@/components/page-header";
import { PendingInvites } from "@/components/pending-invites";
import { SavedPlans } from "@/components/saved-plans";
import { ScanQrButton } from "@/components/scan-qr-button";
import { TripCard } from "@/components/trip-card";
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

  const trips = memberships.map(({ trip }) => ({ trip, timing: tripTiming(trip.startDate, trip.endDate) }));
  const groups = [
    { key: "now", items: trips.filter((item) => item.timing.state === "now") },
    { key: "upcoming", items: trips.filter((item) => item.timing.state === "upcoming") },
    // Most recent first.
    { key: "past", items: trips.filter((item) => item.timing.state === "past").reverse() },
  ] as const;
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
      <AcrossTrips userId={user.id} />
      {memberships.length === 0 ? <SavedPlans userId={user.id} /> : null}
      {memberships.length === 0 ? <WelcomeCard name={user.name} season={seasonToday()} /> : null}
      {memberships.length === 0 ? null : (
        groups.map((group) =>
          group.items.length === 0 ? null : (
            <section key={group.key} className="grid gap-4">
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
                    past={timing.state === "past"}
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
        )
      )}
      {memberships.length === 0 ? null : <SavedPlans userId={user.id} />}
      {memberships.length === 0 ? null : (
        <section aria-labelledby="storbert-next" className="grid gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] sm:flex sm:items-end sm:justify-between sm:p-6">
          <div className="grid min-w-0 flex-1 gap-3">
            <h2 id="storbert-next" className="font-heading text-lg font-semibold tracking-tight">
              {tStorbert("next.title")}
            </h2>
            <StorbertSays lines={[tStorbert("next.body"), tStorbert("planner.places"), tStorbert("planner.children"), tStorbert("planner.booking")]} className="max-w-xl" />
          </div>
          <Button nativeButton={false} variant="outline" render={<Link href="/trips/plan" />}>
            <StorbertIcon className="size-6" />
            {tStorbert("plan")}
          </Button>
        </section>
      )}
    </div>
  );
}
