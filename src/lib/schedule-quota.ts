/*
 * AeroDataBox's monthly allowance is shared by the planner, the Look up button and the checks of saved flights
 * (400 units on the free plan, and a day's departures from one airport cost 4). The planner is the hungriest and
 * can do without, so it stops while some is left for the other two. Kept in memory from the service's own
 * headers: after a restart, the first call tells again.
 */

/** Units the planner leaves for looking up and checking people's own flights. */
export const KEPT_FOR_FLIGHTS = 100;

let left: number | null = null;
let resetsAt = 0;

/** Takes note of what a response says is left. */
export function noteQuota(headers: Headers, now = Date.now()) {
  const remaining = Number(headers.get("x-ratelimit-api-units-remaining") ?? NaN);
  const seconds = Number(headers.get("x-ratelimit-api-units-reset") ?? NaN);
  if (!Number.isFinite(remaining)) return;
  left = remaining;
  resetsAt = Number.isFinite(seconds) ? now + seconds * 1000 : now + 60 * 60 * 1000;
}

/** Whether the planner may still look schedules up. */
export function plannerMayLookUp(now = Date.now()) {
  return left === null || now >= resetsAt || left > KEPT_FOR_FLIGHTS;
}
