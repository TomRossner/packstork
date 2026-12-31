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

const sharePeople = (a: { people: string[] }, b: { people: string[] }) =>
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

type Bed = { checkIn: Date; checkOut: Date; people: string[] };

/** Each pair of stays some traveler has for the same nights, with those nights. */
export function stayOverlaps<T extends Bed>(stays: T[]): StayOverlap<T>[] {
  return stays.flatMap((a, index) =>
    stays.slice(index + 1).flatMap((b) => {
      if (!sharePeople(a, b)) return [];
      const theirs = new Set(nightsBetween(b.checkIn, b.checkOut));
      const nights = nightsBetween(a.checkIn, a.checkOut).filter((night) => theirs.has(night));
      return nights.length > 0 ? [{ a, b, nights }] : [];
    }),
  );
}

export type MissingBeds = {
  /** Nights nobody has a stay or is on the way. */
  nobody: string[];
  /** Nights some have a stay and these people don't; those missing the same nights together. */
  some: { people: string[]; nights: string[] }[];
};

/**
 * The nights without a bed. For a night only some have one, a person isn't missing one while they're on the
 * way, before the ride that brings them arrives or once the one that takes them home has left. A ride with
 * someone who had a bed the night before, or has one after, only moves the group along.
 */
export function missingBeds(
  nights: string[],
  memberIds: string[],
  stays: Bed[],
  rides: { departAt: Date; arriveAt: Date; people: string[] }[],
): MissingBeds {
  const isFor = (people: string[], id: string) => people.length === 0 || people.includes(id);
  const beds = stays.map((stay) => ({ people: stay.people, nights: new Set(nightsBetween(stay.checkIn, stay.checkOut)) }));
  const onTheWay = rides.map((ride) => ({ people: ride.people, nights: new Set(nightsBetween(ride.departAt, ride.arriveAt)) }));
  const nobody = nights.filter((night) => ![...beds, ...onTheWay].some((one) => one.nights.has(night)));

  const byTime = [...rides].sort((a, b) => a.departAt.getTime() - b.departAt.getTime());
  const slept = (ride: { people: string[] }, night: string) =>
    beds.some((bed) => bed.nights.has(night) && memberIds.some((id) => isFor(ride.people, id) && isFor(bed.people, id)));
  const groups = new Map<string, { people: string[]; nights: string[] }>();
  for (const id of memberIds) {
    const mine = byTime.filter((ride) => isFor(ride.people, id));
    const first = mine[0];
    const last = mine.at(-1);
    const arrives = first && !slept(first, dayOf(new Date(first.departAt.getTime() - DAY_MS))) ? dayOf(first.arriveAt) : null;
    const leaves = last && !(arrives && last === first) && !slept(last, dayOf(last.arriveAt)) ? dayOf(last.departAt) : null;
    const missing = nights.filter((night) => {
      const taken = beds.filter((bed) => bed.nights.has(night));
      if (taken.length === 0 || taken.some((bed) => isFor(bed.people, id))) return false;
      if (onTheWay.some((ride) => isFor(ride.people, id) && ride.nights.has(night))) return false;
      return !(arrives && night < arrives) && !(leaves && mine.length > 1 && night >= leaves);
    });
    if (missing.length === 0) continue;
    const key = missing.join();
    const group = groups.get(key);
    if (group) group.people.push(id);
    else groups.set(key, { people: [id], nights: missing });
  }
  return { nobody, some: [...groups.values()] };
}

/** Whether someone leaves the day before the trip and arrives on its first day or later, so the trip could start a day earlier. */
export function leavesNightBefore(tripStart: Date, rides: { departAt: Date; arriveAt: Date }[]) {
  const eve = dayOf(new Date(tripStart.getTime() - DAY_MS));
  return rides.some((ride) => dayOf(ride.departAt) === eve && dayOf(ride.arriveAt) >= dayOf(tripStart));
}
