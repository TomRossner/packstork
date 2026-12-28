import assert from "node:assert/strict";
import test from "node:test";
import { cleanRoute, errorIdentity, errorMessage, errorStack } from "./error-text.ts";

test("cleanRoute keeps the page and drops what identifies a trip, person or link", () => {
  assert.equal(cleanRoute("/trips/cmf1abc2d0001xyz/packing?tab=2#top"), "/trips/[id]/packing");
  assert.equal(cleanRoute("/trips/plan/cmf1abc2d0001xyz"), "/trips/plan/[id]");
  assert.equal(cleanRoute("/trips/[tripId]/packing"), "/trips/[id]/packing");
  assert.equal(cleanRoute("/share/justletters"), "/share/[token]");
  assert.equal(cleanRoute("/invite/abcdef"), "/invite/[token]");
  assert.equal(cleanRoute("/vote/justletters"), "/vote/[token]");
  assert.equal(cleanRoute("https://packstork.com/reset?token=secret"), "/reset");
  assert.equal(cleanRoute("/"), "/");
  assert.equal(cleanRoute(""), null);
});

test("errorMessage takes out emails, links, codes and long quotes", () => {
  assert.equal(errorMessage(new Error("No mailbox for dana@example.com")), "No mailbox for [email]");
  assert.equal(errorMessage("GET https://user:pw@api.example.com/v1?key=abc failed"), "GET https://api.example.com/… failed");
  assert.equal(errorMessage("connect postgresql://trip:pw@localhost:5432/db"), "connect postgresql://…");
  assert.equal(errorMessage("Trip cmf1abc2d0001xyzq9 is gone"), "Trip [id] is gone");
  assert.equal(errorMessage(`Bad input "${"my long private note ".repeat(4)}"`), 'Bad input "…"');
  assert.equal(errorMessage(undefined), "Unknown error");
  assert.equal(errorMessage("x".repeat(5000)).length, 400);
});

test("errorMessage keeps only the reason from a database error, not the values in the call", () => {
  const error = new Error('\nInvalid `prisma.user.create()` invocation:\n\n{\n  data: { name: "Dana Levi" }\n}\n\nUnique constraint failed on the fields: (`email`)');
  assert.equal(errorMessage(error), "Unique constraint failed on the fields: (`email`)");
});

test("errorStack keeps the calls without the message", () => {
  assert.equal(errorStack("Error: dana@example.com\n    at run (/app/a.js:1:2)\n    at go (/app/b.js?v=secret:3:4)"), "at run (/app/a.js:1:2)\nat go (/app/b.js:3:4)");
  assert.equal(errorStack("Error: nothing else"), null);
  assert.equal(errorStack(null), null);
});

test("errorIdentity treats messages that differ in a number as the same error", () => {
  assert.equal(errorIdentity("tavily", null, "Timed out after 1501ms"), errorIdentity("tavily", null, "Timed out after 1498ms"));
  assert.notEqual(errorIdentity("tavily", "/a", "x"), errorIdentity("tavily", "/b", "x"));
});
