import assert from "node:assert/strict";
import test from "node:test";
import { addUsage, costOf, NO_TOKENS, sumTokens } from "./ai-cost.ts";

test("cached input is priced apart from the rest", () => {
  const tokens = { inputTokens: 1_000_000, cachedTokens: 600_000, cacheWriteTokens: 200_000, outputTokens: 100_000 };
  // 200,000 plain at $2, 600,000 read at $0.10, 200,000 written at $2.50, 100,000 out at $10.
  assert.equal(costOf("claude-sonnet-5-6", tokens)!.toFixed(4), (0.4 + 0.06 + 0.5 + 1).toFixed(4));
});

test("web searches add to the cost, and a model without a price has none", () => {
  assert.equal(costOf("gemini-3-flash", NO_TOKENS, 10)!.toFixed(3), "0.080");
  assert.equal(costOf("some-new-model", NO_TOKENS, 10), null);
});

test("usage adds up over calls, with missing numbers as none", () => {
  const total = { ...NO_TOKENS };
  addUsage(total, { inputTokens: 10, outputTokens: 2, inputTokenDetails: { cacheReadTokens: 4 } });
  addUsage(total, undefined);
  addUsage(total, { inputTokens: 5 });
  assert.deepEqual(total, { inputTokens: 15, cachedTokens: 4, cacheWriteTokens: 0, outputTokens: 2 });
  assert.equal(sumTokens([total, total]).inputTokens, 30);
  assert.equal(NO_TOKENS.inputTokens, 0);
});
