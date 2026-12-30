import { localDateAndHour } from "./trip-tasks.ts";

/*
 * When to remind someone to check in for a flight. No database here, so it is unit-tested (check-in.test.ts).
 */

const HOUR = 3_600_000;
/** Most airlines open online check-in at least this long before departure. */
export const CHECK_IN_HOURS = 24;
/** Too close to departure for a reminder to help. */
const TOO_LATE_HOURS = 3;
const [WAKE, SLEEP] = [8, 22];

/**
 * Whether the reminder should go out now: from 24 hours before departure, but never at night where the person
 * is. The night is shorter than the time left, so a reminder held back still goes out the next morning.
 */
export function checkInDue({ departs, now, timeZone }: { departs: Date; now: Date; timeZone: string | null | undefined }) {
  const left = departs.getTime() - now.getTime();
  if (left > CHECK_IN_HOURS * HOUR || left < TOO_LATE_HOURS * HOUR) return false;
  const { hour } = localDateAndHour(now, timeZone);
  return hour >= WAKE && hour < SLEEP;
}

type Leg = { id: string; airline: string; fromAirport: string; toAirport: string; confirmation: string | null; departAt: Date; arriveAt: Date };

/** Whether a flight continues another one on the same booking, which checks in for both at once. */
export function continuesJourney(flight: Leg, others: Leg[]) {
  return others.some((earlier) => {
    if (earlier.id === flight.id || earlier.toAirport !== flight.fromAirport) return false;
    // Both are local times at the airport where they meet.
    const wait = flight.departAt.getTime() - earlier.arriveAt.getTime();
    if (wait < 0 || wait > 12 * HOUR) return false;
    return earlier.confirmation && flight.confirmation
      ? earlier.confirmation.trim().toUpperCase() === flight.confirmation.trim().toUpperCase()
      : earlier.airline === flight.airline;
  });
}
