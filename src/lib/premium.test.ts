import assert from "node:assert/strict";
import test from "node:test";
import { MONTHLY_LIMITS, monthOf, nextReset, placesIn, placesWithoutPlans, premiumIsOn, USE_KINDS, searchesLeft, sharedLimit } from "./premium.ts";

test("Premium includes more of everything that's limited", () => {
  for (const kind of USE_KINDS) assert.ok(MONTHLY_LIMITS.premium[kind] > MONTHLY_LIMITS.free[kind], kind);
});

test("premiumIsOn needs a record that hasn't ended", () => {
  const now = Date.parse("2027-01-10T12:00:00Z");
  assert.equal(premiumIsOn(null, now), false);
  assert.equal(premiumIsOn({ endsAt: null }, now), true);
  assert.equal(premiumIsOn({ endsAt: new Date(now + 1) }, now), true);
  assert.equal(premiumIsOn({ endsAt: new Date(now) }, now), false);
});

test("allowances start again on the first of the next month", () => {
  const newYearsEve = Date.parse("2026-12-31T23:59:59Z");
  assert.equal(monthOf(newYearsEve), "2026-12");
  assert.equal(nextReset(newYearsEve).toISOString(), "2027-01-01T00:00:00.000Z");
});

test("a plan uses one for each place, and one when Storbert chooses", () => {
  assert.equal(placesIn({ places: [] }), 1);
  assert.equal(placesIn({ places: ["Rome", "Oslo"] }), 2);
});

test("places without plans are given back", () => {
  const brief = { places: ["Rome", "Oslo"] };
  assert.equal(placesWithoutPlans(brief, []), 2);
  assert.equal(placesWithoutPlans(brief, [{ forPlace: "Rome" }]), 1);
  assert.equal(placesWithoutPlans(brief, [{ forPlace: "Rome" }, { forPlace: "Oslo" }]), 0);
  assert.equal(placesWithoutPlans({ places: [] }, []), 1);
  assert.equal(placesWithoutPlans({ places: [] }, [{}]), 0);
});

test("free use stops before the part of a shared limit kept for Premium", () => {
  assert.equal(sharedLimit(100, false), 70);
  assert.equal(sharedLimit(100, true), 100);
  const month = { limit: 1000, used: 700, own: 10 };
  assert.equal(searchesLeft({ ...month, premium: false }), 0);
  assert.equal(searchesLeft({ ...month, premium: true }), 240);
});

test("one person can't use up the month's web searches", () => {
  assert.equal(searchesLeft({ limit: 1000, used: 300, own: 250, premium: true }), 0);
  assert.equal(searchesLeft({ limit: 1000, used: 20, own: 20, premium: false }), 230);
  assert.equal(searchesLeft({ limit: 0, used: 0, own: 0, premium: true }), 0);
});
