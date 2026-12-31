import assert from "node:assert/strict";
import test from "node:test";
import { AssistantProposal, operationProblems, proposalProblems, removableItems, SavedOperation, savedOperations, tripGaps, type TripSnapshot } from "./assistant.ts";

const trip: TripSnapshot = {
  name: "Tignes week",
  startDate: "2027-03-13",
  endDate: "2027-03-20",
  currency: "EUR",
  travelers: 2,
  purpose: "ski",
  destinations: [{ name: "Tignes", startDate: "2027-03-13", endDate: "2027-03-20" }],
  flights: [
    { id: null, price: null, flightNumber: "LY345", airline: "El Al", fromAirport: "TLV", toAirport: "GVA", departAt: "2027-03-13T05:50", arriveAt: "2027-03-13T09:25", booked: true },
    { id: "f2", price: null, flightNumber: "LY346", airline: "El Al", fromAirport: "GVA", toAirport: "TLV", departAt: "2027-03-20T10:25", arriveAt: "2027-03-20T15:30", booked: false },
  ],
  stays: [{ id: null, price: { amount: 900, currency: "EUR" }, name: "Résidence Le Lac", checkIn: "2027-03-13T16:00", checkOut: "2027-03-17T10:00", booked: true }],
  transports: [{ id: null, price: null, mode: "BUS", operator: "Alpine Fleet", fromName: "Geneva Airport", toName: "Tignes", departAt: "2027-03-13T11:00", arriveAt: "2027-03-13T14:00", booked: true }],
  plans: [],
  activities: [],
  tasks: [],
  sharedPacking: [],
  budget: [],
  spent: [],
  insurance: [],
  travelersInsured: 0,
  travelersWithoutBed: 0,
  weather: [],
};

test("what are we missing: uncovered nights, a ride to the airport, unbooked ideas, insurance", () => {
  const gaps = tripGaps(trip, "2027-02-20");
  assert.deepEqual(gaps, [
    { kind: "nights", from: "2027-03-17", to: "2027-03-20" },
    { kind: "toAirport", flight: "LY346", airport: "GVA", date: "2027-03-20" },
    { kind: "unbooked", count: 1, days: 21 },
    { kind: "insurance" },
  ]);
  // Far from the trip, an unbooked idea isn't a gap yet; after the trip nothing is.
  assert.ok(!tripGaps(trip, "2026-12-20").some((gap) => gap.kind === "unbooked"));
  assert.deepEqual(tripGaps(trip, "2027-04-01"), []);
});

test("some without insurance or a bed is a gap too, and what's behind the group isn't", () => {
  const some = { ...trip, insurance: [{ type: "TRAVEL", startDate: "2027-03-13", endDate: "2027-03-20" }], travelersInsured: 1, travelersWithoutBed: 1 };
  const kinds = tripGaps(some, "2026-12-20").map((gap) => gap.kind);
  assert.deepEqual(kinds, ["nights", "beds", "toAirport", "uninsured"]);
  assert.ok(!tripGaps({ ...some, travelersInsured: 2 }, "2026-12-20").some((gap) => gap.kind === "uninsured" || gap.kind === "insurance"));
  // On the 18th, the night of the 17th is over.
  assert.deepEqual(tripGaps(trip, "2027-03-18")[0], { kind: "nights", from: "2027-03-18", to: "2027-03-20" });
});

test("a to-do can be due during the trip, not after it", () => {
  const task = (daysBefore: number) => ({ op: "addTask" as const, title: "Book the museum", daysBefore, forEveryone: false });
  assert.deepEqual(operationProblems(task(-2), trip), []);
  assert.equal(operationProblems(task(-30), trip).length, 1);
});

test("a ride counts only after landing, and a night flight covers its night", () => {
  const late = { ...trip, transports: [{ ...trip.transports[0], departAt: "2027-03-13T08:00" }] };
  assert.ok(tripGaps(late, "2026-12-20").some((gap) => gap.kind === "fromAirport"));
  const overnight = {
    ...trip,
    stays: [{ ...trip.stays[0], checkOut: "2027-03-19T10:00" }],
    flights: [trip.flights[0], { ...trip.flights[1], departAt: "2027-03-19T23:30", arriveAt: "2027-03-20T04:30" }],
  };
  assert.ok(!tripGaps(overnight, "2026-12-20").some((gap) => gap.kind === "nights"));
});

test("a layover is not an airport to get to or from", () => {
  const leg = (flightNumber: string, fromAirport: string, toAirport: string, departAt: string, arriveAt: string) => ({ ...trip.flights[0], flightNumber, fromAirport, toAirport, departAt, arriveAt });
  const oneStop = {
    ...trip,
    transports: [],
    plans: [],
    flights: [
      leg("LH1", "TLV", "FRA", "2027-03-13T06:00", "2027-03-13T09:30"),
      leg("LH2", "FRA", "GVA", "2027-03-13T11:00", "2027-03-13T12:10"),
      leg("LH3", "GVA", "FRA", "2027-03-20T10:00", "2027-03-20T11:10"),
      leg("LH4", "FRA", "TLV", "2027-03-20T13:00", "2027-03-20T18:00"),
    ],
  };
  const airports = tripGaps(oneStop, "2026-12-20").flatMap((gap) => ("airport" in gap ? [`${gap.kind} ${gap.airport}`] : []));
  assert.deepEqual(airports, ["fromAirport GVA", "toAirport GVA"]);
  // There and back the same day is a visit, not a connection.
  const dayTrip = { ...oneStop, flights: [leg("LY1", "TLV", "LCA", "2027-03-13T06:00", "2027-03-13T07:00"), leg("LY2", "LCA", "TLV", "2027-03-13T20:00", "2027-03-13T21:00")] };
  assert.ok(tripGaps(dayTrip, "2026-12-20").some((gap) => gap.kind === "fromAirport" && gap.airport === "LCA"));
});

test("a proposal's changes must fit the trip", () => {
  const proposal = AssistantProposal.parse({
    summary: "Two more nights in Tignes and a ride back to Geneva.",
    operations: [
      { op: "addStay", name: "Hôtel Le Lévanna", checkIn: "2027-03-17T16:00", checkOut: "2027-03-20T10:00", url: "https://www.booking.com/hotel/fr/levanna.html", price: { amount: 690, currency: "EUR" }, why: "Same village, three nights." },
      { op: "addActivity", destination: "Val Thorens", title: "Snowshoe walk", date: "2027-03-18", tags: ["SPORT"], price: null, why: "A rest day." },
      { op: "addStay", name: "Chalet", checkIn: "2027-03-21T16:00", checkOut: "2027-03-21T10:00", url: "https://example.com", price: null, why: "Wrong dates." },
    ],
  });
  assert.deepEqual(operationProblems(proposal.operations[0], trip), []);
  assert.match(operationProblems(proposal.operations[1], trip).join(" "), /isn't one of the trip's destinations/);
  assert.equal(operationProblems(proposal.operations[2], trip).length, 3);
  assert.throws(() => AssistantProposal.parse({ summary: "x".repeat(20), operations: [{ op: "addStay", name: "A", url: "javascript:alert(1)" }] }));
});

const full: TripSnapshot = {
  ...trip,
  stays: [...trip.stays, { id: "s2", name: "Hotel Levanna", checkIn: "2027-03-17T16:00", checkOut: "2027-03-20T10:00", booked: false, price: null }],
  activities: [
    { id: "a1", title: "Snowshoe walk", destination: "Tignes", startAt: "2027-03-18T10:00" },
    { id: null, title: "Paid spa day", destination: "Tignes", startAt: null },
  ],
  sharedPacking: [{ id: "p1", name: "Sunscreen", category: "TOILETRIES", quantity: 1 }],
};
const swap = { op: "addStay", name: "Chalet Neige", checkIn: "2027-03-17T16:00", checkOut: "2027-03-20T10:00", url: "https://example.com/chalet", price: null, why: "Cheaper, same village.", replaces: "s2" } as const;

test("only what isn't booked and has no cost can be replaced or removed", () => {
  assert.deepEqual(removableItems(full).map((item) => item.id), ["s2", "f2", "a1", "p1"]);
  assert.deepEqual(proposalProblems([swap, { op: "removeItem", item: "a1", why: "Rain is coming." }], full), []);
  // Unknown ids, the wrong kind, and two changes taking out the same thing.
  assert.match(proposalProblems([{ op: "removeItem", item: "nope", why: "Not needed." }], full).join(), /isn't the id/);
  assert.match(proposalProblems([{ ...swap, replaces: "a1" }], full).join(), /can't replace a activity/);
  assert.match(proposalProblems([swap, { op: "removeItem", item: "s2", why: "Too far." }], full).join(), /already replaced or removed/);
});

test("a kept change carries the name of what it takes out, and older ones still read", () => {
  const saved = savedOperations([swap, { op: "addPackingItem", name: "Hand warmers", category: "ACCESSORIES", quantity: 2 }], full);
  assert.deepEqual(saved[0].target, { kind: "stay", id: "s2", name: "Hotel Levanna" });
  assert.equal(saved[1].target, undefined);
  assert.deepEqual(SavedOperation.array().parse(JSON.parse(JSON.stringify(saved))), saved);
  assert.ok(SavedOperation.safeParse({ op: "addTask", title: "Buy adapters", daysBefore: 7, forEveryone: true }).success);
});

test("new places stay inside the trip, and the shared list gets nothing twice", () => {
  const place = { op: "addDestination", name: "Annecy", country: "France", startDate: "2027-03-19", endDate: "2027-03-20", why: "On the way back." } as const;
  assert.deepEqual(operationProblems(place, full), []);
  assert.equal(operationProblems({ ...place, name: "tignes", endDate: "2027-03-25" }, full).length, 2);
  assert.match(operationProblems({ op: "addPackingItem", name: "sunscreen", category: "HEALTH", quantity: 1 }, full).join(), /already on the shared packing list/);
});
