import data from "@/lib/emergency-data.json";
import { countryName } from "@/lib/account-details";
import { embassiesNeeded, emergencyLines, type EmergencyNumbers } from "@/lib/emergency";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/i18n/config";

const numbers = data as Record<string, EmergencyNumbers>;

/**
 * Everything on a trip's Emergency page: each country's numbers and the embassies its travelers need, the
 * insurers' hotlines, and what helpers should know about each traveler. The page and the offline copy share it.
 */
export async function tripEmergency(trip: { id: string; countries: string[] }, locale: Locale) {
  const [members, policies, saved] = await Promise.all([
    prisma.tripMember.findMany({
      where: { tripId: trip.id, status: "ACCEPTED" },
      select: {
        user: {
          select: {
            id: true,
            name: true,
            imageKey: true,
            country: true,
            passportCountries: true,
            allergies: true,
            guestTripId: true,
            guestPayerId: true,
            guestAddedById: true,
          },
        },
      },
    }),
    prisma.insurancePolicy.findMany({
      where: { tripId: trip.id },
      select: { id: true, provider: true, type: true, policyNumber: true, hotline: true, user: { select: { id: true, name: true, imageKey: true } } },
      orderBy: { startDate: "asc" },
    }),
    prisma.tripEmbassy.findMany({ where: { tripId: trip.id } }),
  ]);
  const travelers = members.map((member) => member.user).sort((a, b) => a.name.localeCompare(b.name, locale));
  const nameOf = new Map(travelers.map((traveler) => [traveler.id, traveler.name]));
  // Without a passport on the profile, the home country is the best guess, as for the entry rules.
  const passportsOf = (user: (typeof travelers)[number]) =>
    user.passportCountries.length > 0 ? user.passportCountries : user.country ? [user.country] : [];
  const needed = embassiesNeeded(
    trip.countries,
    travelers.map((traveler) => ({ id: traveler.id, passports: passportsOf(traveler) })),
  );

  return {
    countries: trip.countries.map((code) => ({
      code,
      name: countryName(code, locale),
      lines: emergencyLines(numbers[code]),
      embassies: needed
        .filter((embassy) => embassy.country === code)
        .map(({ forCountry, travelerIds }) => {
          const contact = saved.find((embassy) => embassy.country === code && embassy.forCountry === forCountry);
          return {
            forCountry,
            forName: countryName(forCountry, locale),
            travelers: travelerIds.map((id) => nameOf.get(id)!),
            contact: contact ? { name: contact.name, phone: contact.phone, address: contact.address } : null,
          };
        }),
    })),
    policies,
    travelers: travelers.map((traveler) => ({ ...traveler, hasPassport: passportsOf(traveler).length > 0 })),
  };
}
