import assert from "node:assert/strict";
import test from "node:test";
import { nextOn, testBriefs } from "../../scripts/planner-briefs.ts";
import { scorePlans } from "./plan-score.ts";
import { briefWindow, TripBrief, type PlanOption } from "./planner.ts";

const brief: TripBrief = {
  origin: "London", adults: 2, childAges: [], places: ["Lisbon"], purpose: "city", stay: "hotel", car: "no",
  dates: { kind: "exact", start: "2027-03-12", end: "2027-03-15" },
  budget: { kind: "perPerson", amount: 500, currency: "GBP" },
};
const option: PlanOption = {
  tier: "budget", title: "Lisbon", pitch: "Cheap.", startDate: "2027-03-12", endDate: "2027-03-15",
  places: [{ name: "Lisbon", startDate: "2027-03-12", endDate: "2027-03-15" }],
  lines: [
    { category: "flight", title: "BA 500", provider: "BA", url: "https://www.google.com/travel/flights", price: { amount: 200, currency: "GBP", per: "total", kind: "found", sourceUrl: "https://example.com/a" }, flightNumber: "BA 500", fromAirport: "LHR", toAirport: "LIS", start: "2027-03-12T08:00", end: "2027-03-12T11:00", why: "Early." },
    { category: "flight", title: "Back", provider: "BA", url: "https://www.google.com/travel/flights", price: null, priceIncluded: true, start: "2027-03-15T18:00", end: "2027-03-15T21:00", why: "Late." },
    { category: "stay", title: "Hotel", provider: "Somewhere", url: "https://hotel.example/rooms", property: "Hotel", price: { amount: 300, currency: "GBP", per: "total", kind: "estimate" }, start: "2027-03-12T15:00", end: "2027-03-15T11:00", why: "Central." },
    { category: "transfer", title: "Metro", provider: "Metro", url: "https://www.google.com/maps", price: null, why: "Quick." },
  ],
};

test("scorePlans counts prices, flights and links", () => {
  assert.deepEqual(scorePlans([option], brief, [500]), {
    // The way back has no airports and the metro no time, so each is a problem, and would be only a link.
    plans: 1, expected: 3, problems: 2, overBudget: 0, foundPrices: 0.5, pagePrices: 0.5, noPrice: 0.25, checkedFlights: 0.5, stayPages: 0, outsideDates: 0, lostParts: 2, unknownLinks: 1,
  });
});

test("scorePlans allows 10% over a budget for the whole group, and none without a budget", () => {
  assert.equal(scorePlans([option], brief, [1100]).overBudget, 0);
  assert.equal(scorePlans([option], brief, [1101]).overBudget, 1);
  assert.equal(scorePlans([option], { ...brief, budget: { kind: "tiers", currency: "GBP" } }, [99_999]).overBudget, 0);
});

test("every test brief is one the form would accept, in the future, all year round", () => {
  for (const today of ["2026-12-28", "2027-02-01", "2027-05-31", "2027-08-15", "2028-02-29"]) {
    const briefs = testBriefs(today);
    assert.equal(briefs.length, 13);
    assert.equal(new Set(briefs.map((one) => one.id)).size, 13);
    for (const one of briefs) {
      const parsed = TripBrief.safeParse(one.brief);
      assert.ok(parsed.success, `${one.id} on ${today}: ${parsed.error?.message}`);
      assert.ok(briefWindow(one.brief).from > today, `${one.id} on ${today}`);
      const event = one.brief.event;
      if (event) assert.ok(event.date >= briefWindow(one.brief).from && event.date <= briefWindow(one.brief).to, one.id);
    }
  }
});

test("nextOn finds the next such day, at least a month ahead", () => {
  assert.equal(nextOn(1, 10, "2026-12-28"), "2028-01-10");
  assert.equal(nextOn(2, 7, "2026-12-28"), "2027-02-07");
});
