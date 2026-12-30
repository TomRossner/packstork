import assert from "node:assert/strict";
import test from "node:test";
import { CLOSET_BASICS, type ClosetBasic } from "./closet-basics.ts";
import { cleanClothing, clothingKey, MAX_PER_PHOTO, type RawClothing } from "./closet-facts.ts";

const raw = (name: string | null, box: number[] | null, more: Partial<RawClothing> = {}): RawClothing => ({
  name, box, description: null, slot: "TSHIRT", tempMin: 18, tempMax: 30, conditions: [], activities: [], goreTex: false, driFit: false, quantity: 1, ...more,
});

test("an item lying clear of the others gets its place in the photo", () => {
  const [one, two] = cleanClothing([raw("White T-shirt", [100, 100, 500, 400]), raw("Blue T-shirt", [100, 420, 500, 800])]);
  assert.deepEqual(one.box, { top: 0.1, left: 0.1, bottom: 0.5, right: 0.4 });
  assert.ok(two.box);
});

test("something lying on another item isn't cut out, but what's under it is", () => {
  const [jeans, belt] = cleanClothing([raw("Jeans", [0, 0, 900, 500], { slot: "JEANS" }), raw("Belt", [100, 100, 200, 400], { slot: "ACCESSORY" })]);
  assert.ok(jeans.box);
  assert.equal(belt.box, null);
});

test("a place that makes no sense is left out, not the item", () => {
  for (const box of [null, [1, 2, 3], [500, 100, 100, 400], [0, 0, 10, 900], [0, 0, 1200, 900], [NaN, 0, 500, 500]]) {
    const [item] = cleanClothing([raw("T-shirt", box)]);
    assert.equal(item.box, null);
  }
});

test("items without a name or a known type are dropped, and the rest tidied", () => {
  const items = cleanClothing([raw(null, null), raw("Lamp", null, { slot: "LAMP" }), raw("  Rain   jacket ", null, { slot: "RAIN_JACKET", quantity: 0, tempMin: 20, tempMax: 5, conditions: ["RAIN", "FOG"] })]);
  assert.equal(items.length, 1);
  assert.deepEqual([items[0].name, items[0].quantity, items[0].tempMin, items[0].tempMax, items[0].conditions], ["Rain jacket", 1, 5, 20, ["RAIN"]]);
  assert.equal(cleanClothing(Array.from({ length: 50 }, (_, index) => raw(`Sock ${index}`, null))).length, MAX_PER_PHOTO);
});

test("the same piece is known by type and name", () => {
  assert.equal(clothingKey({ name: " Black  Jeans", slot: "JEANS" }), clothingKey({ name: "black jeans", slot: "JEANS" }));
  assert.notEqual(clothingKey({ name: "Black", slot: "JEANS" }), clothingKey({ name: "Black", slot: "SHOES" }));
});

test("each basic is listed once, with its temperatures the right way round", () => {
  const basics: ClosetBasic[] = CLOSET_BASICS.flatMap((group) => [...group.items]);
  assert.equal(new Set(basics.map((item) => item.id)).size, basics.length);
  assert.ok(basics.every((item) => !item.temps || item.temps[0] < item.temps[1]));
});
