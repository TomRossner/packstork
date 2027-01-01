import assert from "node:assert/strict";
import { test } from "node:test";
import { orderDay, readStayTimes, stayMoment, type DayPlan } from "./day-order.ts";

type Named = DayPlan & { id: string };
const at = (time: string, day = "2027-03-13") => new Date(`${day}T${time}:00Z`);
const order = (...plans: Named[]) => orderDay(plans, (plan) => plan).map(({ thing, moved }) => (moved ? `${thing.id}*` : thing.id));

const plan = (id: string, time: string, more: Partial<DayPlan> = {}): Named => ({ id, at: at(time), ...more });
const ride = (id: string, from: string, to: string, start: string, end: string, more: Partial<DayPlan> = {}): Named => ({
  id, at: at(start), end: at(end), ride: { from: { names: [from] }, to: { names: [to] } }, ...more,
});
const checkIn = (name: string, time: string | null, more: { area?: string; lat?: number; lng?: number; who?: string[] } = {}): Named => ({
  id: "in", at: at(time ?? "15:00"), noTime: !time, stay: { way: "in", spot: { names: [name], lat: more.lat, lng: more.lng }, area: more.area }, who: more.who,
});
const checkOut = (name: string, time: string | null, more: { area?: string; lat?: number; lng?: number } = {}): Named => ({
  id: "out", at: at(time ?? "11:00"), noTime: !time, stay: { way: "out", spot: { names: [name], lat: more.lat, lng: more.lng }, area: more.area },
});

test("ski trip: check-in without a time comes after the flight, the transfer there and the day's plans", () => {
  const day = [
    checkIn("Val Claret", null),
    ride("flight", "TLV", "GVA", "09:40", "13:00"),
    ride("transfer", "GVA", "Val-Claret", "14:00", "17:00"),
    plan("dinner", "20:00"),
  ];
  assert.deepEqual(order(...day), ["flight", "transfer", "in", "dinner"]);
  assert.deepEqual(order(...day, plan("rent skis", "17:15")), ["flight", "transfer", "rent skis", "in", "dinner"]);
});

test("a set check-in time still waits for the ride there", () => {
  const transfer = ride("transfer", "GVA", "Val-Claret", "15:30", "18:00");
  assert.deepEqual(order(checkIn("Val Claret", "15:00"), transfer), ["transfer", "in*"]);
  assert.deepEqual(order(checkIn("Val Claret", "19:00"), transfer), ["transfer", "in"]);
  // A ride to somewhere else doesn't hold it up.
  assert.deepEqual(order(checkIn("Val Claret", "15:00"), ride("bus", "Lyon", "Annecy", "15:30", "18:00")), ["in", "bus"]);
});

test("city break: sights before check-in, dinner after", () => {
  const flight = ride("flight", "London", "Lisbon", "07:00", "10:15");
  assert.deepEqual(
    order(checkIn("Casa Alfama", null, { area: "Lisbon" }), plan("dinner", "19:30"), plan("tram", "14:00"), flight),
    ["flight", "tram", "in", "dinner"],
  );
});

test("city break: a late landing and the train into town come before check-in", () => {
  const flight = ride("flight", "London", "Lisbon", "17:00", "19:45");
  const metro = ride("metro", "Lisbon Airport", "Casa Alfama", "20:15", "20:50");
  assert.deepEqual(order(checkIn("Casa Alfama", null, { area: "Lisbon" }), metro, flight), ["flight", "metro", "in"]);
  assert.deepEqual(order(checkIn("Casa Alfama", "15:00", { area: "Lisbon" }), metro, flight), ["flight", "metro", "in*"]);
});

test("road trip: the car is picked up first, and its return days later doesn't matter", () => {
  const car: Named = { id: "car", at: at("19:30"), end: at("10:00", "2027-03-20"), ride: { from: { names: ["KEF"] }, pickUp: true } };
  const flight = ride("flight", "Paris", "Reykjavik", "16:00", "19:00");
  assert.deepEqual(order(checkIn("Guesthouse Vik", null, { area: "Reykjavik" }), car, flight), ["flight", "car", "in"]);
  // Nothing but a drive: between the day's stops and the evening.
  assert.deepEqual(order(checkIn("Guesthouse Vik", null), plan("waterfall", "13:00"), plan("aurora", "21:00")), ["waterfall", "in", "aurora"]);
});

test("several stops: out of one place, on the train, into the next", () => {
  const day = [checkIn("Hotel Arno", null, { area: "Florence" }), ride("train", "Rome", "Florence", "12:20", "13:55"), checkOut("B&B Trastevere", null, { area: "Rome" })];
  assert.deepEqual(order(...day), ["out", "train", "in"]);
  // A place to leave by 11:00 is left earlier for an early train.
  const early = [checkOut("B&B Trastevere", "11:00", { area: "Rome" }), ride("train", "Rome", "Florence", "08:20", "09:55"), checkIn("Hotel Arno", "14:00", { area: "Florence" })];
  assert.deepEqual(order(...early), ["out*", "train", "in"]);
});

test("islands: places known only by where they are", () => {
  const port = { lat: 37.942, lng: 23.646 };
  const ferry: Named = { id: "ferry", at: at("17:30"), end: at("20:30"), ride: { from: port, to: { lat: 36.387, lng: 25.43 } } };
  assert.deepEqual(order(checkIn("Blue Dome", "14:00", { lat: 36.462, lng: 25.376 }), ferry), ["ferry", "in*"]);
});

test("an outing after arriving, and the ride back, don't move check-in", () => {
  const hotel = { lat: 41.9, lng: 12.5 };
  const out: Named = { id: "taxi", at: at("19:00"), end: at("19:20"), ride: { from: { names: ["Hotel Roma"], ...hotel }, to: { names: ["Trattoria"], lat: 41.95, lng: 12.6 } } };
  const back: Named = { id: "taxi back", at: at("22:00"), end: at("22:20"), ride: { from: out.ride!.to, to: out.ride!.from } };
  const flight: Named = { id: "flight", at: at("09:00"), end: at("11:30"), ride: { from: { lat: 48.8, lng: 2.3 }, to: { lat: 41.8, lng: 12.25 } } };
  assert.deepEqual(order(checkIn("Hotel Roma", "15:00", hotel), back, out, flight), ["flight", "in", "taxi", "taxi back"]);
  assert.deepEqual(order(checkIn("Hotel Roma", null, hotel), back, out, flight), ["flight", "in", "taxi", "taxi back"]);
});

test("a day trip on the last day doesn't bring check-out forward", () => {
  const go = ride("bus", "Hotel Roma", "Tivoli", "08:00", "09:00");
  const back = ride("bus back", "Tivoli", "Hotel Roma", "12:00", "13:00");
  assert.deepEqual(order(checkOut("Hotel Roma", "14:00"), go, back, ride("flight", "Rome", "Paris", "18:00", "20:00")), ["bus", "bus back", "out", "flight"]);
});

test("only the rides of the people staying there count", () => {
  const theirs = ride("late train", "Milan", "Venice", "18:00", "20:30", { who: ["b"] });
  assert.deepEqual(order(checkIn("Ca Nova", "15:00", { area: "Venice", who: ["a"] }), theirs), ["in", "late train"]);
  assert.deepEqual(order(checkIn("Ca Nova", "15:00", { area: "Venice" }), theirs), ["late train", "in*"]);
});

test("names match across accents, scripts and case, but not across the map or inside a word", () => {
  const late = (to: string) => order(checkIn("Hôtel Le-Nord, Sète", "15:00"), ride("bus", "X", to, "16:00", "17:00"));
  assert.deepEqual(late("SETE"), ["bus", "in*"]);
  assert.deepEqual(late("Nordheim"), ["in", "bus"]);
  assert.deepEqual(order(checkIn("מלון הרים, אילת", "15:00"), ride("bus", "תל אביב", "אילת", "12:00", "17:00")), ["bus", "in*"]);
  assert.deepEqual(order(checkIn("京都駅前ホテル", "15:00"), ride("train", "東京", "京都", "14:00", "16:15")), ["train", "in*"]);
  // Another town of the same name, on the other side of the world.
  const paris: Named = { id: "flight", at: at("16:00"), end: at("18:00"), ride: { to: { names: ["Paris"], lat: 33.66, lng: -95.55 } } };
  assert.deepEqual(order(checkIn("Paris", "15:00", { lat: 48.85, lng: 2.35 }), paris), ["in", "flight"]);
});

test("all-day plans lead, and the rest is by time", () => {
  assert.deepEqual(order(plan("b", "12:00"), plan("festival", "00:00", { allDay: true }), plan("a", "09:00")), ["festival", "a", "b"]);
});

test("a stay's times are read with or without a time of day", () => {
  const both = readStayTimes("2027-03-13T16:30", "2027-03-15")!;
  assert.equal(stayMoment(both.checkIn, both.checkInTimed), "2027-03-13T16:30");
  assert.equal(stayMoment(both.checkOut, both.checkOutTimed), "2027-03-15");
  assert.equal(readStayTimes("2027-02-30", "2027-03-15"), null);
  assert.equal(readStayTimes("", "2027-03-15"), null);
  for (const [from, to] of [["2027-03-13", "2027-03-13"], ["2027-03-13T18:00", "2027-03-13"], ["2027-03-13", "2027-03-13T09:00"]]) {
    const day = readStayTimes(from, to)!;
    assert.ok(day.checkIn < day.checkOut, `${from} to ${to}`);
  }
});
