/*
 * What a finished trip looks back on: its days with what was on them, and how much of each there was.
 * Pure, so it can be tested; the page is in components/ended-trip.tsx.
 */

const DAY = 86_400_000;

export type RecapThing = {
  id: string;
  title: string;
  at: Date;
  allDay: boolean;
  /** Flights and rides may leave the evening before the trip starts, or land home the day after it ends. */
  travel: boolean;
};

const midnight = (date: Date) => Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

/** The trip's days that had something on them, in order, each with its things by time and all-day ones first. */
export function recapDays<T extends RecapThing>(things: T[], startDate: Date, endDate: Date): { date: Date; things: T[] }[] {
  const start = midnight(startDate);
  const end = midnight(endDate);
  const days = new Map<number, T[]>();
  for (const thing of things) {
    const day = midnight(thing.at);
    const slack = thing.travel ? DAY : 0;
    // Left behind when the trip got shorter, so it isn't something they did.
    if (day < start - slack || day > end + slack) continue;
    days.set(day, [...(days.get(day) ?? []), thing]);
  }
  return [...days.entries()]
    .sort(([a], [b]) => a - b)
    .map(([day, list]) => ({
      date: new Date(day),
      things: list.sort((a, b) => Number(b.allDay) - Number(a.allDay) || a.at.getTime() - b.at.getTime()),
    }));
}

/** Skiing on five days is one activity, so repeats count once. */
export function countDifferent(titles: string[]) {
  return new Set(titles.map((title) => title.trim().toLowerCase())).size;
}
