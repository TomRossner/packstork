import assert from "node:assert/strict";
import { test } from "node:test";
import { itemsToAdd, mergeItems, sameName } from "./saved-packing.ts";

const item = (name: string, quantity = 1, closetItemId: string | null = null) => ({ name, quantity, closetItemId });

test("names are the same whatever the capitals, accents and spaces", () => {
  assert.ok(sameName("Crème  solaire ", "creme solaire"));
  assert.ok(!sameName("Socks", "Ski socks"));
});

test("the same thing in two bags becomes one line with both amounts", () => {
  assert.deepEqual(mergeItems([item("Socks", 3), item("Passport"), item("socks", 2)]), [item("Socks", 5), item("Passport")]);
  assert.equal(mergeItems([item("Socks", 60), item("Socks", 60)])[0].quantity, 99);
});

test("two closet pieces with the same name stay two pieces", () => {
  assert.equal(mergeItems([item("T-shirt", 1, "white"), item("T-shirt", 1, "black")]).length, 2);
  assert.equal(mergeItems([item("White tee", 1, "white"), item("My tee", 1, "white")]).length, 1);
});

test("what's already in the bags isn't added again", () => {
  const list = [item("Passport"), item("Charger"), item("T-shirt", 2, "white")];
  assert.deepEqual(itemsToAdd(list, [item("passport"), item("Old name", 1, "white")]), [item("Charger")]);
  assert.deepEqual(itemsToAdd(list, []), list);
  assert.deepEqual(itemsToAdd(list, list), []);
});

test("a list with the same thing twice adds it once", () => {
  assert.deepEqual(itemsToAdd([item("Hat"), item("hat")], []), [item("Hat", 2)]);
});
