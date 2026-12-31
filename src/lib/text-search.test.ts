import assert from "node:assert/strict";
import { test } from "node:test";
import { foldText, searchEntries, snippet, type Searchable } from "./text-search.ts";

const entry = (title: string, extra: Partial<Searchable> = {}): Searchable => ({ title, detail: "", fields: [], keywords: "", ...extra });
const titles = (entries: Searchable[], query: string) => searchEntries(entries, query).map((found) => found.entry.title);

test("accents, capitals and vowel points don't matter", () => {
  assert.equal(foldText("São Café"), "sao cafe");
  assert.deepEqual(titles([entry("Pastéis de Belém")], "pasteis BELEM"), ["Pastéis de Belém"]);
  assert.deepEqual(titles([entry("מלון שָׁלוֹם")], "שלום"), ["מלון שָׁלוֹם"]);
});

test("every word has to be somewhere, in any order", () => {
  const dinner = entry("Dinner", { detail: "3 January", fields: [{ label: "Notes", text: "Ask for the terrace" }], keywords: "schedule" });
  assert.deepEqual(titles([dinner], "terrace dinner"), ["Dinner"]);
  assert.deepEqual(titles([dinner], "schedule january"), ["Dinner"]);
  assert.deepEqual(titles([dinner], "terrace lunch"), []);
  assert.deepEqual(titles([dinner], "   "), []);
});

test("a match nobody would see in the title or detail is shown", () => {
  const stay = entry("Alfama apartment", { detail: "Lisbon", fields: [{ label: "Notes", text: "Quiet street" }, { label: "Confirmation", text: "HMX4-92P" }] });
  assert.deepEqual(searchEntries([stay], "hmx4")[0].hit, { label: "Confirmation", text: "HMX4-92P" });
  assert.equal(searchEntries([stay], "alfama lisbon")[0].hit, null);
  assert.equal(searchEntries([stay], "alfama quiet")[0].hit?.label, "Notes");
});

test("codes and phone numbers match however they're spaced", () => {
  const stay = entry("Hotel", { fields: [{ label: "Confirmation", text: "HMX4-92P" }] });
  assert.equal(searchEntries([stay], "HMX492P")[0].hit?.text, "HMX4-92P");
  assert.equal(searchEntries([stay], "hmx4 92p")[0].hit?.text, "HMX4-92P");
  assert.deepEqual(titles([entry("Insurer", { fields: [{ label: "Phone", text: "+351 (21) 342-60" }] })], "3512134260"), ["Insurer"]);
  const flight = entry("TAP TP 202");
  assert.equal(searchEntries([flight], "tp202")[0].hit, null);
  // Two digits are too few to look inside codes with other spaces.
  assert.deepEqual(titles([entry("Hotel", { fields: [{ label: "Confirmation", text: "A1 2B" }] })], "12"), []);
});

test("titles that start with it come first, then codes, then the rest in the order given", () => {
  const entries = [
    entry("Lunch", { fields: [{ label: "Notes", text: "near the tram stop" }] }),
    entry("Old tram"),
    entry("Tram 28"),
  ];
  assert.deepEqual(titles(entries, "tram"), ["Tram 28", "Old tram", "Lunch"]);
  assert.deepEqual(
    titles([entry("Notes about 4821"), entry("Stay", { fields: [{ label: "Notes", text: "Door 48211" }] }), entry("Flight", { fields: [{ label: "Confirmation", text: "4821" }] })], "4821"),
    ["Notes about 4821", "Flight", "Stay"],
  );
});

test("a long note is cut around what matched", () => {
  const long = `${"Bring the adapters and a charger. ".repeat(6)}The key is in the blue box by the door. ${"Leave the towels in the bath. ".repeat(6)}`;
  const cut = snippet(long, "blue");
  assert.match(cut, /^….*blue box.*…$/);
  assert.ok(cut.length <= 95);
  assert.equal(snippet("Short  note", "note"), "Short note");
  assert.match(snippet(`${"é".normalize("NFC").repeat(200)} crème brûlée`, "brulee"), /brûlée/);
});
