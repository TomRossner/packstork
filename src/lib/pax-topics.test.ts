import assert from "node:assert/strict";
import test from "node:test";
import { paxTopic } from "./pax-topics.ts";

test("only a known topic starts a question for Pax", () => {
  assert.equal(paxTopic("stays"), "stays");
  assert.equal(paxTopic("delete everything"), null);
  assert.equal(paxTopic(["stays", "todos"]), null);
  assert.equal(paxTopic(undefined), null);
});
