"use server";

import { revalidatePath } from "next/cache";
import { getT } from "@/i18n/server";
import { prisma } from "@/lib/prisma";
import { requireTrip, requireUser } from "@/lib/trip-access";
import { FORECAST_DAYS_AHEAD, fetchDayDetail, type DayDetail } from "@/lib/weather";
import { deleteStaleWeather } from "@/lib/weather-cleanup";
import { loadForecast } from "@/lib/weather-refresh";

export async function refreshWeather(tripId: string): Promise<{ error?: string; notice?: string; ok?: boolean; saved?: number }> {
  await requireTrip(tripId);
  const t = await getT("weather");
  const destinations = await prisma.destination.findMany({ where: { tripId } });
  if (destinations.length === 0) return { error: t("errors.noDestinations") };
  // Forecasts left over from dates the destinations no longer cover.
  await deleteStaleWeather(tripId);

  const loaded = await Promise.allSettled(destinations.map((destination) => loadForecast(destination)));
  const saved = loaded.reduce((sum, result) => sum + (result.status === "fulfilled" ? result.value : 0), 0);

  revalidatePath(`/trips/${tripId}`);
  if (saved === 0) {
    // Forecasts only reach about two weeks out, so a trip further away simply has nothing yet.
    const firstDay = destinations.reduce((first, destination) => (destination.startDate < first ? destination.startDate : first), destinations[0].startDate);
    const daysAway = Math.floor((firstDay.getTime() - Date.now()) / 86_400_000);
    if (daysAway > FORECAST_DAYS_AHEAD) {
      return { notice: t("errors.tooEarly") };
    }
    return { error: t("errors.failed") };
  }
  return { ok: true, saved };
}

/** Whether this person reads temperatures in °F. */
export async function setTemperatureUnit(fahrenheit: boolean) {
  const user = await requireUser();
  await prisma.user.update({ where: { id: user.id }, data: { fahrenheit: fahrenheit === true } });
  revalidatePath("/trips", "layout");
}

/** Hour-by-hour detail for one day at one stop, fetched when someone opens that day. */
export async function getWeatherDayDetail(destinationId: string, date: string): Promise<{ detail: DayDetail | null }> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { detail: null };
  const destination = await prisma.destination.findUnique({ where: { id: destinationId } });
  if (!destination) return { detail: null };
  await requireTrip(destination.tripId);
  return { detail: await fetchDayDetail(destination.lat, destination.lng, date) };
}
