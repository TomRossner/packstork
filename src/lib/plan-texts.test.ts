import assert from "node:assert/strict";
import test from "node:test";
import { keepsFacts, planTexts, textsKey, withTranslations } from "./plan-texts.ts";
import type { PlanOption } from "./planner.ts";

const option: PlanOption = {
  tier: "budget",
  title: "Lisbon on a budget",
  pitch: "Cheapest, with a late flight home.",
  startDate: "2027-03-12",
  endDate: "2027-03-15",
  forPlace: "Lisbon",
  places: [{ name: "Lisbon", startDate: "2027-03-12", endDate: "2027-03-15" }],
  lines: [
    { category: "stay", title: "Hotel Borges, 3 nights", provider: "Booking.com", url: "https://www.booking.com/x", property: "Hotel Borges", price: { amount: 300, currency: "EUR", per: "total", kind: "found" }, place: "Chiado, Lisbon", why: "Central." },
    { category: "transfer", title: "Metro", provider: "Metro", url: "https://www.google.com/maps", price: null, why: "Central." },
  ],
  notCovered: [{ want: "pool", why: "No pool in the budget." }],
};

test("each text is listed once, with the names it must keep", () => {
  const texts = planTexts([option, option]);
  assert.deepEqual(texts.map(({ text }) => text), ["Lisbon on a budget", "Cheapest, with a late flight home.", "Lisbon", "Hotel Borges, 3 nights", "Central.", "Metro", "No pool in the budget."]);
  assert.deepEqual(texts[3].keep, ["Hotel Borges"]);
});

test("a translation changes only the text", () => {
  const [translated] = withTranslations([option], { Lisbon: "Лиссабон", "Central.": "В центре.", "No pool in the budget.": "Без бассейна." });
  assert.equal(translated.places[0].name, "Лиссабон");
  assert.equal(translated.forPlace, "Лиссабон");
  assert.equal(translated.notCovered?.[0].why, "Без бассейна.");
  assert.equal(translated.title, option.title);
  assert.deepEqual({ ...translated.lines[0], why: "Central." }, option.lines[0]);
});

test("a text named like something every object has isn't mistaken for a translation", () => {
  assert.equal(withTranslations([{ ...option, title: "constructor" }], {})[0].title, "constructor");
});

test("numbers and names must come through", () => {
  const text = { text: "Hotel Borges, 3 nights for €1,200", keep: ["Hotel Borges"] };
  assert.ok(keepsFacts(text, "Hotel Borges, 3 Nächte für 1.200 €"));
  assert.ok(!keepsFacts(text, "Hotel Borges, 4 Nächte für 1.200 €"));
  assert.ok(!keepsFacts(text, "Отель Борхес, 3 ночи за 1200 €"));
  assert.ok(!keepsFacts(text, " "));
  assert.ok(!keepsFacts({ text: "Metro", keep: [] }, "x".repeat(200)));
});

test("plans made again need a new translation", () => {
  assert.equal(textsKey(planTexts([option])), textsKey(planTexts([structuredClone(option)])));
  assert.notEqual(textsKey(planTexts([option])), textsKey(planTexts([{ ...option, pitch: "Other." }])));
});
