import assert from "node:assert/strict";
import test from "node:test";
import { isAppSection, sectionOf } from "./app-sections.ts";

test("sectionOf names the part of the app, not the trip", () => {
  assert.equal(sectionOf("/trips"), "trips");
  assert.equal(sectionOf("/trips/new"), "newTrip");
  assert.equal(sectionOf("/trips/plan"), "planner");
  assert.equal(sectionOf("/trips/plan/abc"), "plan");
  assert.equal(sectionOf("/trips/abc"), "trip");
  assert.equal(sectionOf("/trips/abc/money"), "trip:money");
  assert.equal(sectionOf("/trips/abc/money/x"), "trip:money");
  assert.equal(sectionOf("/how-it-works"), "guide");
  assert.equal(sectionOf("/trips/abc/unknown"), null);
  assert.equal(sectionOf("/login"), null);
  assert.equal(sectionOf("/"), null);
});

test("isAppSection accepts only the listed parts", () => {
  assert.equal(isAppSection("trip:stays"), true);
  assert.equal(isAppSection("trip:cmf1abc"), false);
  assert.equal(isAppSection({}), false);
});
