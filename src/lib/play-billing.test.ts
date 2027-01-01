import assert from "node:assert/strict";
import test from "node:test";
import { noticeToken, purchaseCounts, readPurchase, type GooglePurchase } from "./play-billing.ts";

const now = Date.parse("2027-03-10T12:00:00Z");
const inHours = (hours: number) => new Date(now + hours * 60 * 60 * 1000).toISOString();
const google = (state: string, hours: number, renews: boolean): GooglePurchase => ({
  subscriptionState: `SUBSCRIPTION_STATE_${state}`,
  startTime: "2027-02-10T12:00:00Z",
  acknowledgementState: "ACKNOWLEDGEMENT_STATE_PENDING",
  lineItems: [{ productId: "premium", expiryTime: inHours(hours), autoRenewingPlan: { autoRenewEnabled: renews } }],
});
const counts = (...args: Parameters<typeof google>) => purchaseCounts(readPurchase(google(...args), "premium")!, now);

test("paid time counts, and so does time Google is retrying a payment for", () => {
  assert.equal(counts("ACTIVE", 24, true), true);
  assert.equal(counts("IN_GRACE_PERIOD", 24, true), true);
  assert.equal(counts("CANCELED", 24, false), true);
});

test("nothing counts once the paid time is over or access is held back", () => {
  assert.equal(counts("CANCELED", -1, false), false);
  assert.equal(counts("ON_HOLD", 24, true), false);
  assert.equal(counts("PAUSED", 24, true), false);
  assert.equal(counts("EXPIRED", 24, false), false);
  assert.equal(counts("ACTIVE", -1, false), false);
});

test("one that renews has a few hours for the news of its renewal to arrive", () => {
  assert.equal(counts("ACTIVE", -1, true), true);
  assert.equal(counts("ACTIVE", -7, true), false);
});

test("a payment on its way has no end date and doesn't count yet", () => {
  const pending = readPurchase({ subscriptionState: "SUBSCRIPTION_STATE_PENDING", lineItems: [{ productId: "premium" }] }, "premium")!;
  assert.equal(pending.state, "pending");
  assert.equal(pending.acknowledged, false);
  assert.equal(purchaseCounts(pending, now), false);
});

test("another product or an unknown state isn't Premium", () => {
  assert.equal(readPurchase(google("ACTIVE", 24, true), "stickers"), null);
  assert.equal(readPurchase(google("NEW_THING", 24, true), "premium"), null);
  assert.equal(readPurchase({}, "premium"), null);
});

test("Google's messages give the purchase they're about, for this app only", () => {
  const encode = (notice: object) => Buffer.from(JSON.stringify(notice)).toString("base64");
  assert.equal(noticeToken(encode({ packageName: "app", subscriptionNotification: { notificationType: 2, purchaseToken: "one" } }), "app"), "one");
  assert.equal(noticeToken(encode({ packageName: "app", voidedPurchaseNotification: { purchaseToken: "two" } }), "app"), "two");
  assert.equal(noticeToken(encode({ packageName: "other", subscriptionNotification: { purchaseToken: "one" } }), "app"), null);
  assert.equal(noticeToken(encode({ packageName: "app", testNotification: { version: "1.0" } }), "app"), null);
  assert.equal(noticeToken("not json", "app"), null);
});
