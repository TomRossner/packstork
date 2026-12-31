"use server";

import { revalidatePath } from "next/cache";
import { getT } from "@/i18n/server";
import { COUNTRY_CODES } from "@/lib/account-details";
import { EMERGENCY_LIMITS, readPhone } from "@/lib/emergency";
import { searchEmbassies, type EmbassyResult } from "@/lib/places";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";

const known = new Set<string>(COUNTRY_CODES);
const line = (formData: FormData, name: string, max: number) =>
  String(formData.get(name) ?? "").trim().replace(/\s+/g, " ").slice(0, max);

/** The embassies and consulates Google Maps knows, to fill in the form with. */
export async function findEmbassies(tripId: string, country: string, forCountry: string): Promise<{ results: EmbassyResult[] } | { error: string }> {
  const { trip } = await requireTrip(tripId);
  const t = await getT("emergency");
  if (!trip.countries.includes(country) || !known.has(forCountry)) return { error: t("errors.country") };
  const found = await searchEmbassies(forCountry, country, t.locale);
  return "error" in found ? { error: t("embassy.searchFailed") } : found;
}

/** Saves the embassy of `forCountry` in one of the trip's countries, for everyone on the trip. */
export async function saveEmbassy(tripId: string, country: string, forCountry: string, _: unknown, formData: FormData) {
  const { trip } = await requireTrip(tripId);
  const t = await getT("emergency");
  if (!trip.countries.includes(country) || !known.has(forCountry)) return { error: t("errors.country") };
  const name = line(formData, "name", EMERGENCY_LIMITS.name);
  const address = line(formData, "address", EMERGENCY_LIMITS.address) || null;
  const phone = readPhone(formData.get("phone"));
  if (!name) return { error: t("errors.name") };
  if (phone === "invalid") return { error: t("errors.phone") };
  if (!phone && !address) return { error: t("errors.contact") };
  const data = { name, phone, address };
  await prisma.tripEmbassy.upsert({
    where: { tripId_country_forCountry: { tripId, country, forCountry } },
    create: { tripId, country, forCountry, ...data },
    update: data,
  });
  revalidatePath(`/trips/${tripId}/emergency`);
  return { ok: true };
}

export async function removeEmbassy(tripId: string, country: string, forCountry: string) {
  await requireTrip(tripId);
  await prisma.tripEmbassy.deleteMany({ where: { tripId, country, forCountry } });
  revalidatePath(`/trips/${tripId}/emergency`);
}
