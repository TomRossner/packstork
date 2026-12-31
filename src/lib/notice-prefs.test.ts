import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { noticeDelivery, noticeGroup, summaryDue } from "./notice-prefs.ts";

const all = { mutedNotices: [] as string[], dailySummary: false, tripMuted: false };

test("news can be turned off, muted with its trip, or kept for the evening", () => {
  assert.equal(noticeDelivery("money", all), "now");
  assert.equal(noticeDelivery("money", { ...all, mutedNotices: ["money"] }), "skip");
  assert.equal(noticeDelivery("money", { ...all, tripMuted: true }), "skip");
  assert.equal(noticeDelivery("money", { ...all, dailySummary: true }), "later");
});

test("reminders come at once, even from a muted trip, unless they are turned off", () => {
  assert.equal(noticeDelivery("reminders", { ...all, tripMuted: true, dailySummary: true }), "now");
  assert.equal(noticeDelivery("reminders", { ...all, mutedNotices: ["reminders"] }), "skip");
});

test("invitations always come", () => {
  assert.equal(noticeGroup("INVITE", "invited"), null);
  assert.equal(noticeDelivery(null, { mutedNotices: ["people", "plans"], dailySummary: true, tripMuted: true }), "now");
});

test("an airline's change is a reminder, a traveler's edit is a plan", () => {
  assert.equal(noticeGroup("FLIGHT", "flightChanged"), "reminders");
  assert.equal(noticeGroup("FLIGHT", "flightUpdated"), "plans");
  assert.equal(noticeGroup("EXPENSE", "payReminder"), "reminders");
});

test("every kind of notice the app sends has a group, or is meant to always come", () => {
  const sources = ["src/lib", "src/lib/actions"].flatMap((folder) =>
    readdirSync(folder).filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts")).map((name) => readFileSync(`${folder}/${name}`, "utf8")),
  );
  const kinds = new Set(sources.flatMap((source) => [...source.matchAll(/kind: "([A-Z_]+)",\s*(?:href: [^\n]+\n\s*)?message:/g)].map((match) => match[1])));
  assert.ok(kinds.size > 10);
  const always = [...kinds].filter((kind) => noticeGroup(kind, "") === null);
  assert.deepEqual(always.sort(), ["ADMIN", "INVITE"]);
});

test("the summary goes out once an evening where the person is", () => {
  const evening = new Date("2027-01-02T17:15:00Z");
  assert.equal(summaryDue(evening, "Europe/Berlin", null), true);
  assert.equal(summaryDue(evening, "Europe/London", null), false);
  assert.equal(summaryDue(evening, "Europe/Berlin", new Date("2027-01-02T17:00:00Z")), false);
  assert.equal(summaryDue(evening, "Europe/Berlin", new Date("2027-01-01T17:00:00Z")), true);
  assert.equal(summaryDue(new Date("2027-01-02T22:00:00Z"), "Europe/Berlin", null), false);
});
