/*
 * Plans and stays that clash. No database here, so it is unit-tested (overlaps.test.ts).
 */

const DAY_MS = 86_400_000;

export type TimedPlan = {
  id: string;
  title: string;
  /** Local wall-clock times. */
  start: Date;
  /** Null when only the start is known: it clashes with what is already on at that moment. */
  end: Date | null;
  /** Who it is for. Empty means everyone. */
  people: string[];
};

const sharePeople = (a: TimedPlan, b: TimedPlan) =>
  a.people.length === 0 || b.people.length === 0 || a.people.some((id) => b.people.includes(id));

/** Whether both are on at the same moment. One ending as the other starts is fine, and so are two with only a start. */
function overlap(a: TimedPlan, b: TimedPlan) {
  const [aStart, bStart] = [a.start.getTime(), b.start.getTime()];
  const aEnd = Math.max(aStart, a.end?.getTime() ?? aStart);
  const bEnd = Math.max(bStart, b.end?.getTime() ?? bStart);
  if (aEnd === aStart) return bStart <= aStart && aStart < bEnd;
  if (bEnd === bStart) return aStart <= bStart && bStart < aEnd;
  return aStart < bEnd && bStart < aEnd;
}

/** Each pair of plans that some traveler would have to be at together, earliest first. */
export function planOverlaps(plans: TimedPlan[]): [TimedPlan, TimedPlan][] {
  const sorted = [...plans].sort((a, b) => a.start.getTime() - b.start.getTime() || a.id.localeCompare(b.id));
  return sorted.flatMap((plan, index) =>
    sorted
      .slice(index + 1)
      .filter((other) => overlap(plan, other) && sharePeople(plan, other))
      .map((other): [TimedPlan, TimedPlan] => [plan, other]),
  );
}

const dayOf = (date: Date) => date.toISOString().slice(0, 10);

/** Each night from the first day up to (not including) the last, as "2026-11-28" keys. */
export function nightsBetween(first: Date, last: Date) {
  const nights: string[] = [];
  for (let time = Date.parse(dayOf(first)); time < Date.parse(dayOf(last)); time += DAY_MS) nights.push(dayOf(new Date(time)));
  return nights;
}

export type StayOverlap<T> = { a: T; b: T; nights: string[] };

/** Each pair of stays booked for the same nights, with those nights. */
export function stayOverlaps<T extends { checkIn: Date; checkOut: Date }>(stays: T[]): StayOverlap<T>[] {
  return stays.flatMap((a, index) =>
    stays.slice(index + 1).flatMap((b) => {
      const theirs = new Set(nightsBetween(b.checkIn, b.checkOut));
      const nights = nightsBetween(a.checkIn, a.checkOut).filter((night) => theirs.has(night));
      return nights.length > 0 ? [{ a, b, nights }] : [];
    }),
  );
}

/** Whether someone leaves the day before the trip and arrives on its first day or later, so the trip could start a day earlier. */
export function leavesNightBefore(tripStart: Date, rides: { departAt: Date; arriveAt: Date }[]) {
  const eve = dayOf(new Date(tripStart.getTime() - DAY_MS));
  return rides.some((ride) => dayOf(ride.departAt) === eve && dayOf(ride.arriveAt) >= dayOf(tripStart));
}
