import assert from "node:assert/strict";
import test from "node:test";
import { cleanBookings, matchBookings, needsDetails, travelersOn, type RawBooking, type SavedBooking } from "./booking-import.ts";

const raw = (change: Partial<RawBooking>): RawBooking => ({
  kind: "FLIGHT", company: "El Al", number: "LY 0315", from: "TLV", to: "LHR", fromTerminal: "3", toTerminal: null,
  start: "2027-07-10T07:00", end: "2027-07-10T10:30", name: null, address: null, confirmation: "ABC123", seats: "14a 14b", people: [], price: null, currency: null, ...change,
});
const clean = (...changes: Partial<RawBooking>[]) => cleanBookings(changes.map(raw), ["EUR", "ILS"]);
const stay = { kind: "STAY", name: "Hôtel Le Nord", address: "1 Rue A, Paris", start: "2027-07-10T15:00", end: "2027-07-13T11:00", number: null, seats: null } as const;
const saved = (change: Partial<SavedBooking>): SavedBooking => ({ kind: "FLIGHT", id: "a", idea: false, label: "El Al LY315", start: "2027-07-10T07:00", end: "2027-07-10T10:30", name: "LY315", route: "TLV-LHR", ...change });

test("a flight is tidied into the form's fields", () => {
  const [flight] = clean({ price: 420.505, currency: "eur" });
  assert.deepEqual(flight.fields, {
    confirmation: "ABC123", amount: "420.51", currency: "EUR", airline: "El Al", flightNumber: "LY315", fromAirport: "TLV", toAirport: "LHR",
    fromTerminal: "3", toTerminal: "", departAt: "2027-07-10T07:00", arriveAt: "2027-07-10T10:30", seats: "14A, 14B",
  });
  assert.equal(needsDetails("FLIGHT", flight.fields), false);
});

test("what can't be trusted is left for the traveler", () => {
  const [flight] = clean({ from: "London", start: "2027-02-30T07:00", end: "2027-07-10", price: 10, currency: "XYZ", seats: "window please" });
  assert.equal(flight.fields.fromAirport, "");
  assert.equal(flight.fields.departAt, "");
  assert.equal(flight.fields.arriveAt, "2027-07-10");
  assert.equal(flight.fields.amount, "");
  assert.equal(needsDetails("FLIGHT", flight.fields), true);
  assert.equal(clean({ number: null, start: null }).length, 0);
});

test("a flight printed once for each passenger is one booking", () => {
  const found = clean({ seats: "14A", people: ["ROSSNER/TOM MR"] }, { seats: "14B", people: ["LEVI/NOA MS"], price: 300, currency: "ILS" });
  assert.equal(found.length, 1);
  assert.equal(found[0].fields.seats, "14A, 14B");
  assert.equal(found[0].fields.amount, "300");
  assert.deepEqual(found[0].people, ["ROSSNER/TOM MR", "LEVI/NOA MS"]);
});

test("bookings come in order of time", () => {
  assert.deepEqual(clean({ start: "2027-07-15T18:00", number: "LY316" }, stay, {}).map(({ kind }) => kind), ["FLIGHT", "STAY", "FLIGHT"]);
});

test("a car has no seats, and a train keeps its coach", () => {
  const ride = { from: "Paris Gare de Lyon", to: "Lyon", number: "TGV 6607", company: "SNCF", seats: "Coach 7, 42" };
  assert.equal(clean({ ...ride, kind: "TRAIN" })[0].fields.seats, "Coach 7, 42");
  assert.equal(clean({ ...ride, kind: "CAR" })[0].fields.seats, "");
});

test("what's already booked is recognized", () => {
  assert.deepEqual(matchBookings(clean({}), [saved({})]), [{ status: "booked" }]);
  assert.deepEqual(matchBookings(clean({}), [saved({ start: "2027-07-11T07:00" })]), [null]);
  assert.deepEqual(matchBookings(clean(stay), [saved({ kind: "STAY", name: "Hotel le nord, Paris", start: "2027-07-10T14:00" })]), [{ status: "booked" }]);
});

test("a booking finds the idea it was for", () => {
  // Another airline on the same route and day.
  const [match] = matchBookings(clean({ number: "BA164", company: "British Airways" }), [saved({ idea: true })]);
  assert.deepEqual(match, { status: "idea", id: "a", label: "El Al LY315", sure: true });
  // A plan's flight often has no number yet.
  assert.deepEqual(matchBookings(clean({ number: "??" }), [saved({ idea: true, name: "", route: "TLV-CDG" })]), [null]);
  // Another hotel for some of the same nights may be an extra one, so it isn't replaced without asking.
  const hotel = saved({ kind: "STAY", idea: true, label: "Ibis", name: "Ibis", start: "2027-07-11T15:00", end: "2027-07-13T10:00" });
  assert.deepEqual(matchBookings(clean(stay), [hotel]), [{ status: "idea", id: "a", label: "Ibis", sure: false }]);
  // Checking out the day the other begins isn't an overlap.
  assert.deepEqual(matchBookings(clean(stay), [{ ...hotel, start: "2027-07-13T15:00", end: "2027-07-15T10:00" }]), [null]);
});

test("one idea is offered to one booking, the closest", () => {
  const exact = { ...stay, name: "Ibis" };
  const matches = matchBookings(clean(stay, { ...exact, start: "2027-07-11T15:00" }), [saved({ kind: "STAY", idea: true, id: "i", label: "Ibis", name: "Ibis Bastille", start: "2027-07-11T15:00", end: "2027-07-13T10:00" })]);
  assert.deepEqual(matches.map((match) => match?.status ?? null), [null, "idea"]);
});

test("travelers are told from printed names, whichever way round", () => {
  const members = [{ id: "t", name: "Tom Rossner" }, { id: "n", name: "Noa Levi" }, { id: "j", name: "José Ruiz" }];
  assert.deepEqual(travelersOn(["ROSSNER/TOM MR", "Jose Ruiz"], members), ["t", "j"]);
  assert.equal(travelersOn(["COHEN/AVI"], members), null);
  assert.equal(travelersOn([], members), null);
});
