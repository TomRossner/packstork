import assert from "node:assert/strict";
import test from "node:test";
import { commentHref, commentKeyOf, readCommentKey } from "./comment-targets.ts";

const none = { activityId: null, scheduleItemId: null, stayId: null, flightId: null, transportId: null, pollId: null };

test("a key names one thing, both ways", () => {
  assert.deepEqual(readCommentKey("plan-cmf1abc"), { kind: "plan", id: "cmf1abc" });
  assert.equal(commentKeyOf({ ...none, scheduleItemId: "cmf1abc" }), "plan-cmf1abc");
  assert.equal(commentKeyOf(none), null);
});

test("anything else is refused", () => {
  for (const key of ["", "plan", "plan-", "expense-cmf1abc", "plan-a/b", "constructor-a", null, 3]) assert.equal(readCommentKey(key), null);
});

test("a notice opens the page the thing is on", () => {
  assert.equal(commentHref("t", "stay", "s", "c1"), "/trips/t/stays?comments=stay-s&c=c1");
  assert.equal(commentHref("t", "poll", "p", "c1"), "/trips/t/votes?comments=poll-p&c=c1");
  assert.equal(commentHref("t", "flight", "f", "c1"), "/trips/t/schedule?comments=flight-f&c=c1");
});
