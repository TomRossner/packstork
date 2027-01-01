/*
 * The order of one day's plans, the same on every page that lists a day. It goes by when things happen and, for
 * checking in and out, by where: you check in once a ride has brought you there, and check out before one takes
 * you away. Nothing here knows about kinds of trips. No imports, so it is unit-tested (day-order.test.ts).
 */

/** A place as far as it's known: what it's called, and where it is. */
export type Spot = { names?: (string | null | undefined)[]; lat?: number | null; lng?: number | null };

export type DayPlan = {
  at: Date;
  end?: Date | null;
  allDay?: boolean;
  /** Nobody set a time; `at` only says the day. */
  noTime?: boolean;
  /** Something that takes people from one place to another. A rental car is only picked up: where it goes isn't known. */
  ride?: { from?: Spot; to?: Spot; pickUp?: boolean };
  /** Checking in to or out of a place to sleep. `area` is the town or stop it belongs to. */
  stay?: { way: "in" | "out"; spot: Spot; area?: string | null };
  /** Who it's for. Empty or missing means everyone. */
  who?: string[];
};

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
/** Without a time, people are taken to check out in the morning and to check in before the evening. */
const LEAVE_BY = 11;
const EVENING = 18;
/** How near counts as there, and how far can't be the same place whatever it's called. */
const THERE_KM = 3;
const ELSEWHERE_KM = 60;
/** A car picked up this soon after landing is part of getting there. */
const ON_THE_WAY = 3 * HOUR;

/** "Val-Claret" and "VAL CLARET" are one place: lower case, without accents, and with spaces for punctuation. */
const plain = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** Scripts written without spaces between words. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;

/** Whether one name has the other in it, as whole words: "Tignes Val Claret" and "Val-Claret". */
function sameName(a: string, b: string) {
  const [short, long] = [plain(a), plain(b)].sort((x, y) => x.length - y.length);
  if (UNSPACED.test(short)) return short.length >= 2 && long.includes(short);
  return short.length >= 3 && ` ${long} `.includes(` ${short} `);
}

function km(a?: Spot, b?: Spot) {
  if (a?.lat == null || a.lng == null || b?.lat == null || b.lng == null) return null;
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12_742 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Whether a ride's end is at the stay or, with `area`, in its town. */
function isAt(end: Spot | undefined, stay: NonNullable<DayPlan["stay"]>, area = true) {
  if (!end) return false;
  const far = km(end, stay.spot);
  if (far !== null && far <= THERE_KM) return true;
  if (far !== null && far > ELSEWHERE_KM) return false;
  const names = [...(stay.spot.names ?? []), ...(area ? [stay.area] : [])];
  return (end.names ?? []).some((name) => name && names.some((other) => other && sameName(name, other)));
}

/** Whether a ride ends nearer to the stay than it began (1), or further from it (-1). 0 when that isn't known. */
function heading({ from, to }: NonNullable<DayPlan["ride"]>, stay: NonNullable<DayPlan["stay"]>) {
  const [before, after] = [km(from, stay.spot), km(to, stay.spot)];
  return before === null || after === null ? 0 : Math.sign(before - after);
}

/** When a ride is over, on a clock that can go back: a flight west may land "before" it left. */
const over = (plan: DayPlan) => Math.max(plan.at.getTime(), plan.end?.getTime() ?? 0);

/** Until when the day's rides are still getting people to the stay, or null when none is known to. */
function arrival(stay: NonNullable<DayPlan["stay"]>, rides: DayPlan[], noTime: boolean): number | null {
  let there: number | null = null;
  for (const plan of rides) {
    const ride = plan.ride!;
    if (ride.pickUp) {
      if (noTime && there !== null && plan.at.getTime() - there <= ON_THE_WAY && !isAt(ride.from, stay, false)) there = Math.max(there, plan.at.getTime());
      continue;
    }
    // Once there, a ride from the door or to somewhere further off is an outing, and the ride back isn't an arrival.
    const closer = heading(ride, stay);
    if (there !== null && (isAt(ride.from, stay, false) || (closer < 0 && !isAt(ride.to, stay)))) break;
    if (isAt(ride.to, stay) || closer > 0) there = Math.max(there ?? 0, over(plan));
  }
  if (there !== null || !noTime) return there;
  // Nothing says where the rides go: take them as the way there, unless they set out from it or go further off.
  const maybe = rides.filter(({ ride }) => !isAt(ride!.from, stay, false) && heading(ride!, stay) >= 0);
  return maybe.length > 0 ? Math.max(...maybe.map((plan) => (plan.ride!.pickUp ? plan.at.getTime() : over(plan)))) : null;
}

/** When the ride that takes people away from the stay for good leaves, or null when none is known to. */
function departure(stay: NonNullable<DayPlan["stay"]>, rides: DayPlan[], noTime: boolean): number | null {
  const real = rides.filter(({ ride }) => !ride!.pickUp);
  const back = real.findLastIndex(({ ride }) => isAt(ride!.to, stay, false));
  const away = real.slice(back + 1);
  const leaving = away.find(({ ride }) => isAt(ride!.from, stay) || heading(ride!, stay) < 0) ?? (noTime ? away[0] : undefined);
  return leaving ? leaving.at.getTime() : null;
}

/**
 * One day's plans in order: all-day ones first, then by time. Checking in comes after the ride that gets people
 * there, even when the place opens its rooms earlier, and checking out before the ride that takes them away;
 * `moved` marks those, whose time is then only the earliest or latest one. Without a time, check-in comes after
 * that ride and the day's plans but before the evening's, and check-out in the morning.
 */
export function orderDay<T>(things: T[], planOf: (thing: T) => DayPlan): { thing: T; moved: boolean }[] {
  const plans = things.map((thing) => ({ thing, plan: planOf(thing) }));
  const allRides = plans
    .map(({ plan }) => plan)
    .filter((plan) => plan.ride)
    .sort((a, b) => a.at.getTime() - b.at.getTime());

  return plans
    .map(({ thing, plan }) => {
      const own = plan.at.getTime();
      if (!plan.stay) return { thing, moved: false, key: plan.allDay ? -Infinity : own, rank: plan.ride ? 0 : 1 };
      const noTime = Boolean(plan.noTime);
      const day = Math.floor(own / (24 * HOUR)) * 24 * HOUR;
      const together = (other: DayPlan) => !plan.who?.length || !other.who?.length || other.who.some((id) => plan.who!.includes(id));
      const rides = allRides.filter(together);
      if (plan.stay.way === "in") {
        const there = arrival(plan.stay, rides, noTime);
        // A minute before the evening, so what starts at six comes after it.
        const usual = noTime ? day + EVENING * HOUR - MINUTE : own;
        return { thing, moved: !noTime && there !== null && there > own, key: Math.max(usual, there ?? 0), rank: 2 };
      }
      const leaves = departure(plan.stay, rides, noTime);
      const usual = noTime ? day + LEAVE_BY * HOUR : own;
      return { thing, moved: !noTime && leaves !== null && leaves < own, key: Math.min(usual, leaves ?? Infinity), rank: -1 };
    })
    .sort((a, b) => (a.key === b.key ? a.rank - b.rank : a.key - b.key))
    .map(({ thing, moved }) => ({ thing, moved }));
}

/** The hours a stay without times is saved with, so that it still has its days and nights. */
const USUAL_IN = "15:00";
const USUAL_OUT = "11:00";

/**
 * A stay's two ends from a form, each "2027-03-13T15:00" or, without a time, "2027-03-13": as moments to save, and
 * whether a time was set. Null when a day is missing or isn't one.
 */
export function readStayTimes(checkIn: string, checkOut: string) {
  const read = (value: string) => /^(\d{4}-\d{2}-\d{2})(?:T((?:[01]\d|2[0-3]):[0-5]\d))?$/.exec(value.trim().slice(0, 16));
  const [from, to] = [read(checkIn), read(checkOut)];
  if (!from || !to) return null;
  const moment = (day: string, time: string) => new Date(`${day}T${time}:00Z`);
  let start = moment(from[1], from[2] ?? USUAL_IN);
  let end = moment(to[1], to[2] ?? USUAL_OUT);
  const isDay = (date: Date, day: string) => !Number.isNaN(date.getTime()) && date.toISOString().startsWith(day);
  if (!isDay(start, from[1]) || !isDay(end, to[1])) return null;
  // In and out on one day: the time nobody set gives way to the one that was.
  if (from[1] === to[1] && end <= start) {
    if (!to[2]) end = moment(to[1], "23:59");
    else if (!from[2]) start = moment(from[1], "00:00");
  }
  return { checkIn: start, checkOut: end, checkInTimed: Boolean(from[2]), checkOutTimed: Boolean(to[2]) };
}

/** A stay's end the way forms take it: with its time only when one was set. */
export const stayMoment = (date: Date, timed: boolean) => date.toISOString().slice(0, timed ? 16 : 10);
