import assert from "node:assert/strict";
import test from "node:test";
import { cleanVote, commentPreview, forSharing, leadingPlan, planNames, tallyVotes, VOTE_TOKEN } from "./plan-votes.ts";
import type { PlanOption } from "./planner.ts";

const sent = (input: Partial<Parameters<typeof cleanVote>[0]>) => cleanVote({ name: "Maya", works: [], favorite: "", comment: "", ...input }, 3);
const vote = (name: string, works: number[], favorite: number | null = null) => ({ name, works, favorite });

test("a favorite counts as working, and picks are kept once and in order", () => {
  assert.deepEqual(sent({ works: ["2", "0", "2"], favorite: "1" }), { name: "Maya", works: [0, 1, 2], favorite: 1, comment: null });
});

test("picks that aren't one of the plans are dropped", () => {
  assert.deepEqual(sent({ works: ["3", "-1", "1.5", "x", "", "0"], favorite: "99" }), { name: "Maya", works: [0], favorite: null, comment: null });
});

test("a vote needs a name, and a pick or a comment", () => {
  assert.deepEqual(sent({ name: "  ", works: ["0"] }), { problem: "name" });
  assert.deepEqual(sent({ comment: "  " }), { problem: "empty" });
  assert.deepEqual(sent({ comment: " Too far " }), { name: "Maya", works: [], favorite: null, comment: "Too far" });
});

test("long names and comments are cut, and a name stays on one line", () => {
  const long = sent({ name: `A\n${"b".repeat(80)}`, comment: "c".repeat(900) });
  assert.ok(!("problem" in long));
  assert.equal(long.name.length, 40);
  assert.ok(long.name.startsWith("A b"));
  assert.equal(long.comment?.length, 500);
});

test("the leading plan works for the most people, then is the most liked", () => {
  const lead = (votes: ReturnType<typeof vote>[]) => leadingPlan(tallyVotes(votes, 3));
  assert.equal(lead([vote("A", [0, 1], 0), vote("B", [1], 1), vote("C", [1, 2], 2)]), 1);
  assert.equal(lead([vote("A", [0, 1], 1), vote("B", [0, 1])]), 1);
  assert.equal(lead([vote("A", [0]), vote("B", [1])]), null);
  assert.equal(lead([vote("A", [])]), null);
  assert.equal(lead([]), null);
});

test("each plan lists who it works for", () => {
  assert.deepEqual(tallyVotes([vote("A", [0, 2], 2), vote("B", [2], 2)], 3), [
    { works: ["A"], favorites: 0 },
    { works: [], favorites: 0 },
    { works: ["A", "B"], favorites: 2 },
  ]);
});

test("a shared plan doesn't say that someone needs step-free access", () => {
  const option = {
    lines: [{ covers: ["pool", "stepFree"] }, {}],
    notCovered: [{ want: "stepFree", why: "Couldn't confirm it" }, { want: "breakfast", why: "Not offered" }],
  } as unknown as PlanOption;
  const shared = forSharing(option);
  assert.deepEqual(shared.lines[0].covers, ["pool"]);
  assert.deepEqual(shared.notCovered?.map((item) => item.want), ["breakfast"]);
  assert.doesNotMatch(JSON.stringify(shared), /stepFree/);
});

test("only a full link code is looked up", () => {
  assert.match("a".repeat(30) + "-_", VOTE_TOKEN);
  assert.doesNotMatch("short", VOTE_TOKEN);
  assert.doesNotMatch("a".repeat(32) + "/..", VOTE_TOKEN);
});

test("commentPreview fits a notification without splitting an emoji", () => {
  assert.equal(commentPreview("I can't ski,\n\n sorry!"), "I can't ski, sorry!");
  assert.equal(commentPreview("a".repeat(140)).length, 140);
  assert.equal(commentPreview("🎿".repeat(200), 5), "🎿🎿🎿🎿…");
});

test("planNames adds the place only when plans are for several places", () => {
  assert.deepEqual(planNames([{ place: "French Alps", tier: "Les Gets" }, { place: "French Alps", tier: "Valmorel" }]), ["Les Gets", "Valmorel"]);
  assert.deepEqual(planNames([{ place: "Lisbon", tier: "Budget" }, { place: "Porto", tier: "Budget" }]), ["Lisbon · Budget", "Porto · Budget"]);
  assert.deepEqual(planNames([{ tier: "Crete" }, { tier: "Malta" }]), ["Crete", "Malta"]);
});
