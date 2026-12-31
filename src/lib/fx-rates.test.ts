import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { fetchRate } from "./fx-rates.ts";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

/** Answers each URL from the list, or 404. Returns the URLs asked for. */
function serve(answers: Record<string, unknown>) {
  const asked: string[] = [];
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    asked.push(url);
    const key = Object.keys(answers).find((part) => url.includes(part));
    if (!key) return new Response("no", { status: 404 });
    const answer = answers[key];
    if (answer instanceof Error) throw answer;
    return typeof answer === "number" ? new Response("", { status: answer }) : Response.json(answer);
  }) as typeof fetch;
  return asked;
}

const TODAY = "2027-01-10";

test("a past day asks for that day's rate", async () => {
  const asked = serve({ "frankfurter.dev/v1/2027-01-04": { date: "2027-01-04", rates: { USD: 1.1 } } });
  assert.deepEqual(await fetchRate("EUR", "USD", "2027-01-04", TODAY), { rate: 1.1, date: "2027-01-04" });
  assert.equal(asked.length, 1);
});

test("today, a day ahead and no day at all get the latest rate", async () => {
  for (const day of [TODAY, "2027-02-01", null, undefined]) {
    const asked = serve({ "frankfurter.dev/v1/latest": { date: "2027-01-08", rates: { USD: 1.2 } } });
    assert.deepEqual(await fetchRate("EUR", "USD", day, TODAY), { rate: 1.2, date: "2027-01-08" });
    assert.equal(asked.length, 1);
  }
});

test("a currency the central bank doesn't cover comes from the second service", async () => {
  const asked = serve({ "currency-api@2027-01-04/v1/currencies/vnd": { date: "2027-01-04", vnd: { usd: 0.0000385 } } });
  assert.deepEqual(await fetchRate("VND", "USD", "2027-01-04", TODAY), { rate: 0.0000385, date: "2027-01-04" });
  assert.ok(asked.every((url) => !url.includes("frankfurter")));
});

test("a day with no file takes the day before", async () => {
  serve({ "currency-api@2027-01-03/": { date: "2027-01-03", vnd: { usd: 0.00004 } } });
  assert.deepEqual(await fetchRate("VND", "USD", "2027-01-04", TODAY), { rate: 0.00004, date: "2027-01-03" });
});

test("the second service fills in while the first is down", async () => {
  serve({ frankfurter: new Error("down"), "currency-api@latest": { date: "2027-01-10", eur: { usd: 1.15 } } });
  assert.deepEqual(await fetchRate("EUR", "USD", null, TODAY), { rate: 1.15, date: "2027-01-10" });
});

test("says whether there is no rate or no answer", async () => {
  serve({});
  assert.equal(await fetchRate("VND", "USD", null, TODAY), "missing");
  serve({ jsdelivr: new Error("down") });
  assert.equal(await fetchRate("VND", "USD", null, TODAY), "unavailable");
  serve({ frankfurter: 503 });
  assert.equal(await fetchRate("EUR", "USD", null, TODAY), "unavailable");
});
