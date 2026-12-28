import assert from "node:assert/strict";
import test from "node:test";
import { searchBudget } from "./search-budget.ts";

test("agents side by side can't take more than the budget", async () => {
  const budget = searchBudget(3);
  const taken = await Promise.all(Array.from({ length: 8 }, () => budget.take()));
  assert.equal(taken.filter(Boolean).length, 3);
  assert.equal(budget.used(), 3);
  assert.equal(budget.left(), 0);
});

test("a shared allowance that runs out ends the budget, and isn't counted as used", async () => {
  let shared = 1;
  const budget = searchBudget(5, async () => shared-- > 0);
  assert.equal(await budget.take(), true);
  assert.equal(await budget.take(), false);
  assert.equal(await budget.take(), false);
  assert.equal(budget.used(), 1);
  assert.equal(budget.left(), 0);
});

test("a negative budget is none", async () => {
  assert.equal(searchBudget(-4).left(), 0);
  assert.equal(await searchBudget(0).take(), false);
});
