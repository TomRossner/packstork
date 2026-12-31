import type { Prisma } from "@/generated/prisma/client";
import { asDateOnly, eachDate, dateKey, parseDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { takeRateLimit } from "@/lib/rate-limit";
import { FORECAST_DAYS_AHEAD, fetchDailyForecast } from "@/lib/weather";

/**
 * Keeps the forecasts of stops that are close or under way fresh without anyone asking: from the server's
 * 15-minute job, and when someone opens a trip or changes its stops or dates.
 */

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** The forecast changes a few times a day. */
const FRESH_HOURS = 6;
/** The last day of the range may not be out yet, so its absence alone isn't a reason to ask again. */
const SURE_DAYS_AHEAD = FORECAST_DAYS_AHEAD - 2;
const PER_RUN = 60;
const AT_ONCE = 4;

type Stop = { id: string; lat: number; lng: number; startDate: Date; endDate: Date };

/** Loads and saves one stop's forecast. Returns how many days were saved; throws when the service can't be reached. */
export async function loadForecast(stop: Stop, from = stop.startDate) {
  const days = await fetchDailyForecast(stop.lat, stop.lng, from, stop.endDate);
  const fetchedAt = new Date();
  await prisma.$transaction(
    days.flatMap((day) => {
      const date = parseDate(day.date);
      if (!date) return [];
      const values = {
        tempMin: day.tempMin,
        tempMax: day.tempMax,
        precipitation: day.precipitation,
        windSpeed: day.windSpeed,
        condition: day.condition,
        weatherCode: day.weatherCode,
        fetchedAt,
      };
      return prisma.weatherDay.upsert({
        where: { destinationId_date: { destinationId: stop.id, date } },
        update: values,
        create: { destinationId: stop.id, date, ...values },
      });
    }),
  );
  return days.length;
}

/** Whether a stop's saved days are old, or don't cover all the days a forecast already reaches. */
function isDue(stop: Stop & { weatherDays: { date: Date; fetchedAt: Date }[] }, today: Date) {
  const first = stop.startDate > today ? stop.startDate : today;
  const sure = new Date(today.getTime() + SURE_DAYS_AHEAD * DAY);
  const reach = first > sure ? first : sure;
  const last = stop.endDate < reach ? stop.endDate : reach;
  const saved = new Map(stop.weatherDays.map((day) => [dateKey(day.date), day.fetchedAt]));
  const staleBefore = Date.now() - FRESH_HOURS * HOUR;
  return eachDate(first, last).some((date) => (saved.get(dateKey(date))?.getTime() ?? 0) < staleBefore);
}

async function refreshWhere(where: Prisma.DestinationWhereInput) {
  const today = asDateOnly(new Date());
  const stops = await prisma.destination.findMany({
    where: {
      ...where,
      endDate: { gte: today },
      startDate: { lte: new Date(today.getTime() + FORECAST_DAYS_AHEAD * DAY) },
    },
    include: { weatherDays: { where: { date: { gte: today } }, select: { date: true, fetchedAt: true } } },
    orderBy: { startDate: "asc" },
  });
  // Days already gone keep what was saved for them, so only today onwards is asked for. The limit keeps a stop
  // whose forecast won't load from being asked for on every visit.
  const due = stops
    .filter((stop) => isDue(stop, today) && takeRateLimit(`forecast:${stop.id}:${stop.lat},${stop.lng}:${dateKey(stop.endDate)}`, 1, HOUR).ok)
    .slice(0, PER_RUN);
  let saved = 0;
  let failure: unknown = null;
  for (let index = 0; index < due.length; index += AT_ONCE) {
    const results = await Promise.allSettled(
      due.slice(index, index + AT_ONCE).map((stop) => loadForecast(stop, stop.startDate > today ? stop.startDate : today)),
    );
    for (const result of results) {
      if (result.status === "fulfilled") saved += result.value;
      else failure = result.reason;
    }
  }
  if (failure) throw failure;
  return saved;
}

/** One trip's stops. */
export const refreshTripForecasts = (tripId: string) => refreshWhere({ tripId });

/** Every trip's stops, for the server's job. */
export const refreshAllForecasts = () => refreshWhere({});
