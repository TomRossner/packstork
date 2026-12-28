import assert from "node:assert/strict";
import test from "node:test";
import { KEPT_FOR_FLIGHTS, noteQuota, plannerMayLookUp } from "./schedule-quota.ts";

const says = (remaining: number, reset: number) => new Headers({ "x-ratelimit-api-units-remaining": String(remaining), "x-ratelimit-api-units-reset": String(reset) });

test("the planner stops while some of the month is left for people's own flights, until it resets", () => {
  const now = Date.now();
  assert.equal(plannerMayLookUp(now), true);
  noteQuota(says(KEPT_FOR_FLIGHTS + 1, 600), now);
  assert.equal(plannerMayLookUp(now), true);
  noteQuota(says(KEPT_FOR_FLIGHTS, 600), now);
  assert.equal(plannerMayLookUp(now), false);
  noteQuota(new Headers(), now);
  assert.equal(plannerMayLookUp(now), false);
  assert.equal(plannerMayLookUp(now + 600_000), true);
  noteQuota(says(-28, 600), now);
  assert.equal(plannerMayLookUp(now), false);
});
