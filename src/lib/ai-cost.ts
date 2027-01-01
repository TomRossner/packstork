/* What AI and web searches cost to run, worked out from the tokens each call used. */

export type Tokens = {
  /** All input, the cached part included. */
  inputTokens: number;
  cachedTokens: number;
  cacheWriteTokens: number;
  outputTokens: number;
};

export const NO_TOKENS: Readonly<Tokens> = { inputTokens: 0, cachedTokens: 0, cacheWriteTokens: 0, outputTokens: 0 };

/** The part of the AI SDK's usage that's kept. */
type Usage = {
  inputTokens?: number;
  outputTokens?: number;
  inputTokenDetails?: { cacheReadTokens?: number; cacheWriteTokens?: number };
};

/** Adds what one call used to a total. */
export function addUsage(total: Tokens, usage: Usage | undefined) {
  total.inputTokens += usage?.inputTokens ?? 0;
  total.cachedTokens += usage?.inputTokenDetails?.cacheReadTokens ?? 0;
  total.cacheWriteTokens += usage?.inputTokenDetails?.cacheWriteTokens ?? 0;
  total.outputTokens += usage?.outputTokens ?? 0;
}

export function sumTokens(all: readonly Tokens[]): Tokens {
  const sum = (key: keyof Tokens) => all.reduce((total, one) => total + one[key], 0);
  return { inputTokens: sum("inputTokens"), cachedTokens: sum("cachedTokens"), cacheWriteTokens: sum("cacheWriteTokens"), outputTokens: sum("outputTokens") };
}

/** US dollars for a million tokens, from Neon's list of models (neon.com/models.json, 30 December 2026). Add a model here when one of the *_MODEL settings changes. */
const PRICES: Record<string, { input: number; cached: number; cacheWrite: number; output: number }> = {
  "claude-sonnet-5-6": { input: 2, cached: 0.1, cacheWrite: 2.5, output: 10 },
  "gemini-3-flash": { input: 0.5, cached: 0.05, cacheWrite: 0.5, output: 3 },
};

/** Dollars for one web search past Tavily's free 1,000 a month. Counted for each one, so the cost isn't understated as use grows. */
const SEARCH_PRICE = 0.008;

/** What some use cost in dollars, or null for a model without a price here. */
export function costOf(model: string, tokens: Tokens, searches = 0) {
  const price = PRICES[model];
  if (!price) return null;
  const plain = Math.max(0, tokens.inputTokens - tokens.cachedTokens - tokens.cacheWriteTokens);
  const dollars = plain * price.input + tokens.cachedTokens * price.cached + tokens.cacheWriteTokens * price.cacheWrite + tokens.outputTokens * price.output;
  return dollars / 1_000_000 + searches * SEARCH_PRICE;
}
