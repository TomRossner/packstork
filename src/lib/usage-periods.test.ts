import assert from "node:assert/strict";
import test from "node:test";
import { isAdminEmail } from "./admin-emails.ts";
import { bucketStarts, fillBuckets, niceMax, PERIODS, periodOf } from "./usage-periods.ts";

test("only listed emails run the app, and nobody when there's no list", () => {
  assert.equal(isAdminEmail("Me@Example.com", "other@example.com, me@example.com"), true);
  assert.equal(isAdminEmail("me@example.com", "notme@example.com"), false);
  assert.equal(isAdminEmail("me@example.com", ""), false);
  assert.equal(isAdminEmail("me@example.com", undefined), false);
  assert.equal(isAdminEmail("", ","), false);
  assert.equal(isAdminEmail(null, "me@example.com"), false);
});

test("an unknown period falls back to 30 days", () => {
  assert.equal(periodOf("7").days, 7);
  assert.equal(periodOf("9999").days, 30);
  assert.equal(periodOf(["7", "30"]).days, 30);
});

test("columns cover the whole period, across a clock change", () => {
  assert.deepEqual(bucketStarts("2027-03-26", { days: 4, bucket: 1 } as never), ["2027-03-26", "2027-03-27", "2027-03-28", "2027-03-29"]);
  for (const period of PERIODS) assert.equal(bucketStarts("2027-01-01", period).length * period.bucket, period.days);
});

test("quiet days are 0, and a row outside the period is left out", () => {
  assert.deepEqual(fillBuckets([{ bucket: 1, count: 3 }, { bucket: 9, count: 1 }], 3), [0, 3, 0]);
});

test("the scale is round and splits in half", () => {
  for (const [largest, top] of [[0, 2], [1, 2], [3, 4], [5, 10], [11, 20], [30, 40], [41, 50], [99, 100], [100, 100]]) assert.equal(niceMax(largest), top);
});
