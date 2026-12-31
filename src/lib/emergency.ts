/*
 * The parts of a trip's Emergency page that need no database: which numbers to call in a country, whose
 * embassies matter there, and tidying the phone numbers travelers type.
 */

export const SERVICES = ["police", "ambulance", "fire"] as const;
export type Service = (typeof SERVICES)[number];
/** One country's numbers, as in emergency-data.json: `all` for one that reaches every service. */
export type EmergencyNumbers = Partial<Record<Service | "all", string>>;
/** A number to call and what it reaches. */
export type EmergencyLine = { number: string; services: "all" | Service[] };

export const EMERGENCY_LIMITS = { allergies: 500, name: 120, phone: 40, address: 200 };

/** The numbers to call, the one for everything first. Services that share a number share a line. */
export function emergencyLines(numbers: EmergencyNumbers | undefined): EmergencyLine[] {
  if (!numbers) return [];
  const lines: EmergencyLine[] = numbers.all ? [{ number: numbers.all, services: "all" }] : [];
  for (const service of SERVICES) {
    const number = numbers[service];
    if (!number || number === numbers.all) continue;
    const same = lines.find((line) => line.number === number);
    if (same && same.services !== "all") same.services.push(service);
    else lines.push({ number, services: [service] });
  }
  return lines;
}

/**
 * Whose embassies a trip needs in each of its countries: one for every passport somebody holds, except the
 * country's own. In the order of the countries, then of the travelers.
 */
export function embassiesNeeded(countries: readonly string[], travelers: readonly { id: string; passports: readonly string[] }[]) {
  return countries.flatMap((country) => {
    const needed = new Map<string, string[]>();
    for (const traveler of travelers) {
      // At home already, whatever other passports they hold.
      if (traveler.passports.includes(country)) continue;
      for (const passport of new Set(traveler.passports)) needed.set(passport, [...(needed.get(passport) ?? []), traveler.id]);
    }
    return [...needed].map(([forCountry, travelerIds]) => ({ country, forCountry, travelerIds }));
  });
}

/** A phone number as typed, tidied; null when empty and "invalid" when it can't be one. */
export function readPhone(value: unknown): string | null | "invalid" {
  const phone = String(value ?? "")
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "").length;
  return /^\+?[\d\s().\-/*#]+$/.test(phone) && digits >= 3 && digits <= 20 && phone.length <= EMERGENCY_LIMITS.phone ? phone : "invalid";
}

/** Allergies and medical needs from a form, or null when left empty. */
export function readAllergies(formData: FormData) {
  return String(formData.get("allergies") ?? "").replace(/\r\n?/g, "\n").trim().slice(0, EMERGENCY_LIMITS.allergies) || null;
}

/** The link that dials a number. "+44 (0)20 …" is dialed without the zero, which is only for calls inside the country. */
export function telHref(phone: string) {
  const dialed = phone.trim().startsWith("+") ? phone.replace(/\(0\)/, "") : phone;
  return `tel:${dialed.replace(/[^\d+*#]/g, "").replace(/#/g, "%23")}`;
}
