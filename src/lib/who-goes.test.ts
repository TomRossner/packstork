import assert from "node:assert/strict";
import test from "node:test";
import { isFor, readWho } from "./who-goes.ts";

const form = (asked: boolean, ...ids: string[]) => {
  const data = new FormData();
  if (asked) data.set("whoAsked", "1");
  for (const id of ids) data.append("traveler", id);
  return data;
};
const members = ["sam", "alex", "jordan"];

test("everyone ticked is kept as everyone, some as those people", () => {
  assert.deepEqual(readWho(form(true, "alex", "sam", "jordan"), members), { who: [] });
  assert.deepEqual(readWho(form(true, "alex", "stranger"), members), { who: ["alex"] });
});

test("nobody ticked is a mistake, a form that didn't ask changes nothing", () => {
  assert.deepEqual(readWho(form(true), members), { error: "chooseTraveler" });
  assert.deepEqual(readWho(form(true, "stranger"), members), { error: "chooseTraveler" });
  assert.deepEqual(readWho(form(false), members), { who: null });
});

test("a plan for nobody in particular is for everyone", () => {
  assert.equal(isFor([], ["sam"]), true);
  assert.equal(isFor(["alex"], ["sam", "alex"]), true);
  assert.equal(isFor(["alex"], ["sam"]), false);
});
