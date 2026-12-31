import assert from "node:assert/strict";
import { test } from "node:test";
import { degreesIn, formatDegreeRange, formatDegrees } from "./temperature.ts";

test("temperatures are rounded once, in the reader's unit", () => {
  assert.equal(degreesIn(0, true), 32);
  assert.equal(degreesIn(-40, true), -40);
  // 20.4 °C is 68.7 °F; rounding to 20 first would say 68.
  assert.equal(degreesIn(20.4, true), 69);
  assert.equal(degreesIn(20.4, false), 20);
  assert.equal(formatDegrees(-3, false), "\u2066-3°\u2069");
  assert.equal(formatDegreeRange(18, 24, false), "18–24°C");
  assert.equal(formatDegreeRange(18, 24, true), "64–75°F");
});
