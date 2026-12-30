import assert from "node:assert/strict";
import test from "node:test";
import { isFlightDay, ticketsByFlight } from "./flight-day.ts";

const at = (iso: string) => new Date(`${iso}:00Z`);
const flight = (departAt: string, arriveAt: string) => ({ departAt: at(departAt), arriveAt: at(arriveAt) });

test("a flight is on all through its day, even after its departure time", () => {
  const morning = flight("2027-03-13T14:00", "2027-03-13T17:00");
  assert.ok(isFlightDay(morning, at("2027-03-13T00:00")));
  assert.ok(isFlightDay(morning, at("2027-03-13T23:59")));
  assert.ok(!isFlightDay(morning, at("2027-03-14T00:00")));
});

test("a flight is on from 24 hours before, to check in", () => {
  const late = flight("2027-03-13T14:00", "2027-03-13T17:00");
  assert.ok(!isFlightDay(late, at("2027-03-12T13:59")));
  assert.ok(isFlightDay(late, at("2027-03-12T14:00")));
});

test("someone already reminded sees it early, unless the flight has moved to another day", () => {
  const late = flight("2027-03-13T14:00", "2027-03-13T17:00");
  const reminded = (day: string) => ({ ...late, checkInNotices: [{ departOn: at(`${day}T00:00`) }] });
  assert.ok(isFlightDay(reminded("2027-03-13"), at("2027-03-12T07:00")));
  assert.ok(!isFlightDay(reminded("2027-03-11"), at("2027-03-12T07:00")));
  assert.ok(!isFlightDay(reminded("2027-03-13"), at("2027-03-14T07:00")));
});

test("an overnight flight stays on until it lands", () => {
  const overnight = flight("2027-03-13T23:00", "2027-03-14T07:00");
  assert.ok(isFlightDay(overnight, at("2027-03-14T06:59")));
  assert.ok(!isFlightDay(overnight, at("2027-03-14T07:00")));
});

const ticket = (id: string, userId: string, flightId: string | null) => ({ id, userId, flightId });
const ids = (list: { id: string }[] | undefined) => list?.map(({ id }) => id);

test("with one flight, its tickets and those for every flight go together, mine first", () => {
  const flights = [{ id: "f1", travelers: [{ userId: "me" }, { userId: "kid" }] }];
  const { byFlight, general } = ticketsByFlight([ticket("a", "kid", "f1"), ticket("b", "me", null), ticket("c", "me", "return"), ticket("d", "stranger", null)], flights, "me");
  assert.deepEqual(ids(byFlight.get("f1")), ["b", "a"]);
  assert.deepEqual(general, []);
});

test("with a connection, tickets for every flight are listed once", () => {
  const flights = ["f1", "f2"].map((id) => ({ id, travelers: [{ userId: "me" }] }));
  const { byFlight, general } = ticketsByFlight([ticket("a", "me", "f1"), ticket("b", "me", null)], flights, "me");
  assert.deepEqual(ids(byFlight.get("f1")), ["a"]);
  assert.deepEqual(ids(byFlight.get("f2")), []);
  assert.deepEqual(ids(general), ["b"]);
});
