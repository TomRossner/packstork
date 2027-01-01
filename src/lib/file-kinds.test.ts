import assert from "node:assert/strict";
import test from "node:test";
import { FILE_KINDS, FILE_PLACES, misfit, placeOf, tripDocumentKind } from "./file-kinds.ts";

test("every kind of file fits the place it belongs to", () => {
  for (const kind of FILE_KINDS) assert.equal(misfit(placeOf(kind), kind), null, kind);
});

test("a file nobody can tell is never called wrong", () => {
  for (const place of FILE_PLACES) {
    assert.equal(misfit(place, null), null);
    assert.equal(misfit(place, undefined), null);
  }
});

test("only a policy passes as insurance, even when some details were read", () => {
  for (const kind of FILE_KINDS) assert.equal(misfit("insurance", kind, true), kind === "INSURANCE" ? null : kind);
});

test("a booking with a price can be an expense, a passport or policy can't", () => {
  assert.equal(misfit("expense", "STAY", true), null);
  assert.equal(misfit("expense", "STAY", false), "STAY");
  assert.equal(misfit("expense", "IDENTITY", true), "IDENTITY");
  assert.equal(misfit("expense", "INSURANCE", true), "INSURANCE");
});

test("bookings that were found are kept, whatever the file is called", () => {
  assert.equal(misfit("booking", "RECEIPT", true), null);
  assert.equal(misfit("booking", "RECEIPT", false), "RECEIPT");
});

test("your own documents take other papers, but not bookings", () => {
  assert.equal(misfit("identity", "OTHER"), null);
  assert.equal(misfit("identity", "STAY"), "STAY");
});

test("the trip's documents only ask about what's private or counts as cover", () => {
  assert.deepEqual(FILE_KINDS.filter((kind) => misfit("document", kind)), ["INSURANCE", "IDENTITY"]);
  assert.equal(tripDocumentKind("FLIGHT"), "TICKET");
  assert.equal(tripDocumentKind("STAY"), "BOOKING");
});
