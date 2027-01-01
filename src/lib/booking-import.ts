import { z } from "zod";
import { FILE_KINDS } from "./file-kinds.ts";
import { airportCodeOf, normalizeFlightNumber, normalizeSeats } from "./flight-lookup.ts";

/*
 * Turning what the AI read in a booking confirmation into the plan form's own fields, and finding what the
 * trip already has of it. No database or AI here, so the rules can be tested.
 */

/** Bookings taken from one confirmation. A long multi-city trip has about this many. */
export const MAX_BOOKINGS = 10;
/** Bookings a new trip can start with, from all its confirmations. */
export const MAX_TRIP_BOOKINGS = 20;
/** Characters of a pasted email that are read. */
export const MAX_PASTE = 30_000;

export const BOOKING_KINDS = ["FLIGHT", "STAY", "TRAIN", "BUS", "FERRY", "CAR", "OTHER"] as const;
type ReadKind = (typeof BOOKING_KINDS)[number];

const text = z.string().nullable();
export const BookingReading = z.object({
  fileKind: z.enum(FILE_KINDS).nullable(),
  bookings: z.array(
    z.object({
      kind: z.enum(BOOKING_KINDS),
      company: text,
      number: text,
      from: text,
      to: text,
      fromTerminal: text,
      toTerminal: text,
      start: text,
      end: text,
      name: text,
      address: text,
      confirmation: text,
      seats: text,
      people: z.array(z.string()),
      price: z.number().nullable(),
      currency: text,
      place: text,
      country: text,
    }),
  ),
});
export type RawBooking = z.infer<typeof BookingReading>["bookings"][number];

export type ImportKind = "FLIGHT" | "STAY" | "TRANSIT";
export type ImportedBooking = {
  kind: ImportKind;
  /** The plan form's fields, by name. */
  fields: Record<string, string>;
  /** Names printed on the booking. */
  people: string[];
  /** The city it's in, or takes the traveler to, in their language. */
  place: string;
  /** That place's country code, or empty. */
  country: string;
};

const line = (value: string | null, max: number) => (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);

/** "2027-07-10T15:00" or, when only the day was printed, "2027-07-10". Empty for anything else. */
function cleanMoment(value: string | null) {
  const match = /^(\d{4}-\d{2}-\d{2})(?:[T ]([01]\d|2[0-3]):([0-5]\d))?/.exec(value?.trim() ?? "");
  if (!match) return "";
  const day = new Date(`${match[1]}T00:00:00Z`);
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== match[1]) return "";
  return match[2] ? `${match[1]}T${match[2]}:${match[3]}` : match[1];
}

function cleanBooking(raw: RawBooking, currencies: readonly string[]): ImportedBooking | null {
  const start = cleanMoment(raw.start);
  const end = cleanMoment(raw.end);
  const currency = line(raw.currency, 3).toUpperCase();
  const priced = raw.price !== null && Number.isFinite(raw.price) && raw.price > 0 && raw.price < 1e9 && currencies.includes(currency);
  const shared: Record<string, string> = {
    confirmation: line(raw.confirmation, 80),
    amount: priced ? String(Math.round(raw.price! * 100) / 100) : "",
    currency: priced ? currency : "",
  };
  const people = raw.people.map((name) => line(name, 120)).filter(Boolean).slice(0, 20);
  const code = line(raw.country, 3).toUpperCase();
  const where = { place: line(raw.place, 60), country: /^[A-Z]{2}$/.test(code) ? code : "" };

  if (raw.kind === "STAY") {
    const name = line(raw.name ?? raw.company, 200);
    if (!name && !start) return null;
    return { kind: "STAY", people, ...where, fields: { ...shared, name, address: line(raw.address, 300), checkIn: start, checkOut: end } };
  }
  if (raw.kind === "FLIGHT") {
    const flightNumber = normalizeFlightNumber(raw.number ?? "") ?? line(raw.number, 12);
    if (!flightNumber && !start) return null;
    const airport = (value: string | null) => {
      const code = airportCodeOf(line(value, 80));
      return /^[A-Z]{3}$/.test(code) ? code : "";
    };
    const seats = normalizeSeats(raw.seats ?? "");
    return {
      kind: "FLIGHT",
      people,
      ...where,
      fields: {
        ...shared,
        airline: line(raw.company, 80),
        flightNumber,
        fromAirport: airport(raw.from),
        toAirport: airport(raw.to),
        fromTerminal: line(raw.fromTerminal, 20),
        toTerminal: line(raw.toTerminal, 20),
        departAt: start,
        arriveAt: end,
        seats: "seats" in seats ? (seats.seats ?? "") : "",
      },
    };
  }
  const placeName = line(raw.from, 200);
  if (!placeName && !start) return null;
  return {
    kind: "TRANSIT",
    people,
    ...where,
    fields: {
      ...shared,
      mode: raw.kind,
      operator: line(raw.company, 80),
      number: line(raw.number, 40),
      placeName,
      toName: line(raw.to, 200),
      departAt: start,
      arriveAt: end,
      seats: raw.kind === "CAR" ? "" : line(raw.seats, 80),
    },
  };
}

/** The bookings worth showing: tidied, without repeats, in order of time. */
export function cleanBookings(raw: RawBooking[], currencies: readonly string[]) {
  const bookings: ImportedBooking[] = [];
  for (const one of raw) {
    const booking = cleanBooking(one, currencies);
    if (!booking) continue;
    const { fields } = booking;
    // A confirmation often prints the same flight twice, or once for each passenger.
    const first = bookings.find((other) => keyOf(other) === keyOf(booking));
    if (first) {
      first.people = [...new Set([...first.people, ...booking.people])];
      if (booking.kind === "FLIGHT") {
        const seats = normalizeSeats(`${first.fields.seats} ${fields.seats}`);
        if ("seats" in seats) first.fields.seats = seats.seats ?? "";
      }
      if (!first.fields.amount) Object.assign(first.fields, { amount: fields.amount, currency: fields.currency });
      continue;
    }
    bookings.push(booking);
  }
  return bookings.sort((a, b) => startOf(a.fields).localeCompare(startOf(b.fields))).slice(0, MAX_BOOKINGS);
}

function keyOf({ kind, fields }: Pick<ImportedBooking, "kind" | "fields">) {
  return [kind, fields.flightNumber ?? fields.name ?? `${fields.mode} ${fields.number} ${fields.placeName}`, startOf(fields)].join("|").toLowerCase();
}

export const startOf = (fields: Record<string, string>) => fields.checkIn ?? fields.departAt ?? "";
export const endOf = (fields: Record<string, string>) => fields.checkOut ?? fields.arriveAt ?? "";

const timed = (value: string | undefined) => (value?.length ?? 0) >= 16;

/** Whether the form can't be saved yet because the confirmation didn't say everything. */
export function needsDetails(kind: ImportKind, fields: Record<string, string>) {
  // A stay can be saved without its times, but not without its days.
  if (kind === "STAY") return !fields.name || !startOf(fields) || !endOf(fields);
  if (!timed(startOf(fields)) || !timed(endOf(fields))) return true;
  if (kind === "FLIGHT") return !fields.airline || !fields.flightNumber || !fields.fromAirport || !fields.toAirport;
  return !fields.placeName;
}

/** What a trip already has, in the fields that tell bookings apart. */
export type SavedBooking = {
  kind: ImportKind;
  id: string;
  idea: boolean;
  /** How it's named on its card. */
  label: string;
  start: string;
  end: string;
  /** A flight's number, a stay's name, or a train's number. */
  name: string;
  /** Airports of a flight, or how a transport travels. */
  route: string;
};

/** Letters and digits only, in any script, so "Hôtel  Le-Nord" and "hotel le nord" match. */
const plain = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toLowerCase();

const sameName = (a: string, b: string) => {
  const [one, two] = [plain(a), plain(b)];
  return one !== "" && two !== "" && (one === two || (Math.min(one.length, two.length) >= 5 && (one.includes(two) || two.includes(one))));
};

export type BookingMatch =
  /** Already booked on this trip. */
  | { status: "booked" }
  /** An idea this booking is for. `sure` when it's plainly the same one, not only at the same time. */
  | { status: "idea"; id: string; label: string; sure: boolean };

/** For each booking, what the trip already has of it. One idea is offered to one booking at most. */
export function matchBookings(bookings: ImportedBooking[], saved: SavedBooking[]): (BookingMatch | null)[] {
  const taken = new Set<string>();
  const matches: (BookingMatch | null)[] = bookings.map(() => null);
  const isSame = ({ kind, fields }: ImportedBooking, one: SavedBooking) => {
    const day = startOf(fields).slice(0, 10);
    if (one.kind !== kind || !day || one.start.slice(0, 10) !== day) return false;
    if (kind === "STAY") return sameName(fields.name, one.name);
    if (kind === "FLIGHT") return one.name !== "" && (normalizeFlightNumber(one.name) ?? one.name) === fields.flightNumber;
    return one.route === fields.mode && (fields.number ? plain(fields.number) === plain(one.name) : one.start === fields.departAt);
  };
  const isClose = ({ kind, fields }: ImportedBooking, one: SavedBooking): "sure" | "maybe" | null => {
    if (one.kind !== kind) return null;
    const [start, end] = [startOf(fields).slice(0, 10), endOf(fields).slice(0, 10)];
    const [ideaStart, ideaEnd] = [one.start.slice(0, 10), one.end.slice(0, 10)];
    if (!start) return null;
    if (kind === "STAY") {
      if (start === ideaStart && end === ideaEnd) return "sure";
      const overlaps = start < ideaEnd && (end || start) > ideaStart;
      return overlaps ? (sameName(fields.name, one.name) ? "sure" : "maybe") : null;
    }
    if (start !== ideaStart) return null;
    if (kind === "FLIGHT") return one.route === `${fields.fromAirport}-${fields.toAirport}` ? "sure" : null;
    return one.route === fields.mode ? "maybe" : null;
  };

  // Plain matches first, so a loose one can't take an idea that is exactly another booking's.
  bookings.forEach((booking, index) => {
    const same = saved.filter((one) => isSame(booking, one));
    const idea = same.find((one) => one.idea && !taken.has(one.id));
    if (same.some((one) => !one.idea)) matches[index] = { status: "booked" };
    else if (idea) {
      taken.add(idea.id);
      matches[index] = { status: "idea", id: idea.id, label: idea.label, sure: true };
    }
  });
  for (const wanted of ["sure", "maybe"] as const) {
    bookings.forEach((booking, index) => {
      if (matches[index]) return;
      const idea = saved.find((one) => one.idea && !taken.has(one.id) && isClose(booking, one) === wanted);
      if (!idea) return;
      taken.add(idea.id);
      matches[index] = { status: "idea", id: idea.id, label: idea.label, sure: wanted === "sure" };
    });
  }
  return matches;
}

/**
 * The travelers named on a booking: "ROSSNER/TOM MR" is Tom Rossner. Null when no name matches, so the form
 * keeps its usual choice of everyone.
 */
export function travelersOn(people: string[], members: { id: string; name: string }[]) {
  const words = (name: string) =>
    name
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .split(/[^\p{L}]+/u)
      .filter((word) => word.length > 1);
  const printed = people.map((name) => new Set(words(name)));
  const matched = members.filter(({ name }) => {
    const parts = words(name);
    return parts.length > 0 && printed.some((set) => parts.every((part) => set.has(part)));
  });
  return matched.length > 0 ? matched.map(({ id }) => id) : null;
}

/** What several confirmations gave, without the bookings that are in more than one of them. */
export function newBookings<Booking extends { kind: ImportKind; fields: Record<string, string>; match: BookingMatch | null }>(known: Booking[], found: Booking[]) {
  const added: Booking[] = [];
  for (const booking of found) {
    const others = [...known, ...added];
    if (others.some((other) => keyOf(other) === keyOf(booking))) continue;
    // Each confirmation is matched on its own, so two of them can point at the same idea.
    const { match } = booking;
    const taken = match?.status === "idea" && others.some((other) => other.match?.status === "idea" && other.match.id === match.id);
    added.push(taken ? { ...booking, match: null } : booking);
  }
  return added;
}

export type TripBooking = {
  kind: ImportKind;
  fields: Record<string, string>;
  place: string;
  country: string;
  /** Where a flight leaves from, or empty. */
  fromCountry: string;
};

const HOUR_MS = 60 * 60 * 1000;
const at = (value: string) => Date.parse(`${value.length === 10 ? `${value}T12:00` : value}:00Z`);

/**
 * The trip some bookings add up to: its days, countries and main place. `end` is empty when only the way there
 * is booked, since nothing says when the traveler comes back.
 */
export function tripFromBookings(all: TripBooking[]) {
  const bookings = all.filter(({ fields }) => startOf(fields)).sort((a, b) => startOf(a.fields).localeCompare(startOf(b.fields)));
  if (bookings.length === 0) return null;
  const legs = bookings.filter(({ kind, fields }) => kind !== "STAY" && fields.mode !== "CAR");
  const home = legs[0]?.fromCountry ?? "";

  const visits: { place: string; country: string; nights: number }[] = bookings
    .filter(({ kind }) => kind === "STAY")
    .map(({ place, country, fields }) => ({ place, country, nights: Math.max(0, (at(endOf(fields) || startOf(fields)) - at(startOf(fields))) / HOUR_MS / 24) }));
  legs.forEach((leg, index) => {
    const next = legs[index + 1];
    const wait = next ? (at(startOf(next.fields)) - at(endOf(leg.fields) || startOf(leg.fields))) / HOUR_MS : null;
    const sameAirport = leg.kind === "FLIGHT" && next?.kind === "FLIGHT" && leg.fields.toAirport === next.fields.fromAirport;
    // Changing planes or trains isn't a visit.
    if (wait !== null && wait < (sameAirport ? 24 : 6)) return;
    visits.push({ place: leg.place, country: leg.country, nights: (wait ?? 0) / 24 });
  });

  // Landing back home isn't a visit either, unless the whole trip is within one country.
  const abroad = visits.filter(({ country }) => country && country !== home);
  const counted = abroad.length > 0 ? abroad : visits;
  const longest = counted.filter(({ place }) => place).reduce<(typeof visits)[number] | null>((best, visit) => (best && best.nights >= visit.nights ? best : visit), null);

  const [first, last] = [legs[0], legs.at(-1)];
  const back =
    legs.length > 1 &&
    (last!.kind === "FLIGHT"
      ? last!.fields.toAirport === first.fields.fromAirport || (abroad.length > 0 && home !== "" && last!.country === home)
      : last!.fields.toName !== "" && last!.fields.toName === first.fields.placeName);
  const endKnown = back || bookings.some(({ kind, fields }) => (kind === "STAY" || fields.mode === "CAR") && endOf(fields));
  const days = bookings.flatMap(({ fields }) => [startOf(fields), endOf(fields)]).filter(Boolean).map((value) => value.slice(0, 10)).sort();
  return {
    start: startOf(bookings[0].fields).slice(0, 10),
    end: endKnown ? days.at(-1)! : "",
    countries: [...new Set(counted.map(({ country }) => country).filter(Boolean))],
    place: longest?.place ?? "",
  };
}
