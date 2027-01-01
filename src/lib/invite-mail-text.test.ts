import assert from "node:assert/strict";
import test from "node:test";
import { nameForMail } from "./invite-mail-text.ts";

test("nameForMail keeps ordinary names", () => {
  assert.equal(nameForMail("Dana"), "Dana");
  assert.equal(nameForMail("St. Louis & Co. 2027"), "St. Louis & Co. 2027");
  assert.equal(nameForMail("טיול ליפן"), "טיול ליפן");
});

test("nameForMail drops anything a mail app would turn into a link", () => {
  for (const value of ["Win at https://evil.example", "www.evil", "Go to evil.com now", "", "  ", null]) {
    assert.equal(nameForMail(value), null);
  }
});

test("nameForMail keeps to one short line", () => {
  assert.equal(nameForMail("Rome\r\nBcc: someone"), "Rome Bcc: someone");
  const long = nameForMail("a".repeat(200))!;
  assert.equal([...long].length, 80);
  assert.ok(long.endsWith("…"));
});
