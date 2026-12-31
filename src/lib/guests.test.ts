import assert from "node:assert/strict";
import test from "node:test";
import { canManageGuest, mergeShare } from "./guests.ts";

test("admins, whoever added a guest and whoever pays for them can manage them", () => {
  const guest = { guestTripId: "trip", guestPayerId: "alex", guestAddedById: "sam" };
  assert.equal(canManageGuest({ id: "jordan", admin: true }, guest), true);
  assert.equal(canManageGuest({ id: "alex", admin: false }, guest), true);
  assert.equal(canManageGuest({ id: "sam", admin: false }, guest), true);
  assert.equal(canManageGuest({ id: "jordan", admin: false }, guest), false);
});

test("someone with an account is never managed as a guest", () => {
  assert.equal(canManageGuest({ id: "jordan", admin: true }, { guestTripId: null, guestPayerId: null, guestAddedById: null }), false);
});

test("merged shares keep the sum", () => {
  assert.deepEqual(mergeShare({ amount: 0.1, percent: 33.33 }, { amount: 0.2, percent: 33.34 }), { amount: 0.3, percent: 66.67 });
  assert.deepEqual(mergeShare({ amount: 5, percent: null }, { amount: 5, percent: null }), { amount: 10, percent: null });
});
