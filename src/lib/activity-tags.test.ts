import assert from "node:assert/strict";
import { test } from "node:test";
import { ACTIVITY_KINDS, cleanActivityTags, needsSwimwear, shownActivityTags, tagOfKind } from "./activity-tags.ts";
import { ACTIVITY_TAGS } from "./constants.ts";

test("every kind belongs to the tag it's listed under", () => {
  for (const [tag, kinds] of Object.entries(ACTIVITY_KINDS)) {
    assert.ok((ACTIVITY_TAGS as readonly string[]).includes(tag));
    for (const kind of kinds) assert.equal(tagOfKind(kind), tag);
  }
});

test("a tag keeps one kind, and a general one keeps none", () => {
  assert.deepEqual(cleanActivityTags(["SPORT", "SPORT_SKI", "SPORT_GOLF", "CITY"]), ["SPORT", "SPORT_SKI", "CITY"]);
  assert.deepEqual(cleanActivityTags(["SPORT"]), ["SPORT"]);
});

test("a kind alone brings its tag, and unknown ones are dropped", () => {
  assert.deepEqual(cleanActivityTags(["EVENT_CONCERT", "SPORT_CHESS", "EVERYDAY", "nope"]), ["EVENT", "EVENT_CONCERT"]);
});

test("the limit counts tags, not their kinds", () => {
  assert.deepEqual(cleanActivityTags(["SPORT_SKI", "DINNER", "CITY"], 2), ["SPORT", "SPORT_SKI", "DINNER"]);
});

test("a kind is shown in place of its tag", () => {
  assert.deepEqual(shownActivityTags(["SPORT", "SPORT_SKI", "DINNER"]), ["SPORT_SKI", "DINNER"]);
  assert.deepEqual(shownActivityTags(["SPORT"]), ["SPORT"]);
});

test("swimwear for the beach and for water sports, not for skiing", () => {
  assert.ok(needsSwimwear(["BEACH"]));
  assert.ok(needsSwimwear(["SPORT", "SPORT_SWIM"]));
  assert.ok(!needsSwimwear(["SPORT", "SPORT_SKI"]));
});
