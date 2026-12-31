import assert from "node:assert/strict";
import test from "node:test";
import { isPollKind, leadingOptions, readPollOptions, readWebLink, unansweredPolls } from "./trip-polls.ts";

test("empty rows are dropped, links get https:// and repeats go", () => {
  assert.deepEqual(readPollOptions(["  Sea  View ", "", "Tasca", "sea view"], ["Near  the port", "", "", ""], ["example.com/a", "", "", "https://example.com/a"]), {
    options: [
      { title: "Sea View", note: "Near  the port", link: "https://example.com/a" },
      { title: "Tasca", note: null, link: null },
    ],
  });
});

test("a note or link without a name is a mistake, not an empty row", () => {
  assert.deepEqual(readPollOptions([""], ["by the river"], [""]), { error: "optionTitle" });
  assert.deepEqual(readPollOptions([""], [""], ["example.com"]), { error: "optionTitle" });
});

test("only web links are taken", () => {
  assert.equal(readWebLink(""), null);
  assert.equal(readWebLink(null), null);
  assert.equal(readWebLink("javascript:alert(1)"), "invalid");
  assert.equal(readWebLink("not a link"), "invalid");
  assert.equal(readWebLink("localhost"), "invalid");
  assert.deepEqual(readPollOptions(["A"], [""], ["javascript:alert(1)"]), { error: "optionLink" });
});

test("the leaders are every option that ties for the most votes", () => {
  assert.deepEqual(leadingOptions([{ id: "a", votes: 0 }, { id: "b", votes: 0 }]), []);
  assert.deepEqual(leadingOptions([{ id: "a", votes: 2 }, { id: "b", votes: 1 }, { id: "c", votes: 2 }]), ["a", "c"]);
  assert.deepEqual(leadingOptions([]), []);
});

test("only open votes someone hasn't answered are waiting for them", () => {
  const poll = (id: string, closed: boolean, ...voters: string[]) => ({ id, closed, options: [{ voters: [] }, { voters: voters.map((voter) => ({ id: voter })) }] });
  const polls = [poll("answered", false, "sam", "alex"), poll("waiting", false, "alex"), poll("closed", true, "alex"), poll("new", false)];
  assert.deepEqual(unansweredPolls(polls, "sam").map((one) => one.id), ["waiting", "new"]);
});

test("isPollKind accepts only the listed kinds", () => {
  assert.equal(isPollKind("STAY"), true);
  assert.equal(isPollKind("FLIGHT"), false);
  assert.equal(isPollKind(null), false);
});
