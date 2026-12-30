import assert from "node:assert/strict";
import { test } from "node:test";
import { countDifferent, recapDays } from "./trip-recap.ts";

const start = new Date("2026-12-10T00:00:00Z");
const end = new Date("2026-12-12T00:00:00Z");
const thing = (id: string, at: string, more: { allDay?: boolean; travel?: boolean } = {}) => ({
  id,
  title: id,
  at: new Date(at),
  allDay: more.allDay ?? false,
  travel: more.travel ?? false,
});

test("days come in order, with all-day things first and empty days left out", () => {
  const days = recapDays(
    [thing("dinner", "2026-12-12T20:00:00Z"), thing("late", "2026-12-10T18:00:00Z"), thing("early", "2026-12-10T09:00:00Z"), thing("ski", "2026-12-10T00:00:00Z", { allDay: true })],
    start,
    end,
  );
  assert.deepEqual(days.map((day) => [day.date.toISOString().slice(0, 10), day.things.map((item) => item.id)]), [
    ["2026-12-10", ["ski", "early", "late"]],
    ["2026-12-12", ["dinner"]],
  ]);
});

test("things outside the trip are left out, except travel a day either side", () => {
  const days = recapDays(
    [
      thing("old plan", "2026-12-13T10:00:00Z"),
      thing("night flight", "2026-12-09T23:30:00Z", { travel: true }),
      thing("flight home", "2026-12-13T01:00:00Z", { travel: true }),
      thing("another trip", "2026-12-15T01:00:00Z", { travel: true }),
    ],
    start,
    end,
  );
  assert.deepEqual(days.flatMap((day) => day.things.map((item) => item.id)), ["night flight", "flight home"]);
});

test("the same thing on several days counts once", () => {
  assert.equal(countDifferent(["Ski", "ski ", "Dinner"]), 2);
  assert.equal(countDifferent([]), 0);
});
