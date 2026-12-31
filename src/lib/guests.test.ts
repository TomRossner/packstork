import assert from "node:assert/strict";
import test from "node:test";
import { canManageGuest, coverGuests, mergeShare, withGuestsOf } from "./guests.ts";

const payers = new Map([
  ["mia", "alex"],
  ["leo", "alex"],
]);
const net = (rows: { userId: string; net: number }[], id: string) => rows.find((row) => row.userId === id)?.net;

test("a child's part counts as the parent's, and the balances still add up", () => {
  const rows = coverGuests(
    [
      { userId: "alex", net: 60.1 },
      { userId: "sam", net: -20 },
      { userId: "mia", net: -20.05 },
      { userId: "leo", net: -20.05 },
    ],
    payers,
  );
  assert.equal(rows.length, 2);
  assert.equal(net(rows, "alex"), 20);
  assert.equal(net(rows, "sam"), -20);
});

test("a parent who paid nothing still owes for their child", () => {
  assert.deepEqual(coverGuests([{ userId: "mia", net: -12.5 }], payers), [{ userId: "alex", net: -12.5 }]);
});

test("a guest who pays their own part keeps their own balance", () => {
  const rows = [
    { userId: "sam", net: 10 },
    { userId: "noa", net: -10 },
  ];
  assert.deepEqual(coverGuests(rows, payers), rows);
});

test("your share takes in the guests you pay for", () => {
  assert.deepEqual(withGuestsOf("alex", payers), ["alex", "mia", "leo"]);
  assert.deepEqual(withGuestsOf("sam", payers), ["sam"]);
});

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
