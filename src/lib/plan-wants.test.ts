import assert from "node:assert/strict";
import test from "node:test";
import { cleanWants, extrasFor, facilitiesFor, usualWants, WANT_IDS } from "./plan-wants.ts";
import { PURPOSES } from "./planner.ts";

test("only what the form offers for the trip is kept", () => {
  assert.deepEqual(cleanWants(["pool", "childcare", "skiPass", "diving", "nonsense"], "ski", true), ["skiPass", "childcare", "pool"]);
  assert.deepEqual(cleanWants(["childcare", "babyGear", "skiPass"], "ski", false), ["skiPass"]);
});

test("what's ticked to begin with is offered without children too, and every option is offered somewhere", () => {
  for (const purpose of PURPOSES) {
    for (const id of usualWants(purpose)) assert.ok((extrasFor(purpose, false) as string[]).includes(id), `${purpose}: ${id}`);
  }
  const offered = new Set<string>([...PURPOSES.flatMap((purpose) => extrasFor(purpose, true)), ...facilitiesFor("ski", true)]);
  assert.deepEqual(WANT_IDS.filter((id) => !offered.has(id)), []);
});
