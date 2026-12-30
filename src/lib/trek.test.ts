import assert from "node:assert/strict";
import test from "node:test";
import { cleanWants } from "./plan-wants.ts";
import { linksOnlyOptions, optionProblems, optionToTrip, PlanOption, TripBrief, withTrekLinks, type PlanLine } from "./planner.ts";
import { planTexts, withTranslations } from "./plan-texts.ts";
import { walkingHours } from "./trek.ts";

const briefWith = (trek: object) =>
  TripBrief.parse({
    origin: "Tel Aviv",
    adults: 2,
    childAges: [],
    dates: { kind: "exact", start: "2027-07-10", end: "2027-07-15" },
    places: ["Alta Via 1"],
    purpose: "trek",
    trek: { sleep: "huts", level: "moderate", hours: 6, ...trek },
    budget: { kind: "tiers", currency: "EUR" },
    stay: "any",
    car: "no",
  });
const huts = briefWith({});

const night = (from: number, to: number, sleep: PlanLine["sleep"], extra: Partial<PlanLine> = {}): PlanLine => ({
  category: "stay",
  title: `Rifugio ${from}`,
  property: `Rifugio ${from}`,
  provider: "Rifugio",
  url: `https://rifugio-${from}.it/`,
  price: { amount: 70, currency: "EUR", per: "person", kind: "estimate" },
  start: `2027-07-${from}T15:00`,
  end: `2027-07-${to}T08:00`,
  sleep,
  why: "On the route.",
  ...extra,
});
const stage = (date: number, extra: object = {}) => ({ date: `2027-07-${date}`, from: `Hut ${date - 1}`, to: `Hut ${date}`, km: 12, up: 700, down: 600, hours: 5.5, note: "Steep at the end.", ...extra });
const plan = (change: Partial<PlanOption> = {}) =>
  PlanOption.parse({
    tier: "budget",
    title: "Alta Via 1",
    pitch: "The classic route.",
    startDate: "2027-07-10",
    endDate: "2027-07-15",
    places: [{ name: "Dobbiaco", startDate: "2027-07-10", endDate: "2027-07-11" }],
    lines: [
      { category: "train", title: "Train", provider: "OBB", url: "https://www.oebb.at", price: null, start: "2027-07-10T08:00", why: "Direct." },
      night(10, 11, "valley"),
      night(11, 12, "hut"),
      night(12, 13, "hut"),
      night(13, 14, "hut"),
      night(14, 15, "valley"),
    ],
    stages: [stage(11), stage(12), stage(13), stage(14)],
    ...change,
  });
const problems = (change: Partial<PlanOption>, brief = huts) => optionProblems(plan(change), brief).join(" ");

test("a trek brief says how they walk and sleep", () => {
  assert.equal(TripBrief.safeParse({ ...huts, trek: undefined }).success, false);
  assert.equal(TripBrief.safeParse({ ...huts, trek: { ...huts.trek, hours: 14 } }).success, false);
});

test("a sound trek passes", () => assert.equal(problems({}), ""));

test("walking days are there, in order, inside the trip and not too long", () => {
  assert.match(problems({ stages: undefined }), /needs stages/);
  assert.match(problems({ stages: [stage(12), stage(11)] }), /in order/);
  assert.match(problems({ stages: [stage(11), stage(19)] }), /outside startDate/);
  assert.match(problems({ stages: [stage(11), stage(12, { hours: 9, km: 20 })] }), /they want 6 at most/);
});

test("a walking time nobody could keep is sent back", () => {
  assert.equal(walkingHours({ km: 12, up: 600, down: 500 }), 4.5);
  assert.match(problems({ stages: [stage(11), stage(12, { km: 20, up: 1500, hours: 4 })] }), /takes about/);
});

test("nights are where they asked to sleep", () => {
  assert.match(problems({}, briefWith({ sleep: "camping" })), /they want to camp/);
  const camps = plan().lines.map((line) => (line.sleep === "hut" ? { ...line, sleep: "campsite" as const } : line));
  assert.match(problems({ lines: camps }), /they want to sleep in huts/);
  assert.equal(problems({ lines: camps }, briefWith({ sleep: "camping" })), "");
  assert.equal(problems({ lines: camps }, briefWith({ sleep: "mix" })), "");
  assert.match(problems({ lines: plan().lines.map((line) => ({ ...line, sleep: line.category === "stay" ? "valley" : undefined })) }), /in hotels/);
  assert.match(problems({ lines: plan().lines.map((line) => ({ ...line, sleep: undefined })) }), /needs sleep/);
});

test("a hut's link the agent didn't read becomes a search for it", () => {
  const linked = withTrekLinks(plan(), (url) => url === "https://rifugio-11.it/");
  assert.equal(linked.lines[2].url, "https://rifugio-11.it/");
  assert.match(linked.lines[3].url, /google\.com\/search\?q=Rifugio\+12\+mountain\+huts\+booking/);
  // A hotel in the valley has its own checks.
  assert.equal(linked.lines[1].url, "https://rifugio-10.it/");
});

test("a trek becomes a trip with its walking days, and nothing to book for a wild camp", () => {
  const wild = night(12, 13, "wildCamp", { title: "By the lake", property: undefined, price: null });
  const draft = optionToTrip(plan({ lines: plan().lines.map((line, index) => (index === 3 ? wild : line)) }), huts);
  assert.equal(draft.stages.length, 4);
  assert.equal(draft.stays[2].bookingUrl, null);
  assert.deepEqual(draft.stays[2].links, ["https://rifugio-12.it/"]);
  assert.equal(draft.stays[1].bookingUrl, "https://rifugio-11.it/");
});

test("two weeks of huts fit in one plan", () => {
  const places = Array.from({ length: 15 }, (_, index) => ({ name: `Hut ${index}`, startDate: "2027-07-10", endDate: "2027-07-11" }));
  assert.equal(plan({ places }).places.length, 15);
});

test("without the AI, the links look for huts and campsites, not hotels", () => {
  const [links] = linksOnlyOptions(huts, "en");
  assert.deepEqual(links.lines.map((line) => line.provider), ["Google Flights", "Google"]);
  assert.match(links.lines[1].url, /mountain\+huts/);
});

test("extras and facilities fit the way they sleep", () => {
  assert.deepEqual(cleanWants(["halfBoard", "pool", "checkedBags"], "trek", false), ["halfBoard", "checkedBags"]);
  assert.deepEqual(cleanWants(["halfBoard", "campingGear"], "trek", false, true), ["campingGear"]);
});

test("walking days are translated with the rest", () => {
  assert.ok(planTexts([plan()]).some(({ text }) => text === "Steep at the end."));
  const [translated] = withTranslations([plan()], { "Steep at the end.": "Steil am Ende.", "Hut 11": "Hütte 11" });
  assert.equal(translated.stages?.[0].note, "Steil am Ende.");
  assert.equal(translated.stages?.[0].to, "Hütte 11");
  assert.equal(translated.stages?.[0].km, 12);
});
