import assert from "node:assert/strict";
import test from "node:test";
import { sharesInBase } from "./base-shares.ts";

const total = (shares: Map<string, number>) => Math.round([...shares.values()].reduce((sum, share) => sum + share * 100, 0));
const expense = (amountInBase: number, fxRate: number, amounts: number[]) => ({ amountInBase, fxRate, shares: amounts.map((amount, index) => ({ userId: `u${index}`, amount })) });

test("shares in the trip's currency add up to what the expense came to", () => {
  // €100 in three at 1.1035: 36.79 + 36.78 + 36.78 rounds to 110.35 only with the right cents.
  for (const rate of [1.1035, 1.08333, 0.2741, 3.6472, 0.0067]) {
    for (const amounts of [[33.34, 33.33, 33.33], [10.5, 10.5], [25, 25, 25, 25], [0.01, 99.99]]) {
      const amount = amounts.reduce((sum, one) => sum + one, 0);
      const inBase = Math.round(amount * rate * 100) / 100;
      assert.equal(total(sharesInBase(expense(inBase, rate, amounts))), Math.round(inBase * 100), `${rate} ${amounts}`);
    }
  }
});

test("equal shares differ by a cent at most, always the same way", () => {
  const shares = sharesInBase(expense(10, 0.4, [8.34, 8.33, 8.33]));
  assert.deepEqual([...shares.values()], [3.34, 3.33, 3.33]);
  assert.deepEqual(sharesInBase(expense(10, 0.4, [8.34, 8.33, 8.33])), shares);
});

test("in the trip's own currency nothing changes, and wrong shares are left alone", () => {
  assert.deepEqual([...sharesInBase(expense(30, 1, [10, 12.5, 7.5])).values()], [10, 12.5, 7.5]);
  assert.deepEqual([...sharesInBase(expense(30, 1, [10, 10])).values()], [10, 10]);
});
