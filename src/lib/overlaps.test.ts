import assert from "node:assert/strict";
import test from "node:test";
import { leavesNightBefore, missingBeds, nightsBetween, planOverlaps, stayOverlaps, type TimedPlan } from "./overlaps.ts";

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
  const stay = (name: string, checkIn: string, checkOut: string) => ({ name, checkIn: at(checkIn), checkOut: at(checkOut), people: [] as string[] });
  const found = stayOverlaps([stay("A", "01T15:00", "04T10:00"), stay("B", "02T15:00", "05T11:00"), stay("C", "05T15:00", "06T11:00")]);
  assert.deepEqual(found.map(({ a, b, nights }) => [a.name, b.name, nights]), [["A", "B", ["2027-01-02", "2027-01-03"]]]);
  assert.deepEqual(nightsBetween(at("01T23:00"), at("01T23:30")), []);
});

const bed = (checkIn: string, checkOut: string, people: string[] = []) => ({ checkIn: at(checkIn), checkOut: at(checkOut), people });
const ride = (departAt: string, arriveAt: string, people: string[]) => ({ departAt: at(departAt), arriveAt: at(arriveAt), people });

test("two apartments for a group that splits up aren't a double booking", () => {
  assert.deepEqual(stayOverlaps([bed("01T15:00", "04T10:00", ["sam"]), bed("01T15:00", "04T10:00", ["alex", "leo"])]), []);
  assert.equal(stayOverlaps([bed("01T15:00", "04T10:00", ["sam"]), bed("01T15:00", "04T10:00", ["sam", "alex"])]).length, 1);
  assert.equal(stayOverlaps([bed("01T15:00", "04T10:00", ["sam"]), bed("01T15:00", "04T10:00")]).length, 1);
});

test("nights without a bed, for everyone or for some", () => {
  const nights = nightsBetween(at("01T00:00"), at("05T00:00"));
  const everyone = ["sam", "alex", "leo"];
  assert.deepEqual(missingBeds(nights, everyone, [bed("01T15:00", "04T10:00")], []), { nobody: ["2027-01-04"], some: [] });
  assert.deepEqual(missingBeds(nights, everyone, [bed("01T15:00", "05T10:00", ["sam"]), bed("01T15:00", "03T10:00", ["alex", "leo"])], []), {
    nobody: [],
    some: [{ people: ["alex", "leo"], nights: ["2027-01-03", "2027-01-04"] }],
  });
});

test("someone still on the way, not there yet or already gone isn't missing a bed", () => {
  const nights = nightsBetween(at("01T00:00"), at("05T00:00"));
  const stays = [bed("01T15:00", "05T10:00", ["sam"]), bed("03T15:00", "04T10:00", ["alex"])];
  // Alex lands on the 3rd after a night flight and leaves on the 4th.
  const rides = [ride("02T22:00", "03T08:00", ["alex"]), ride("04T18:00", "04T21:00", ["alex"])];
  assert.deepEqual(missingBeds(nights, ["sam", "alex"], stays, rides), { nobody: [], some: [] });
  // With only the flight there known, the night after counts.
  assert.deepEqual(missingBeds(nights, ["sam", "alex"], stays, rides.slice(0, 1)).some, [{ people: ["alex"], nights: ["2027-01-04"] }]);
});

test("a ride the group takes in the middle of the trip isn't someone's arrival", () => {
  const nights = nightsBetween(at("01T00:00"), at("05T00:00"));
  // Sam has a bed all along, Leo only once everyone took the train on the 3rd.
  const stays = [bed("01T15:00", "03T10:00", ["sam"]), bed("03T15:00", "05T10:00")];
  const train = ride("03T11:00", "03T14:00", []);
  const missing = [{ people: ["leo"], nights: ["2027-01-01", "2027-01-02"] }];
  assert.deepEqual(missingBeds(nights, ["sam", "leo"], stays, [train]).some, missing);
  // The flight home, listed first, changes nothing.
  assert.deepEqual(missingBeds(nights, ["sam", "leo"], stays, [ride("05T12:00", "05T14:00", []), train]).some, missing);
  // On the train alone, Leo joins that day.
  assert.deepEqual(missingBeds(nights, ["sam", "leo"], stays, [ride("03T11:00", "03T14:00", ["leo"])]).some, []);
});

test("an overnight flight before the first day can start the trip earlier", () => {
  const start = at("02T00:00");
  assert.equal(leavesNightBefore(start, [{ departAt: at("01T22:30"), arriveAt: at("02T10:15") }]), true);
  assert.equal(leavesNightBefore(start, [{ departAt: at("01T08:00"), arriveAt: at("01T10:00") }]), false);
  assert.equal(leavesNightBefore(at("03T00:00"), [{ departAt: at("01T22:30"), arriveAt: at("02T10:15") }]), false);
});
