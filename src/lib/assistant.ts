import { z } from "zod";
import type { PackingCategory } from "@/lib/packing-list";
import { ALL_ACTIVITY_KINDS } from "./activity-tags.ts";
import { ACTIVITY_TAGS } from "./constants.ts";

/*
 * The trip assistant ("Ask Storbert"): what it may propose, the checks a proposal must pass, and the
 * "What are we missing?" check, which needs no AI. Pure, so it can be tested; the agent is in
 * assistant-agent.ts and applying a proposal in actions/assistant.ts.
 */

/** Local wall-clock date-time, "2027-03-13T15:00", like the rest of the trip. */
const LocalDateTime = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "YYYY-MM-DDTHH:mm, local time");
const LocalDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD");
const Url = z.string().url().max(2000).refine((url) => /^https?:\/\//i.test(url), "http(s) only");
const Price = z.object({ amount: z.number().positive().max(1_000_000_000), currency: z.string().regex(/^[A-Z]{3}$/) });
const Why = z.string().trim().min(3).max(400).describe("one or two sentences: why this, for this trip");

export const TRANSPORT_MODES = ["TRAIN", "BUS", "FERRY", "CAR", "OTHER"] as const;
export const BUDGET_KINDS = ["FLIGHT", "LODGING", "CAR", "CUSTOM"] as const;

/** The packing list's categories, written out so this file runs without the app (the type keeps them in step). */
const PACKING_CATEGORIES = ["CLOTHES", "TOILETRIES", "ELECTRONICS", "DOCUMENTS", "HEALTH", "ACCESSORIES", "OTHER"] as const satisfies readonly PackingCategory[];

/** What a proposal may take out of a trip. Never a booking, a place, an insurance policy or an expense. */
export const REMOVABLE_KINDS = ["stay", "flight", "transport", "plan", "activity", "task", "budgetRow", "packingItem"] as const;
export type RemovableKind = (typeof REMOVABLE_KINDS)[number];

const Replaces = z.string().max(40).optional().describe("the id of the trip item this takes the place of; leave out when it only adds");

/** One change the assistant may propose. Everything it adds is an idea ("Not booked yet") until someone books it. */
export const AssistantOperation = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("addStay"),
    name: z.string().trim().min(2).max(120).describe("the property's exact name"),
    place: z.string().trim().max(120).optional().describe("town or area"),
    checkIn: LocalDateTime,
    checkOut: LocalDateTime,
    url: Url,
    price: Price.nullable(),
    why: Why,
    replaces: Replaces,
  }),
  z.object({
    op: z.literal("addFlight"),
    airline: z.string().trim().min(2).max(80),
    flightNumber: z.string().trim().regex(/^[A-Z0-9]{2,3}\s?\d{1,4}[A-Z]?$/i),
    fromAirport: z.string().regex(/^[A-Z]{3}$/),
    toAirport: z.string().regex(/^[A-Z]{3}$/),
    departAt: LocalDateTime,
    arriveAt: LocalDateTime,
    url: Url,
    price: Price.nullable(),
    why: Why,
    replaces: Replaces,
  }),
  z.object({
    op: z.literal("addTransport"),
    mode: z.enum(TRANSPORT_MODES).describe("CAR is a rental car, pick-up to drop-off"),
    operator: z.string().trim().max(80).optional(),
    fromName: z.string().trim().min(2).max(120),
    toName: z.string().trim().max(120).optional(),
    departAt: LocalDateTime,
    arriveAt: LocalDateTime,
    url: Url.optional(),
    price: Price.nullable(),
    why: Why,
    replaces: Replaces,
  }),
  z.object({
    op: z.literal("addActivity"),
    destination: z.string().trim().min(1).max(120).describe("the name of one of the trip's destinations, exactly"),
    title: z.string().trim().min(2).max(120),
    date: LocalDate.optional().describe("the day, if it has one"),
    time: z.string().regex(/^\d{2}:\d{2}$/).optional().describe("start time, HH:mm"),
    tags: z.array(z.enum([...ACTIVITY_TAGS, ...ALL_ACTIVITY_KINDS])).optional().describe("one or two that clearly fit, or none. EVENT is something to watch or attend, such as a race, concert or festival; SPORT is something they do themselves. When one of the specific ones fits, such as SPORT_SKI or CITY_MUSEUM, use it instead of its general one"),
    url: Url.optional(),
    price: Price.nullable(),
    why: Why,
    replaces: Replaces,
  }),
  z.object({
    op: z.literal("addDestination"),
    name: z.string().trim().min(2).max(120).describe("a town or area to stop in, as a map would find it"),
    country: z.string().trim().min(2).max(80),
    startDate: LocalDate,
    endDate: LocalDate,
    why: Why,
  }),
  z.object({
    op: z.literal("addTask"),
    title: z.string().trim().min(2).max(120),
    note: z.string().trim().max(400).optional(),
    daysBefore: z.number().int().min(-90).max(365).describe("due this many days before the trip starts; 0 is the first day, and a negative number is a day during the trip (-2 is day 3)"),
    forEveryone: z.boolean().describe("true when every traveler must do it (insurance), false for one person"),
    replaces: Replaces,
  }),
  z.object({
    op: z.literal("addBudgetRow"),
    kind: z.enum(BUDGET_KINDS),
    label: z.string().trim().min(2).max(120),
    amount: z.number().positive().max(1_000_000_000),
    currency: z.string().regex(/^[A-Z]{3}$/),
    note: z.string().trim().max(300).optional(),
    replaces: Replaces,
  }),
  z.object({
    op: z.literal("addPackingItem"),
    name: z.string().trim().min(2).max(80),
    category: z.enum(PACKING_CATEGORIES),
    quantity: z.number().int().min(1).max(99).describe("for each traveler: everyone ticks off their own"),
    replaces: Replaces,
  }),
  z.object({
    op: z.literal("removeItem"),
    item: z.string().max(40).describe("the id of the trip item to take out"),
    why: Why,
  }),
]);
export type AssistantOperation = z.infer<typeof AssistantOperation>;

export const AssistantProposal = z.object({
  summary: z.string().trim().min(3).max(1200).describe("the answer to the traveler, a few sentences"),
  operations: z.array(AssistantOperation).max(20),
});
export type AssistantProposal = z.infer<typeof AssistantProposal>;

/** What a change takes out of the trip, with the name it had when it was suggested. */
const Target = z.object({ kind: z.enum(REMOVABLE_KINDS), id: z.string(), name: z.string() });
export type Target = z.infer<typeof Target>;

/** A change as it's kept: `target` is filled in from the trip, never by the model. */
export const SavedOperation = AssistantOperation.and(z.object({ target: Target.optional() }));
export type SavedOperation = z.infer<typeof SavedOperation>;

type SnapshotPrice = { amount: number; currency: string } | null;

/**
 * What the assistant reads: the trip, with times as local wall-clock strings. An `id` marks something a
 * proposal may replace or remove; it's null for what's booked or has a cost in Money.
 */
export type TripSnapshot = {
  name: string;
  startDate: string;
  endDate: string;
  currency: string;
  travelers: number;
  purpose: string | null;
  destinations: { name: string; startDate: string; endDate: string }[];
  flights: { id: string | null; flightNumber: string; airline: string; fromAirport: string; toAirport: string; departAt: string; arriveAt: string; booked: boolean; price: SnapshotPrice }[];
  stays: { id: string | null; name: string; checkIn: string; checkOut: string; booked: boolean; price: SnapshotPrice }[];
  transports: { id: string | null; mode: string; operator: string | null; fromName: string; toName: string | null; departAt: string; arriveAt: string; booked: boolean; price: SnapshotPrice }[];
  /** Plans added to the schedule by hand: a dinner, a meetup, a ride ("TRANSFER"). */
  plans: { id: string | null; kind: string; title: string; startAt: string }[];
  activities: { id: string | null; title: string; destination: string; startAt: string | null }[];
  tasks: { id: string; title: string; daysBefore: number | null; forEveryone: boolean }[];
  /** The packing list everyone shares. Nobody's own bags are read: answers are seen by the whole trip. */
  sharedPacking: { id: string; name: string; category: string; quantity: number }[];
  budget: { id: string | null; kind: string; label: string; amount: number; currency: string }[];
  /** Expenses so far, added up by category in the trip's currency: no titles, and not who paid. */
  spent: { category: string; amount: number }[];
  insurance: { type: string; startDate: string; endDate: string }[];
  /** Insured for all of the trip's days. */
  travelersInsured: number;
  /** Without a stay on some night others have one. */
  travelersWithoutBed: number;
  weather: { place: string; date: string; minC: number; maxC: number; rainMm: number; condition: string }[];
};

/** What each kind of change may take the place of. */
const REPLACES: Partial<Record<AssistantOperation["op"], RemovableKind[]>> = {
  addStay: ["stay"],
  addFlight: ["flight", "transport", "plan"],
  addTransport: ["transport", "flight", "plan"],
  addActivity: ["activity", "plan"],
  addTask: ["task"],
  addBudgetRow: ["budgetRow"],
  addPackingItem: ["packingItem"],
};

/** Everything in the trip that a proposal may replace or remove. */
export function removableItems(trip: TripSnapshot): Target[] {
  const items: { kind: RemovableKind; id: string | null; name: string }[] = [
    ...trip.stays.map(({ id, name }) => ({ kind: "stay" as const, id, name })),
    ...trip.flights.map((flight) => ({ kind: "flight" as const, id: flight.id, name: `${flight.flightNumber} ${flight.fromAirport} → ${flight.toAirport}`.trim() })),
    ...trip.transports.map((ride) => ({ kind: "transport" as const, id: ride.id, name: ride.toName ? `${ride.fromName} → ${ride.toName}` : ride.fromName })),
    ...trip.plans.map(({ id, title }) => ({ kind: "plan" as const, id, name: title })),
    ...trip.activities.map(({ id, title }) => ({ kind: "activity" as const, id, name: title })),
    ...trip.tasks.map(({ id, title }) => ({ kind: "task" as const, id, name: title })),
    ...trip.budget.map(({ id, label }) => ({ kind: "budgetRow" as const, id, name: label })),
    ...trip.sharedPacking.map(({ id, name }) => ({ kind: "packingItem" as const, id, name })),
  ];
  return items.filter((item): item is Target => item.id !== null);
}

/** The id of the item an operation takes out of the trip, if any. */
const targetId = (op: AssistantOperation) => (op.op === "removeItem" ? op.item : "replaces" in op ? op.replaces : undefined);

/** The operations as they're kept, each with what it takes out. Only for a proposal without problems. */
export function savedOperations(operations: AssistantOperation[], trip: TripSnapshot): SavedOperation[] {
  const items = removableItems(trip);
  return operations.map((op) => {
    const target = items.find((item) => item.id === targetId(op));
    return target ? { ...op, target } : op;
  });
}

/** Everything wrong with a proposal for this trip, change by change. Empty when it's fine. */
export function proposalProblems(operations: AssistantOperation[], trip: TripSnapshot): string[] {
  const items = removableItems(trip);
  const taken = new Set<string>();
  return operations.flatMap((op, index) => {
    const problems = operationProblems(op, trip);
    const id = targetId(op);
    if (id !== undefined) {
      const item = items.find((candidate) => candidate.id === id);
      const allowed = REPLACES[op.op];
      if (!item) problems.push(`"${id}" isn't the id of something that can be replaced or removed. What has no id is booked or has a cost: leave it, and say so in the summary.`);
      else if (allowed && !allowed.includes(item.kind)) problems.push(`${op.op} can't replace a ${item.kind}.`);
      if (taken.has(id)) problems.push(`"${id}" is already replaced or removed by another change.`);
      taken.add(id);
    }
    return problems.map((problem) => `Change ${index + 1} (${op.op}): ${problem}`);
  });
}

const day = (value: string) => value.slice(0, 10);
const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** What's wrong with one operation for this trip, in words the agent can fix. Empty when it's fine. */
export function operationProblems(op: AssistantOperation, trip: TripSnapshot): string[] {
  const problems: string[] = [];
  const inTrip = (date: string, label: string, slack = 0) => {
    if (day(date) < addDays(trip.startDate, -slack) || day(date) > addDays(trip.endDate, slack)) {
      problems.push(`${label} ${day(date)} is outside the trip (${trip.startDate} to ${trip.endDate}).`);
    }
  };
  switch (op.op) {
    case "addStay":
      inTrip(op.checkIn, "Check-in");
      inTrip(op.checkOut, "Check-out");
      if (day(op.checkOut) <= day(op.checkIn)) problems.push("Check-out must be at least a night after check-in.");
      break;
    case "addFlight":
      // A day either side: a flight the night before, or landing the morning after.
      inTrip(op.departAt, "Departure", 1);
      inTrip(op.arriveAt, "Arrival", 1);
      if (op.fromAirport === op.toAirport) problems.push("A flight needs two different airports.");
      break;
    case "addTransport":
      inTrip(op.departAt, "Departure", 1);
      inTrip(op.arriveAt, "Arrival", 1);
      if (op.arriveAt < op.departAt) problems.push("Arrival is before departure.");
      break;
    case "addActivity": {
      const destination = trip.destinations.find((place) => place.name.toLowerCase() === op.destination.toLowerCase());
      if (!destination) problems.push(`"${op.destination}" isn't one of the trip's destinations (${trip.destinations.map((place) => place.name).join(", ") || "none yet"}).`);
      if (op.date) inTrip(op.date, "The activity's day");
      if (op.time && !op.date) problems.push("An activity with a time needs a date.");
      break;
    }
    case "addDestination":
      inTrip(op.startDate, "The first day");
      inTrip(op.endDate, "The last day");
      if (op.endDate < op.startDate) problems.push("The last day is before the first.");
      if (trip.destinations.some((place) => place.name.toLowerCase() === op.name.toLowerCase())) problems.push(`"${op.name}" is already on the trip.`);
      break;
    case "addPackingItem":
      if (trip.sharedPacking.some((item) => item.id !== op.replaces && item.name.toLowerCase() === op.name.toLowerCase())) {
        problems.push(`"${op.name}" is already on the shared packing list.`);
      }
      break;
    case "addTask":
      if (addDays(trip.startDate, -op.daysBefore) > trip.endDate) problems.push(`daysBefore ${op.daysBefore} is after the trip's last day (${trip.endDate}).`);
      break;
    case "addBudgetRow":
    case "removeItem":
      break;
  }
  return problems;
}

/* ----------------------------------------------------------------------------------------------------
 * "What are we missing?" without AI: gaps anyone can see in the trip's own data.
 * -------------------------------------------------------------------------------------------------- */

export type TripGap =
  /** Nights from `from` up to (not including) `to` have no stay. */
  | { kind: "nights"; from: string; to: string }
  /** A flight lands and nothing takes the travelers on from the airport that day. */
  | { kind: "fromAirport"; flight: string; airport: string; date: string }
  /** A flight leaves and nothing gets the travelers to the airport that day. */
  | { kind: "toAirport"; flight: string; airport: string; date: string }
  /** Ideas still not booked with the trip close. */
  | { kind: "unbooked"; count: number; days: number }
  /** Travelers without a stay on nights that others have one. */
  | { kind: "beds"; people: number }
  /** No insurance policy on the trip. */
  | { kind: "insurance" }
  /** Travelers without a policy, or with one that leaves out some of the trip. */
  | { kind: "uninsured"; people: number };

/** Days before the trip from which an unbooked idea is worth a nudge. */
const SOON_DAYS = 30;

export function tripGaps(trip: TripSnapshot, today: string): TripGap[] {
  const gaps: TripGap[] = [];
  if (today > trip.endDate) return gaps;

  // Nights: each date from the first day (or today) to the night before the last, covered by a stay or a night flight.
  let from: string | null = null;
  for (let night = today > trip.startDate ? today : trip.startDate; night < trip.endDate; night = addDays(night, 1)) {
    const covered =
      trip.stays.some((stay) => day(stay.checkIn) <= night && night < day(stay.checkOut)) ||
      trip.flights.some((flight) => day(flight.departAt) === night && day(flight.arriveAt) > night);
    if (!covered && from === null) from = night;
    if (covered && from !== null) {
      gaps.push({ kind: "nights", from, to: night });
      from = null;
    }
  }
  if (from !== null) gaps.push({ kind: "nights", from, to: trip.endDate });
  if (trip.travelersWithoutBed > 0) gaps.push({ kind: "beds", people: trip.travelersWithoutBed });

  // A flight that carries on from where another landed, within a day, is a connection: nobody leaves that airport.
  // Flying straight back where the first one came from is a short visit instead.
  const connects = (first: TripSnapshot["flights"][number], next: TripSnapshot["flights"][number]) => {
    const wait = Date.parse(`${next.departAt.slice(0, 16)}Z`) - Date.parse(`${first.arriveAt.slice(0, 16)}Z`);
    return first !== next && first.toAirport === next.fromAirport && next.toAirport !== first.fromAirport && wait >= 0 && wait <= 86_400_000;
  };

  // Airports: a flight into the trip with no ride on from the airport that day, and the same for leaving.
  const middle = (Date.parse(trip.startDate) + Date.parse(trip.endDate)) / 2;
  const transfers = trip.plans.filter((plan) => plan.kind === "TRANSFER");
  const rideOn = (date: string, after?: string, before?: string) =>
    trip.transports.some((ride) => day(ride.departAt) === date && (!after || ride.departAt >= after) && (!before || ride.departAt <= before)) ||
    transfers.some((ride) => day(ride.startAt) === date && (!after || ride.startAt >= after) && (!before || ride.startAt <= before));
  for (const flight of trip.flights) {
    const outbound = Date.parse(day(flight.departAt)) <= middle;
    if (day(outbound ? flight.arriveAt : flight.departAt) < today) continue;
    const label = `${flight.flightNumber}`.trim() || `${flight.fromAirport} → ${flight.toAirport}`;
    if (outbound && !trip.flights.some((next) => connects(flight, next)) && !rideOn(day(flight.arriveAt), flight.arriveAt)) {
      gaps.push({ kind: "fromAirport", flight: label, airport: flight.toAirport, date: day(flight.arriveAt) });
    }
    if (!outbound && !trip.flights.some((earlier) => connects(earlier, flight)) && !rideOn(day(flight.departAt), undefined, flight.departAt)) {
      gaps.push({ kind: "toAirport", flight: label, airport: flight.fromAirport, date: day(flight.departAt) });
    }
  }

  // Ideas not booked, once the trip is under a month away.
  const daysAway = Math.round((Date.parse(trip.startDate) - Date.parse(today)) / 86_400_000);
  const ideas = [...trip.flights, ...trip.stays, ...trip.transports].filter((item) => !item.booked).length;
  if (ideas > 0 && daysAway <= SOON_DAYS && daysAway >= 0) gaps.push({ kind: "unbooked", count: ideas, days: daysAway });

  if (today > trip.startDate) return gaps;
  if (trip.insurance.length === 0) gaps.push({ kind: "insurance" });
  else if (trip.travelersInsured < trip.travelers) gaps.push({ kind: "uninsured", people: trip.travelers - trip.travelersInsured });
  return gaps;
}
