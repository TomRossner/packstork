import type { Metadata } from "next";
import { after } from "next/server";
import { FileSorterProvider } from "@/components/file-sorter";
import { FlagStack } from "@/components/country-flag";
import { CopyTripDialog } from "@/components/copy-trip-dialog";
import { resetShareLink, turnOffShareLink } from "@/lib/actions/share-link";
import { resetJoinLink } from "@/lib/actions/trips";
import { EditTripDialog } from "@/components/edit-trip-dialog";
import { ShareTrip } from "@/components/share-trip";
import { ShowFound } from "@/components/show-found";
import { TripHero } from "@/components/trip-hero";
import { TripPeopleProvider } from "@/components/trip-people";
import { TripSearch } from "@/components/trip-search";
import { TripBottomBar, TripSidebar, TripTabs } from "@/components/trip-nav";
import { getT } from "@/i18n/server";
import { countryList } from "@/lib/account-details";
import { formatDateRange } from "@/lib/dates";
import { tripJoinUrl, tripShareUrl } from "@/lib/join-url";
import { reportError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { tripSeason } from "@/lib/season";
import { timingLabel } from "@/lib/timing-label";
import { acceptedMembers, currentUser, requireTrip } from "@/lib/trip-access";
import { addTripCountries } from "@/lib/trip-countries";
import { tripTiming } from "@/lib/trip-timing";
import { refreshTripForecasts } from "@/lib/weather-refresh";

/** Browser tabs read "Money · Lisbon week", and "Lisbon week · Packstork" on the trip home. */
export async function generateMetadata({ params }: { params: Promise<{ tripId: string }> }): Promise<Metadata> {
  const { tripId } = await params;
  const user = await currentUser();
  // Only for its travelers: anyone else gets a page that doesn't exist.
  const trip = user
    ? await prisma.trip.findFirst({ where: { id: tripId, members: { some: { userId: user.id, status: "ACCEPTED" } } }, select: { name: true } })
    : null;
  return trip ? { title: { default: trip.name, template: `%s · ${trip.name}` } } : {};
}

export default async function TripLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tripId: string }>;
}) {
  const { tripId } = await params;
  const { trip: stored, membership } = await requireTrip(tripId);
  // Once the page is sent, bring the trip's forecasts up to date (it asks only for old or missing ones).
  after(() => refreshTripForecasts(tripId).catch((error) => reportError("weather", error)));
  const [t, destinations, members, scheduleCount, activityCount, stayCount, transportCount] = await Promise.all([
    getT("trips"),
    prisma.destination.findMany({ where: { tripId }, select: { lat: true, lng: true } }),
    acceptedMembers(tripId),
    prisma.scheduleItem.count({ where: { tripId } }),
    prisma.activity.count({ where: { destination: { tripId }, startAt: { not: null } } }),
    prisma.stay.count({ where: { tripId } }),
    prisma.transport.count({ where: { tripId } }),
  ]);
  // A trip with places but no countries (made before places brought theirs, or by the planner) gets them once.
  const trip =
    stored.countries.length === 0 && destinations.length > 0
      ? { ...stored, countries: await addTripCountries(tripId, [], destinations) }
      : stored;
  const season = tripSeason({ ...trip, destinations });
  const timing = tripTiming(trip.startDate, trip.endDate);

  return (
    <div data-season={season} className="grid min-w-0 gap-5 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-8">
      <TripSidebar tripId={tripId} />
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-5 sm:gap-6">
        <TripHero
          tripId={tripId}
          season={season}
          name={trip.name}
          dates={formatDateRange(trip.startDate, trip.endDate, t.locale)}
          timing={timingLabel(t, timing)}
          live={timing.state === "now"}
          flags={
            trip.countries.length > 0 ? (
              <>
                {/* The narrowest phones have room for two beside the buttons. */}
                <span className="flex min-[360px]:hidden">
                  <FlagStack codes={trip.countries} label={countryList(trip.countries, t.locale)} max={2} size="sm" />
                </span>
                <span className="hidden min-[360px]:flex">
                  <FlagStack codes={trip.countries} label={countryList(trip.countries, t.locale)} size="sm" />
                </span>
              </>
            ) : null
          }
          travelers={members.map((member) => member.user)}
          search={<TripSearch tripId={tripId} />}
          action={
            <>
              <EditTripDialog
                trip={trip}
                canDelete={membership.userId === trip.ownerId}
                datedPlans={scheduleCount + activityCount + stayCount + transportCount}
                automaticSeason={tripSeason({ ...trip, banner: null, destinations })}
              />
              <CopyTripDialog trip={trip} />
              <ShareTrip
                tripId={tripId}
                name={trip.name}
                url={tripJoinUrl(trip.joinToken)}
                reset={membership.role === "ADMIN" ? resetJoinLink.bind(null, tripId) : undefined}
                family={{
                  url: trip.shareToken ? tripShareUrl(trip.shareToken) : null,
                  canManage: membership.role === "ADMIN",
                  reset: resetShareLink.bind(null, tripId),
                  turnOff: turnOffShareLink.bind(null, tripId),
                }}
              />
            </>
          }
        />
        <TripTabs tripId={tripId} />
        <ShowFound />
        <TripPeopleProvider people={members.map(({ user }) => ({ id: user.id, name: user.name, imageKey: user.imageKey }))}>
          <FileSorterProvider tripId={tripId}>
            <div className="min-w-0 animate-fade-up">{children}</div>
          </FileSorterProvider>
        </TripPeopleProvider>
      </div>
      <TripBottomBar tripId={tripId} />
    </div>
  );
}
