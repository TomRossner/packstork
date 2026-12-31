import assert from "node:assert/strict";
import test from "node:test";
import { insuranceCover } from "./insurance-cover.ts";

const at = (value: string) => new Date(`2027-01-${value}T00:00:00Z`);
const trip = { startDate: at("05"), endDate: at("12") };
const policy = (userId: string, start: string, end: string, type = "TRAVEL") => ({ userId, type, startDate: at(start), endDate: at(end) });

test("names who has no policy, or one that ends too soon", () => {
  const policies = [policy("sam", "05", "12"), policy("alex", "05", "10"), policy("leo", "01", "31", "CANCEL")];
  assert.deepEqual(insuranceCover(["sam", "alex", "leo", "jordan"], policies, trip), { none: ["leo", "jordan"], partial: ["alex"] });
});

test("two policies in a row cover the trip, with a day between them they don't", () => {
  assert.deepEqual(insuranceCover(["sam"], [policy("sam", "09", "20"), policy("sam", "01", "08", "HEALTH")], trip), { none: [], partial: [] });
  assert.deepEqual(insuranceCover(["sam"], [policy("sam", "01", "07"), policy("sam", "09", "20")], trip), { none: [], partial: ["sam"] });
});
