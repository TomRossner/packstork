import assert from "node:assert/strict";
import test from "node:test";
import { budgetTotal, categoryTotals } from "./spending.ts";

test("spending adds up by category, most first, without payments between travelers", () => {
  assert.deepEqual(
    categoryTotals([
      { category: "FOOD", amountInBase: "20.10" },
      { category: "STAY", amountInBase: 300 },
      { category: "FOOD", amountInBase: 10.2 },
      { category: "SETTLEMENT", amountInBase: 500 },
    ]),
    [
      { category: "STAY", amount: 300 },
      { category: "FOOD", amount: 30.3 },
    ],
  );
});

test("the budget adds tables in other currencies, and names those without a rate", () => {
  const tables = [
    { currency: "USD", rows: [{ amount: "100" }, { amount: 50 }] },
    { currency: "EUR", rows: [{ amount: 100 }] },
    { currency: "JPY", rows: [{ amount: 9000 }] },
  ];
  assert.deepEqual(budgetTotal(tables, "USD", { EUR: 1.25, JPY: null }), { total: 275, missing: ["JPY"] });
});
