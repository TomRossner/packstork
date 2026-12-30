import assert from "node:assert/strict";
import test from "node:test";
import { checkInDue, continuesJourney } from "./check-in.ts";

const at = (iso: string) => new Date(`${iso}:00Z`);
const zone = "Asia/Jerusalem"; // UTC+2 in March, before the clocks change

test("the reminder goes out from 24 hours before, until it's too late to help", () => {
  const departs = at("2027-03-13T12:00");
  const due = (now: string) => checkInDue({ departs, now: at(now), timeZone: zone });
  assert.equal(due("2027-03-12T11:59"), false);
  assert.equal(due("2027-03-12T12:00"), true);
  assert.equal(due("2027-03-13T09:00"), true);
  assert.equal(due("2027-03-13T09:01"), false);
});

test("nobody is woken: a reminder due at night waits for the morning", () => {
  // 03:00 in Jerusalem, so 24 hours before is 03:00 too.
  const departs = at("2027-03-13T01:00");
  const due = (now: string) => checkInDue({ departs, now: at(now), timeZone: zone });
  assert.equal(due("2027-03-12T01:00"), false);
  assert.equal(due("2027-03-12T05:59"), false);
  assert.equal(due("2027-03-12T06:00"), true);
  assert.equal(due("2027-03-12T20:00"), false);
});

test("whatever the hour of the flight, there is a time to remind", () => {
  for (let hour = 0; hour < 24; hour++) {
    const departs = new Date(at("2027-03-13T00:00").getTime() + hour * 3_600_000);
    const slots = Array.from({ length: 96 }, (_, index) => new Date(departs.getTime() - index * 15 * 60_000));
    assert.ok(slots.some((now) => checkInDue({ departs, now, timeZone: zone })), `flight at ${hour}`);
  }
});

const leg = (id: string, route: string, departAt: string, arriveAt: string, confirmation: string | null = "ABC123", airline = "Lufthansa") => {
  const [fromAirport, toAirport] = route.split("-");
  return { id, airline, fromAirport, toAirport, confirmation, departAt: at(departAt), arriveAt: at(arriveAt) };
};

test("a connection on the same booking needs no reminder of its own", () => {
  const first = leg("1", "TLV-FRA", "2027-03-13T06:00", "2027-03-13T09:30");
  const onward = (confirmation: string | null, airline?: string) => leg("2", "FRA-JFK", "2027-03-13T12:00", "2027-03-13T15:00", confirmation, airline);
  assert.equal(continuesJourney(onward("abc123"), [first]), true);
  assert.equal(continuesJourney(onward("OTHER1"), [first]), false);
  assert.equal(continuesJourney(onward(null), [first]), true);
  assert.equal(continuesJourney(onward(null, "Delta"), [first]), false);
  assert.equal(continuesJourney(first, [first, onward("ABC123")]), false);
});

test("the flight home has its own reminder", () => {
  const there = leg("1", "TLV-FRA", "2027-03-13T06:00", "2027-03-13T09:30");
  assert.equal(continuesJourney(leg("2", "FRA-TLV", "2027-03-16T12:00", "2027-03-16T17:00"), [there]), false);
});
