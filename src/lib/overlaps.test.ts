import assert from "node:assert/strict";
import test from "node:test";
import { leavesNightBefore, nightsBetween, planOverlaps, stayOverlaps, type TimedPlan } from "./overlaps.ts";

const at = (value: string) => new Date(`2027-01-${value}:00Z`);
const plan = (id: string, start: string, end: string | null, people: string[] = []): TimedPlan => ({ id, title: id, start: at(start), end: end ? at(end) : null, people });
const pairs = (plans: TimedPlan[]) => planOverlaps(plans).map(([a, b]) => `${a.id}+${b.id}`);

test("plans on at the same time clash, back-to-back ones don't", () => {
  assert.deepEqual(pairs([plan("museum", "01T10:00", "01T13:00"), plan("tram", "01T10:00", "01T11:30"), plan("lunch", "01T13:00", "01T14:00")]), ["museum+tram"]);
});

test("a plan with only a start clashes with what is on then, not with another one like it", () => {
  assert.deepEqual(pairs([plan("tour", "01T10:00", "01T12:00"), plan("call", "01T11:00", null)]), ["tour+call"]);
  assert.deepEqual(pairs([plan("tour", "01T10:00", "01T12:00"), plan("call", "01T10:00", null)]), ["call+tour"]);
  assert.deepEqual(pairs([plan("tour", "01T10:00", "01T12:00"), plan("call", "01T12:00", null)]), []);
  assert.deepEqual(pairs([plan("a", "01T10:00", null), plan("b", "01T10:00", null)]), []);
});

test("two flights for different people don't clash, a plan for everyone does", () => {
  const sam = plan("sam-flight", "01T10:00", "01T14:00", ["sam"]);
  const alex = plan("alex-flight", "01T11:00", "01T13:00", ["alex"]);
  assert.deepEqual(pairs([sam, alex]), []);
  assert.deepEqual(pairs([sam, plan("lunch", "01T12:00", "01T13:00")]), ["sam-flight+lunch"]);
});

test("a flight that lands before it leaves by local time only counts as its start", () => {
  assert.deepEqual(pairs([plan("flight", "02T01:00", "01T18:00"), plan("dinner", "01T19:00", "01T21:00")]), []);
});

test("stays that share a night are found, with those nights", () => {
  const stay = (name: string, checkIn: string, checkOut: string) => ({ name, checkIn: at(checkIn), checkOut: at(checkOut) });
  const found = stayOverlaps([stay("A", "01T15:00", "04T10:00"), stay("B", "02T15:00", "05T11:00"), stay("C", "05T15:00", "06T11:00")]);
  assert.deepEqual(found.map(({ a, b, nights }) => [a.name, b.name, nights]), [["A", "B", ["2027-01-02", "2027-01-03"]]]);
  assert.deepEqual(nightsBetween(at("01T23:00"), at("01T23:30")), []);
});

test("an overnight flight before the first day can start the trip earlier", () => {
  const start = at("02T00:00");
  assert.equal(leavesNightBefore(start, [{ departAt: at("01T22:30"), arriveAt: at("02T10:15") }]), true);
  assert.equal(leavesNightBefore(start, [{ departAt: at("01T08:00"), arriveAt: at("01T10:00") }]), false);
  assert.equal(leavesNightBefore(at("03T00:00"), [{ departAt: at("01T22:30"), arriveAt: at("02T10:15") }]), false);
});
