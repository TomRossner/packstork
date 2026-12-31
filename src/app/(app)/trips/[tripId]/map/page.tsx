import { Fragment } from "react";
import { ChevronRight, MapPin as MapPinIcon, Plus } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { ActivityComposer } from "@/components/activity-composer";
import { ActivityEditor, ScheduleItemMenu } from "@/components/day-editor";
import { LinkedText } from "@/components/linked-text";
import { DirectionsButton } from "@/components/place-links";
import { DestinationCard } from "@/components/destination-card";
import { EmptyState } from "@/components/empty-state";
import { DestinationForm } from "@/components/destination-form";
import { CheckList, CostFields, Field, FieldGroup } from "@/components/fields";
import { FormDialog } from "@/components/form-dialog";
import { MapView } from "@/components/map-view";
import { PlaceField } from "@/components/place-field";
import { PageHeader, SectionHeading } from "@/components/page-header";
import { SectionStorbert } from "@/components/section-storbert";
import { AskStorbertButton } from "@/components/storbert-panel";
import { plannerConfigured } from "@/lib/planner-agent";
import { ScheduleWhenFields } from "@/components/schedule-when-fields";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createActivity, deleteActivity, deleteDestination } from "@/lib/actions/destinations";
import { ACTIVITY_TAGS, planColor } from "@/lib/constants";
import type { Locale } from "@/i18n/config";
import { getT } from "@/i18n/server";
import type { Translator } from "@/i18n/translate";
import { eachDate, formatDate, formatDateLong, formatDateRange, formatTime, formatWeekdayDate } from "@/lib/dates";
import { addTime, airportPins, type MapPin, type PinTime } from "@/lib/map-pins";
import { activityPlace } from "@/lib/place-links";
import { prisma } from "@/lib/prisma";
import { WhoField, WhoLine } from "@/components/trip-people";
import { idsOf } from "@/lib/who-goes";
import { ACTIVITY_COLORS, activityLook, ActivityTagLabel, isActivityTag } from "@/lib/tag-meta";
import { requireTrip } from "@/lib/trip-access";
import { cn } from "@/lib/utils";
import { navTitle } from "@/lib/page-title";

export const generateMetadata = () => navTitle("map");

const stayLabel = (start: Date, end: Date, locale: Locale) =>
  formatDate(start) === formatDate(end) ? formatDateLong(start, locale) : formatDateRange(start, end, locale);

/** When an activity is, for its pin's details. */
function activityTime(start: Date, end: Date | null, allDay: boolean, locale: Locale, tSchedule: Translator<"schedule">): PinTime {
  const day = formatWeekdayDate(start, locale);
  const until = end && end > start ? end : null;
  if (allDay) return { day: until && formatDate(until) !== formatDate(start) ? `${day} – ${formatWeekdayDate(until, locale)}` : day, time: tSchedule("page.allDay") };
  if (!until) return { day, time: formatTime(start) };
  if (formatDate(start) === formatDate(until)) return { day, time: `${formatTime(start)}–${formatTime(until)}` };
  return { day: `${day}, ${formatTime(start)} – ${formatWeekdayDate(until, locale)}, ${formatTime(until)}` };
}

function activityWhen(start: Date, end: Date | null, allDay: boolean, locale: Locale, tSchedule: Translator<"schedule">) {
  const day = formatDateLong(start, locale);
  if (allDay) return `${day} · ${tSchedule("page.allDay")}`;
  const startTime = formatTime(start);
  if (!end || end.getTime() === start.getTime()) return `${day} · ${startTime}`;
  if (formatDate(start) === formatDate(end)) return `${day} · ${startTime}–${formatTime(end)}`;
  return `${day} · ${startTime} – ${formatDateLong(end, locale)} · ${formatTime(end)}`;
}

export default async function MapPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const { trip } = await requireTrip(tripId);
  const t = await getT("map");
  const tTrips = await getT("trips");
  const tSchedule = await getT("schedule");
  const tCommon = await getT("common");
  const locale = t.locale;
  const [destinations, stays, items, flights] = await Promise.all([
    prisma.destination.findMany({
      where: { tripId },
      include: { activities: { orderBy: { startAt: "asc" }, include: { travelers: { select: { userId: true } } } } },
      orderBy: [{ startDate: "asc" }, { endDate: "asc" }, { sortOrder: "asc" }],
    }),
    prisma.stay.findMany({ where: { tripId, lat: { not: null }, lng: { not: null } }, orderBy: { checkIn: "asc" } }),
    prisma.scheduleItem.findMany({
      where: { tripId, OR: [{ lat: { not: null } }, { toLat: { not: null } }] },
      orderBy: { startAt: "asc" },
    }),
    prisma.flight.findMany({ where: { tripId }, orderBy: { departAt: "asc" } }),
  ]);

  const daysOf = (start: Date, end: Date | null): [string, string][] => [[formatDate(start), formatDate(end && end > start ? end : start)]];
  // A repeating plan is one pin with all its days.
  const seriesPin = (pins: MapPin[], id: string, pin: MapPin) => {
    const same = pins.find((one) => one.id === id);
    if (!same) return pins.push({ ...pin, id });
    same.days.push(...pin.days);
    for (const time of pin.times) addTime(same.times, time);
  };
  const planned: MapPin[] = [];
  for (const activity of destinations.flatMap((destination) => destination.activities)) {
    if (activity.lat == null || activity.lng == null) continue;
    const look = activityLook(activity.tags);
    seriesPin(planned, `activity-${activity.seriesId ?? activity.id}`, {
      id: activity.id,
      kind: "activity",
      icon: look.kind,
      tone: look.tone,
      lat: activity.lat,
      lng: activity.lng,
      placeId: activity.placeId,
      label: activity.title,
      times: activity.startAt ? [activityTime(activity.startAt, activity.endAt, activity.allDay, locale, tSchedule)] : [],
      days: activity.startAt ? daysOf(activity.startAt, activity.endAt) : [],
    });
  }
  for (const item of items) {
    // A transfer has two ends, each with its own pin.
    for (const [end, lat, lng, placeId, name] of [
      ["from", item.lat, item.lng, item.placeId, item.placeName],
      ["to", item.toLat, item.toLng, item.toPlaceId, item.toPlaceName],
    ] as const) {
      if (lat == null || lng == null) continue;
      seriesPin(planned, `plan-${item.seriesId ?? item.id}-${end}`, {
        id: item.id,
        kind: "plan",
        icon: item.kind,
        tone: planColor(item.kind) ?? "tone-slate",
        lat,
        lng,
        placeId,
        label: item.kind === "TRANSFER" && name ? `${item.title} · ${name}` : item.title,
        times: [activityTime(item.startAt, item.endAt, item.allDay, locale, tSchedule)],
        days: daysOf(item.startAt, item.endAt),
      });
    }
  }
  const pins: MapPin[] = [
    ...destinations.map((destination, index) => ({
      id: destination.id,
      kind: "stop" as const,
      icon: "STOP",
      tone: "",
      number: index + 1,
      lat: destination.lat,
      lng: destination.lng,
      placeId: destination.placeId,
      label: destination.name,
      times: [{ day: stayLabel(destination.startDate, destination.endDate, locale) }],
      days: daysOf(destination.startDate, destination.endDate),
    })),
    ...stays.map((stay) => ({
      id: `stay-${stay.id}`,
      kind: "stay" as const,
      icon: "STAY",
      tone: "tone-violet",
      lat: stay.lat!,
      lng: stay.lng!,
      label: stay.name,
      times: [{ day: formatDateRange(stay.checkIn, stay.checkOut, locale) }],
      days: daysOf(stay.checkIn, stay.checkOut),
    })),
    ...planned,
    ...airportPins(
      flights.flatMap((flight) => {
        const time = (at: Date, way: "from" | "to"): PinTime => ({
          title: `${flight.airline} ${flight.flightNumber}`,
          day: formatWeekdayDate(at, locale),
          time: formatTime(at),
          way,
        });
        return [
          { code: flight.fromAirport, lat: flight.fromLat, lng: flight.fromLng, day: formatDate(flight.departAt), time: time(flight.departAt, "from") },
          { code: flight.toAirport, lat: flight.toLat, lng: flight.toLng, day: formatDate(flight.arriveAt), time: time(flight.arriveAt, "to") },
        ];
      }),
      (code) => t("pins.airportName", { code }),
      { icon: "FLIGHT", tone: "tone-sky" },
    ),
  ];
  const dateHint = tTrips("overview.dateHint", {
    start: formatDateLong(trip.startDate, locale),
    end: formatDateLong(trip.endDate, locale),
  });
  const tripDays = eachDate(trip.startDate, trip.endDate).map(formatDate);

  // Days each repeating activity is on, so its edit form can show (and manage) all of them.
  const seriesDays = new Map<string, string[]>();
  for (const destination of destinations) {
    for (const activity of destination.activities) {
      if (!activity.seriesId || !activity.startAt) continue;
      seriesDays.set(activity.seriesId, [...(seriesDays.get(activity.seriesId) ?? []), formatDate(activity.startAt)]);
    }
  }
  const otherSeriesDays = (seriesId: string | null, startAt: Date | null) =>
    seriesId && startAt
      ? (seriesDays.get(seriesId) ?? []).filter((day) => day !== formatDate(startAt))
      : [];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader
        as="h2"
        title={t("head.title")}
        description={t("head.intro")}
        storbert={plannerConfigured() ? <SectionStorbert tripId={tripId} section="map" /> : null}
        actions={
          <FormDialog
            title={t("page.addTitle")}
            description={t("page.addDescription")}
            triggerIcon={<Plus />}
            triggerVariant="cta"
            triggerClassName="w-full sm:w-fit"
          >
            <DestinationForm
              tripId={tripId}
              startDate={formatDate(trip.startDate)}
              endDate={formatDate(trip.endDate)}
              dateHint={dateHint}
            />
          </FormDialog>
        }
      />
      {/* Wide screens: the stops on the left, the map held in view beside them. */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] xl:items-start">
        <div className="xl:sticky xl:top-24 xl:order-2">
          <MapView
            apiKey={process.env.GOOGLE_MAPS_API_KEY ?? ""}
            mapId={process.env.GOOGLE_MAPS_MAP_ID}
            pins={pins}
            tripDays={tripDays}
            className="h-72 sm:h-96 xl:h-[calc(100dvh-11rem)]"
          />
        </div>
      <section className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 xl:order-1">
        <SectionHeading title={t("page.heading")} description={t("page.sub")} />
        {destinations.length === 0 ? (
          <EmptyState
            icon={MapPinIcon}
            storbert={plannerConfigured()}
            title={t("page.emptyTitle")}
            action={plannerConfigured() ? <AskStorbertButton section="map" /> : undefined}
          >
            {t("page.emptyBody")}
          </EmptyState>
        ) : (
          destinations.map((destination, index) => {
            const note = destination.notes?.trim();
            const noteRepeatsActivity = destination.activities.some((activity) => activity.title.trim() === note);
            return (
              <DestinationCard
                key={destination.id}
                tripId={tripId}
                index={index}
                dates={stayLabel(destination.startDate, destination.endDate, locale)}
                dateHint={dateHint}
                note={note && !noteRepeatsActivity ? note : null}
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
              >
                <details open className="group">
                  <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-md text-sm font-medium outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                    <ChevronRight className="size-4 transition-transform group-open:rotate-90 rtl:rotate-180" aria-hidden />
                    {t("page.activities")}
                    <span className="font-normal text-muted-foreground">({destination.activities.length})</span>
                  </summary>
                  <div className="mt-2 grid gap-2">
                    {destination.activities.length === 0 ? (
                      <p className="text-sm text-muted-foreground">{t("page.nothingHere")}</p>
                    ) : (
                      <ul className="grid gap-2">
                        {destination.activities.map((activity) => (
                          <li key={activity.id} className="flex items-start justify-between gap-3 rounded-2xl bg-surface px-3.5 py-2.5 text-sm">
                            <span className="min-w-0 flex-1">
                              {/* In one line of text, so a tag follows the title's last word. */}
                              <span className="block leading-[1.375rem] [overflow-wrap:anywhere]">
                                <span className="font-medium"><bdi>{activity.title}</bdi></span>
                                {activity.tags.filter(isActivityTag).map((tag) => (
                                  <Fragment key={tag}>
                                    {" "}
                                    <span
                                      className={cn(
                                        "ms-0.5 inline-flex items-center rounded-full px-2 py-0.5 align-middle text-xs leading-4 whitespace-nowrap",
                                        ACTIVITY_COLORS[tag],
                                      )}
                                    >
                                      <ActivityTagLabel tag={tag} iconClassName="size-3.5" />
                                    </span>
                                  </Fragment>
                                ))}
                              </span>
                              {activity.startAt ? (
                                <span className="block text-muted-foreground">
                                  {activityWhen(activity.startAt, activity.endAt, activity.allDay, locale, tSchedule)}
                                </span>
                              ) : null}
                              <WhoLine who={idsOf(activity.travelers)} />
                              {activity.placeName ? (
                                <span className="block text-muted-foreground"><bdi>{activity.placeName}</bdi></span>
                              ) : null}
                              {activity.notes && activity.notes.trim() !== activity.title.trim() ? (
                                <span className="block text-muted-foreground"><bdi><LinkedText>{activity.notes}</LinkedText></bdi></span>
                              ) : null}
                            </span>
                            <span className="flex shrink-0 items-center gap-0.5">
                            {activity.lat != null && activity.lng != null ? (
                              <DirectionsButton
                                places={[
                                  {
                                    place: {
                                      name: activity.placeName ?? activity.title,
                                      placeId: activity.placeId,
                                      lat: activity.lat,
                                      lng: activity.lng,
                                    },
                                  },
                                ]}
                              />
                            ) : null}
                            <ScheduleItemMenu
                              label={activity.title}
                              confirmMessage={tCommon("confirmRemove", { name: activity.title })}
                              remove={deleteActivity.bind(null, tripId, activity.id)}
                            >
                              <ActivityEditor
                                tripId={tripId}
                                tripDays={tripDays}
                                activity={{
                                  id: activity.id,
                                  title: activity.title,
                                  notes: activity.notes ?? "",
                                  place: activityPlace(activity),
                                  startAt: activity.startAt ? activity.startAt.toISOString().slice(0, 16) : "",
                                  endAt: activity.endAt ? activity.endAt.toISOString().slice(0, 16) : "",
                                  allDay: activity.allDay,
                                  seriesDays: otherSeriesDays(activity.seriesId, activity.startAt),
                                  tags: activity.tags,
                                  who: idsOf(activity.travelers),
                                }}
                              />
                            </ScheduleItemMenu>
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <ActivityComposer destination={destination.name}>
                      <ActionForm action={createActivity.bind(null, tripId, destination.id)} submitLabel={tSchedule("form.addActivity")}>
                        <Field label={tSchedule("form.activity")}>
                          <Input name="title" required />
                        </Field>
                        <ScheduleWhenFields tripDays={tripDays} />
                        <PlaceField label={tSchedule("form.where")} prefix="place" placeholder={tSchedule("form.wherePlaceholder")} />
                        <WhoField />
                        <FieldGroup label={tSchedule("form.tags")}>
                          <CheckList
                            name="tags"
                            defaultChecked={false}
                            options={ACTIVITY_TAGS.map((tag) => ({
                              id: tag,
                              color: ACTIVITY_COLORS[tag],
                              label: <ActivityTagLabel tag={tag} />,
                            }))}
                          />
                        </FieldGroup>
                        <Field label={tSchedule("form.notes")}>
                          <Textarea name="notes" rows={2} />
                        </Field>
                        <CostFields currency={trip.baseCurrency} />
                      </ActionForm>
                    </ActivityComposer>
                  </div>
                </details>
              </DestinationCard>
            );
          })
        )}
      </section>
      </div>
    </div>
  );
}
