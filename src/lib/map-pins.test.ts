import assert from "node:assert/strict";
import test from "node:test";
import { airportPins, daysWithPins, framePoints, groupPins, onDay, type MapPin } from "./map-pins.ts";

const pin = (id: string, kind: MapPin["kind"], lat: number, lng: number, days: MapPin["days"] = []): MapPin => ({ id, kind, icon: "", tone: "", lat, lng, label: id, times: [], days });

const lisbon = pin("lisbon", "stop", 38.7223, -9.1393, [["2027-01-01", "2027-01-03"]]);
const hotel = pin("hotel", "stay", 38.71, -9.14, [["2027-01-01", "2027-01-03"]]);
const tower = pin("tower", "activity", 38.6916, -9.216, [["2027-01-02", "2027-01-02"]]);
const someday = pin("someday", "activity", 38.7, -9.2);

test("pins at one spot share a marker", () => {
  const groups = groupPins([lisbon, hotel, { ...tower, lat: 38.7101, lng: -9.1401 }]);
  assert.deepEqual(groups.map((group) => group.pins.map((one) => one.id)), [["lisbon"], ["hotel", "tower"]]);
});

test("a day shows what is on that day, and only days with pins are offered", () => {
  const pins = [lisbon, tower, someday];
  assert.deepEqual(pins.filter((one) => onDay(one, "2027-01-02")).map((one) => one.id), ["lisbon", "tower"]);
  assert.deepEqual(pins.filter((one) => onDay(one, "2027-01-03")).map((one) => one.id), ["lisbon"]);
  assert.deepEqual(daysWithPins(pins, ["2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04"]), ["2027-01-01", "2027-01-02", "2027-01-03"]);
});

test("the map opens on the trip, not on the airport back home", () => {
  const near = pin("LIS", "airport", 38.7742, -9.1342);
  const home = pin("TLV", "airport", 32.0114, 34.8867);
  assert.deepEqual(framePoints([lisbon, near, home]), [lisbon, near]);
  assert.deepEqual(framePoints([home]), [home]);
});

test("an airport used twice is one pin with both flights and days", () => {
  const pins = airportPins(
    [
      { code: "LIS", lat: 38.77, lng: -9.13, day: "2027-01-01", time: { day: "2027-01-01", title: "A" } },
      { code: "LIS", lat: 38.77, lng: -9.13, day: "2027-01-05", time: { day: "2027-01-05", title: "B" } },
      // Two people on the same flight.
      { code: "LIS", lat: 38.77, lng: -9.13, day: "2027-01-05", time: { day: "2027-01-05", title: "B" } },
      { code: "XXX", lat: null, lng: null, day: "2027-01-05", time: { day: "2027-01-05", title: "C" } },
    ],
    (code) => `${code} airport`,
    { icon: "FLIGHT", tone: "tone-sky" },
  );
  assert.equal(pins.length, 1);
  assert.deepEqual(pins[0].times.map((time) => time.title), ["A", "B"]);
  assert.ok(onDay(pins[0], "2027-01-05") && !onDay(pins[0], "2027-01-03"));
});
