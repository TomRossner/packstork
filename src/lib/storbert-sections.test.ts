import assert from "node:assert/strict";
import test from "node:test";
import { storbertSection } from "./storbert-sections.ts";

test("a question's section is one with a Storbert button, or none", () => {
  assert.equal(storbertSection("stays"), "stays");
  assert.equal(storbertSection("delete everything"), null);
  assert.equal(storbertSection(["stays", "todos"]), null);
  assert.equal(storbertSection(null), null);
});
