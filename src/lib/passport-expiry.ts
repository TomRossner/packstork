/*
 * When to tell someone their passport is running out. No database here, so it is unit-tested
 * (passport-expiry.test.ts). Dates are calendar days, kept as UTC midnight.
 */

const DAY_MS = 86_400_000;

/** Many countries ask for a passport that is valid for six months after the trip. */
export const VALID_AFTER_DAYS = 183;
/** How long before the date itself to say so, trip or no trip: renewing can take months. */
export const EXPIRY_NOTICE_DAYS = 270;

/** Whether a passport runs out before a trip ends, or too soon after it, or neither. */
export function passportProblem(expiresOn: Date, tripEnd: Date): "expired" | "soon" | null {
  if (expiresOn.getTime() < tripEnd.getTime()) return "expired";
  return expiresOn.getTime() < tripEnd.getTime() + VALID_AFTER_DAYS * DAY_MS ? "soon" : null;
}

type Trip = { id: string; endDate: Date; countries: string[] };

export type PassportNotice<T extends Trip> = { problem: "expired" | "soon"; trip: T; markSent: string[] } | { problem: "date"; trip: null; markSent: string[] };

/**
 * The reminder to send now for someone's longest-lasting passport, if any: for the first trip abroad it is too
 * short for, otherwise once when its own date comes near. Each trip is told once, and several at once make one
 * reminder.
 */
export function passportNotice<T extends Trip>({
  expiresOn,
  trips,
  homeCountries,
  sent,
  today,
}: {
  expiresOn: Date;
  /** Trips that aren't over, soonest first. */
  trips: T[];
  /** Where the person doesn't need a passport to go. */
  homeCountries: string[];
  sent: string[];
  today: Date;
}): PassportNotice<T> | null {
  const affected = trips.filter((trip) => trip.countries.some((country) => !homeCountries.includes(country)) && passportProblem(expiresOn, trip.endDate));
  const near = expiresOn.getTime() <= today.getTime() + EXPIRY_NOTICE_DAYS * DAY_MS;
  const markSent = [...new Set([...sent, ...affected.map((trip) => `trip:${trip.id}`), ...(near ? ["expiry"] : [])])];
  const trip = affected.find((one) => !sent.includes(`trip:${one.id}`));
  if (trip) return { problem: passportProblem(expiresOn, trip.endDate)!, trip, markSent };
  // Once it has run out, only a trip makes it worth mentioning.
  if (near && !sent.includes("expiry") && expiresOn.getTime() >= today.getTime()) return { problem: "date", trip: null, markSent };
  return null;
}
