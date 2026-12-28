import assert from "node:assert/strict";
import test from "node:test";
import { storbertTopic } from "./storbert-topics.ts";

test("only a known topic starts a question for Storbert", () => {
  assert.equal(storbertTopic("stays"), "stays");
  assert.equal(storbertTopic("delete everything"), null);
  assert.equal(storbertTopic(["stays", "todos"]), null);
  assert.equal(storbertTopic(undefined), null);
});
