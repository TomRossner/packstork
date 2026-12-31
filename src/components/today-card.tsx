import { Clock } from "lucide-react";
import { BedFill, TodayFill } from "@/components/icons/filled";
import { Plane } from "@/components/icons/planes";
import { IconTile } from "@/components/icon-tile";
import { KindIcon } from "@/components/kind-icon";
import { DirectionsButton } from "@/components/place-links";
import { WeatherArt } from "@/components/weather-art";
import { getT } from "@/i18n/server";
import { planColor } from "@/lib/constants";
import { dateKey, formatDateLong, formatTime } from "@/lib/dates";
import { isFlightDay } from "@/lib/flight-day";
import { formatMinutes } from "@/lib/flight-lookup";
import { formatDegrees } from "@/lib/temperature";
import { readsFahrenheit } from "@/lib/temperature-unit";
import { isOn, isOver, loadToday, point, type TodayItem } from "@/lib/today";
import { cn } from "@/lib/utils";

/**
 * The trip home's first card while the trip is on: today's plans in order with directions, what's next and
 * how soon, where tonight's bed is, and the next flight's countdown to check-in. Times are wall-clock times
 * where each plan happens, so "now" is the traveler's own clock (the time zone their browser reported).
 */
export async function TodayCard({ tripId, userId, day, totalDays }: { tripId: string; userId: string; day: number; totalDays: number }) {
  const t = await getT("today");
  const tLabels = await getT("labels");
  const locale = t.locale;
  const [fahrenheit, { now, todayKey, here, todaysWeather, list, flights, stays }] = await Promise.all([readsFahrenheit(), loadToday(tripId, userId)]);

  // What's on now (started, not yet over) and the next thing still to start.
  const isNow = (item: TodayItem) => isOn(item, now);
  const next = list.find((item) => !item.allDay && item.at > now) ?? null;

  // Tonight's bed: the stay whose nights include tonight.
  const tonight =
    stays.find((stay) => dateKey(stay.checkIn) <= todayKey && dateKey(stay.checkOut) > todayKey) ?? null;

  // My next flight in the coming three days (on its day it has a card of its own, FlightDayCard), with a nudge about online check-in (usually 24 hours before).
  const myFlight = flights.find((flight) => flight.departAt > now && !isFlightDay(flight, now) && flight.travelers.some((traveler) => traveler.userId === userId)) ?? null;
  const untilFlight = myFlight ? Math.round((myFlight.departAt.getTime() - now.getTime()) / 60_000) : null;

  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-primary/25 lg:col-span-6">
      <div className="flex flex-wrap items-center gap-3">
        <IconTile tone="tone-emerald" size="sm">
          <TodayFill />
        </IconTile>
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-base font-semibold tracking-tight">{t("title")}</h2>
          <p className="text-sm text-muted-foreground">
            {formatDateLong(now, locale)} · {t("dayOf", { day, total: totalDays })}
            {here ? (
              <>
                {" · "}
                <bdi>{here.name}</bdi>
              </>
            ) : null}
          </p>
        </div>
        {todaysWeather ? (
          // On phones it goes under the date, in line with it, so the date keeps the full width.
          <div className="max-sm:w-full max-sm:ps-11">
            <span className="inline-flex items-center gap-2 rounded-full bg-surface py-1 ps-1.5 pe-3 text-sm">
              <WeatherArt condition={todaysWeather.condition} className="size-7" />
              <span>{tLabels.dynamic(`weather.${todaysWeather.condition}`, undefined, todaysWeather.condition)}</span>
              <span dir="ltr" className="font-medium tabular-nums">
                {formatDegrees(todaysWeather.tempMax, fahrenheit)} / {formatDegrees(todaysWeather.tempMin, fahrenheit)}
              </span>
            </span>
          </div>
        ) : null}
      </div>

      {next ? (
        <p className="tone-emerald flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium">
          <Clock className="size-4 shrink-0 text-[var(--tone-icon)]" aria-hidden />
          <span className="min-w-0">
            {t.rich("next", {
              title: <bdi>{next.title}</bdi>,
              time: formatTime(next.at),
              wait: formatMinutes(Math.max(1, Math.round((next.at.getTime() - now.getTime()) / 60_000)), locale),
            })}
          </span>
        </p>
      ) : null}

      {list.length === 0 ? (
        <p className="rounded-2xl bg-surface p-4 text-sm text-muted-foreground">{t("free")}</p>
      ) : (
        <ol className="grid grid-cols-[minmax(0,1fr)] gap-2">
          {list.map((item) => {
            const over = isOver(item, now);
            return (
              <li
                key={item.id}
                className={cn(
                  "flex min-w-0 items-center gap-3 rounded-2xl bg-surface p-3",
                  isNow(item) && "ring-2 ring-primary/40",
                  over && "opacity-60",
                )}
              >
                <IconTile tone={item.tone ?? planColor(item.kind) ?? "tone-teal"}>
                  <KindIcon kind={item.kind} />
                </IconTile>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    <bdi>{item.title}</bdi>
                  </p>
                  {item.where ? (
                    <p className="truncate text-sm text-muted-foreground">
                      <bdi>{item.where}</bdi>
                    </p>
                  ) : null}
                </div>
                <div className="shrink-0 text-end text-sm">
                  <p className={cn("font-medium tabular-nums", isNow(item) && "text-primary")}>
                    {item.allDay ? t("allDay") : isNow(item) ? t("now") : formatTime(item.at)}
                  </p>
                  {!item.allDay && item.end ? (
                    <p className="text-muted-foreground tabular-nums">{formatTime(item.end)}</p>
                  ) : null}
                </div>
                <DirectionsButton places={item.places} route={item.route} />
              </li>
            );
          })}
        </ol>
      )}

      {tonight || myFlight ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {tonight ? (
            <div className="flex min-w-0 items-center gap-3 rounded-2xl bg-surface p-3">
              <IconTile tone="tone-violet">
                <BedFill />
              </IconTile>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">{t("tonight")}</p>
                <p className="truncate font-medium">
                  <bdi>{tonight.name}</bdi>
                </p>
                {tonight.address ? (
                  <p className="truncate text-sm text-muted-foreground">
                    <bdi>{tonight.address}</bdi>
                  </p>
                ) : null}
              </div>
              <DirectionsButton places={[{ place: point(tonight.name, tonight.lat, tonight.lng, null, tonight.address) }]} />
            </div>
          ) : null}
          {myFlight && untilFlight != null ? (
            <div className="flex min-w-0 items-center gap-3 rounded-2xl bg-surface p-3">
              <IconTile tone="tone-sky">
                <Plane />
              </IconTile>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">{t("nextFlight")}</p>
                <p className="truncate font-medium">
                  <bdi>
                    {myFlight.airline} {myFlight.flightNumber}
                  </bdi>{" "}
                  <span className="text-muted-foreground">
                    {myFlight.fromAirport} → {myFlight.toAirport}
                  </span>
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("departsIn", { wait: formatMinutes(untilFlight, locale) })} ·{" "}
                  {t("checkInSoon", { wait: formatMinutes(untilFlight - 24 * 60, locale) })}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
