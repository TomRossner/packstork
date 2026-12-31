/*
 * Exchange rates from two free services. No app imports, so it is unit-tested (fx-rates.test.ts).
 *
 * Frankfurter publishes the European Central Bank's rates for about thirty currencies. Every other pair, and
 * any pair while Frankfurter is down, comes from currency-api, a daily file per currency served by jsDelivr.
 */

/** What Frankfurter covers. Asking it for anything else is a wasted call. */
const ECB = new Set([
  "AUD", "BRL", "CAD", "CHF", "CNY", "CZK", "DKK", "EUR", "GBP", "HKD", "HUF", "IDR", "ILS", "INR", "ISK",
  "JPY", "KRW", "MXN", "MYR", "NOK", "NZD", "PHP", "PLN", "RON", "SEK", "SGD", "THB", "TRY", "USD", "ZAR",
]);

const TIMEOUT_MS = 8000;
/** A day's file can be missing or not out yet; the day before is close enough. */
const DAYS_BACK = 3;

export type FoundRate = { rate: number; date: string };
type Answer = FoundRate | "missing" | "unavailable";

async function getJson(url: string): Promise<unknown | "missing" | "unavailable"> {
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (response.ok) return await response.json();
    return response.status >= 500 || response.status === 429 ? "unavailable" : "missing";
  } catch {
    return "unavailable";
  }
}

const usable = (rate: unknown): rate is number => typeof rate === "number" && Number.isFinite(rate) && rate > 0;

async function fromFrankfurter(from: string, to: string, day: string | null): Promise<Answer> {
  const data = await getJson(`https://api.frankfurter.dev/v1/${day ?? "latest"}?base=${encodeURIComponent(from)}&symbols=${encodeURIComponent(to)}`);
  if (data === "missing" || data === "unavailable") return data;
  const { date, rates } = data as { date?: string; rates?: Record<string, number> };
  const rate = rates?.[to];
  return usable(rate) && date ? { rate, date } : "missing";
}

function dayBefore(day: string, days: number) {
  return new Date(Date.parse(`${day}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10);
}

async function fromCurrencyApi(from: string, to: string, day: string | null): Promise<Answer> {
  const code = from.toLowerCase();
  let last: Answer = "missing";
  for (const version of day ? Array.from({ length: DAYS_BACK + 1 }, (_, back) => dayBefore(day, back)) : ["latest"]) {
    const data = await getJson(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${version}/v1/currencies/${encodeURIComponent(code)}.min.json`);
    if (data === "unavailable") return data;
    if (data === "missing") continue;
    const file = data as { date?: string } & Record<string, unknown>;
    const rate = (file[code] as Record<string, unknown> | undefined)?.[to.toLowerCase()];
    if (usable(rate) && file.date) return { rate, date: file.date };
    last = "missing";
  }
  return last;
}

/**
 * What one `from` is worth in `to`: on a past day (YYYY-MM-DD), or now without one. A day that is today or still
 * ahead gets the latest rate. Says "missing" when no service has the pair, and "unavailable" when none answered.
 */
export async function fetchRate(from: string, to: string, day?: string | null, today = new Date().toISOString().slice(0, 10)): Promise<Answer> {
  const past = day && day < today ? day : null;
  let answer: Answer = "missing";
  if (ECB.has(from) && ECB.has(to)) {
    answer = await fromFrankfurter(from, to, past);
    if (typeof answer !== "string") return answer;
  }
  const other = await fromCurrencyApi(from, to, past);
  if (typeof other !== "string") return other;
  return answer === "unavailable" || other === "unavailable" ? "unavailable" : "missing";
}
