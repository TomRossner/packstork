import assert from "node:assert/strict";
import test from "node:test";
import { acrossTrips, buildSettlers, equalShares, foldBalances, settlesWith } from "./households.ts";

const accounts = new Set(["alex", "sam", "dana", "tom"]);
const payers = new Map([["mia", "tom"]]);
const households = [
  { userId: "tom", householdId: "h1" },
  { userId: "dana", householdId: "h1" },
];
const net = (rows: { userId: string; net: number }[], id: string) => rows.find((row) => row.userId === id)?.net;
const sum = (rows: { amount: number }[]) => Math.round(rows.reduce((total, row) => total + row.amount * 100, 0)) / 100;

test("a household is one balance, with the child one of them pays for", () => {
  const settlers = buildSettlers({ payers, households, accounts, viewerId: "alex" });
  assert.deepEqual(new Map([...settlers].sort()), new Map([["mia", "dana"], ["tom", "dana"]]));
  const rows = foldBalances(
    [
      { userId: "alex", net: 60.1 },
      { userId: "dana", net: 20 },
      { userId: "tom", net: -40.05 },
      { userId: "mia", net: -40.05 },
    ],
    settlers,
  );
  assert.equal(rows.length, 2);
  assert.equal(net(rows, "dana"), -60.1);
  assert.equal(net(rows, "alex"), 60.1);
});

test("the viewer stands for their own household", () => {
  const settlers = buildSettlers({ payers, households, accounts, viewerId: "tom" });
  assert.deepEqual(settlesWith("tom", settlers).sort(), ["dana", "mia", "tom"]);
  assert.deepEqual(settlesWith("alex", settlers), ["alex"]);
});

test("someone who left the trip counts with their household, but doesn't stand for it", () => {
  const settlers = buildSettlers({ payers: new Map(), households, accounts: new Set(["alex", "tom"]), viewerId: "alex" });
  assert.equal(settlers.get("dana"), "tom");
});

test("a guest goes with whoever pays for them, even if they were in a household of their own", () => {
  const settlers = buildSettlers({
    payers: new Map([["mia", "alex"]]),
    households: [...households, { userId: "mia", householdId: "h1" }],
    accounts,
    viewerId: "sam",
  });
  assert.equal(settlers.get("mia"), "alex");
});

test("a parent who paid nothing still owes for their child", () => {
  const settlers = buildSettlers({ payers, households: [], accounts, viewerId: "sam" });
  assert.deepEqual(foldBalances([{ userId: "mia", net: -12.5 }], settlers), [{ userId: "tom", net: -12.5 }]);
});

test("an equal split is per person", () => {
  const shares = equalShares(100, ["alex", "dana", "tom"]);
  assert.deepEqual(shares.map((share) => share.amount), [33.34, 33.33, 33.33]);
});

test("an equal split by household counts a family once", () => {
  const settlers = buildSettlers({ payers, households, accounts, viewerId: "alex" });
  const shares = equalShares(100, ["alex", "sam", "dana", "tom", "mia"], settlers);
  const of = (...ids: string[]) => sum(shares.filter((share) => ids.includes(share.userId)));
  assert.equal(sum(shares), 100);
  assert.equal(of("alex"), 33.34);
  assert.equal(of("sam"), 33.33);
  assert.equal(of("dana", "tom", "mia"), 33.33);
  assert.deepEqual(shares.map((share) => share.userId), ["alex", "sam", "dana", "tom", "mia"]);
});

test("an amount too small for everyone still adds up", () => {
  const settlers = buildSettlers({ payers, households, accounts, viewerId: "alex" });
  assert.equal(sum(equalShares(0.01, ["alex", "dana", "tom", "mia"], settlers)), 0.01);
});

test("trips with the same people are set off against each other, one currency at a time", () => {
  const { totals, entries } = acrossTrips([
    { tripId: "lisbon", currency: "USD", amount: 40, people: ["sam"] },
    { tripId: "rome", currency: "USD", amount: -25, people: ["sam"] },
    { tripId: "oslo", currency: "EUR", amount: 12, people: ["sam"] },
    { tripId: "rome", currency: "USD", amount: -5, people: ["tom", "dana"] },
    { tripId: "lisbon", currency: "USD", amount: 5, people: ["dana", "tom"] },
  ]);
  const [sam, family] = entries;
  assert.deepEqual(totals, [{ currency: "USD", amount: 15 }, { currency: "EUR", amount: 12 }]);
  assert.deepEqual(sam.totals, [{ currency: "USD", amount: 15 }, { currency: "EUR", amount: 12 }]);
  assert.equal(sam.items.length, 3);
  assert.deepEqual(family.totals, []);
  assert.equal(family.items.length, 2);
});
