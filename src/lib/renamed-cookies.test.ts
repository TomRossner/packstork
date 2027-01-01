import assert from "node:assert/strict";
import test from "node:test";
import { cookieRenames, savedCookie } from "./renamed-cookies.ts";

const jar = (values: Record<string, string>) => ({
  get: (name: string) => (name in values ? { value: values[name] } : undefined),
});

test("a value saved under the old name is still read, and the new name wins", () => {
  assert.equal(savedCookie(jar({ "duffle-locale": "he" }), "packstork-locale"), "he");
  assert.equal(savedCookie(jar({ "duffle-locale": "he", "packstork-locale": "fr" }), "packstork-locale"), "fr");
  assert.equal(savedCookie(jar({}), "packstork-locale"), undefined);
});

test("old cookies move to their new names and are removed", () => {
  assert.deepEqual(cookieRenames("duffle-locale=he; other=1; duffle-cookie-notice=1"), [
    "packstork-cookie-notice=1; path=/; max-age=31536000; samesite=lax",
    "duffle-cookie-notice=; path=/; max-age=0; samesite=lax",
    "packstork-locale=he; path=/; max-age=31536000; samesite=lax",
    "duffle-locale=; path=/; max-age=0; samesite=lax",
  ]);
});

test("a choice made since the rename isn't overwritten", () => {
  assert.deepEqual(cookieRenames("packstork-theme=dark; duffle-theme=light"), [
    "duffle-theme=; path=/; max-age=0; samesite=lax",
  ]);
});

test("nothing to do without old cookies", () => {
  assert.deepEqual(cookieRenames(""), []);
  assert.deepEqual(cookieRenames("packstork-locale=he"), []);
});
