import assert from "node:assert/strict";
import test from "node:test";
import { passportNotice, passportProblem } from "./passport-expiry.ts";

const at = (value: string) => new Date(`${value}T00:00:00Z`);
const trip = (id: string, endDate: string, countries = ["PT"]) => ({ id, endDate: at(endDate), countries });
const base = { homeCountries: ["IL"], sent: [] as string[], today: at("2027-01-10") };

test("a passport must outlast the trip by six months", () => {
  assert.equal(passportProblem(at("2027-05-01"), at("2027-05-04")), "expired");
  assert.equal(passportProblem(at("2027-09-01"), at("2027-05-04")), "soon");
  assert.equal(passportProblem(at("2028-05-01"), at("2027-05-04")), null);
});

test("a trip it is too short for is told once, months ahead", () => {
  const input = { ...base, expiresOn: at("2027-12-20"), trips: [trip("a", "2027-08-10"), trip("b", "2027-09-10"), trip("c", "2027-02-10")] };
  const notice = passportNotice(input);
  assert.equal(notice?.problem, "soon");
  assert.equal(notice?.trip?.id, "a");
  assert.deepEqual(notice?.markSent, ["trip:a", "trip:b"]);
  assert.equal(passportNotice({ ...input, sent: notice!.markSent }), null);
  // A trip added later gets its own.
  assert.equal(passportNotice({ ...input, sent: ["trip:a", "trip:b"], trips: [trip("d", "2028-01-10")] })?.problem, "expired");
});

test("without a trip abroad, only its own date counts", () => {
  const home = { ...base, trips: [trip("a", "2027-08-10", ["IL"]), trip("b", "2027-08-20", [])] };
  assert.equal(passportNotice({ ...home, expiresOn: at("2027-12-20") }), null);
  assert.deepEqual(passportNotice({ ...home, expiresOn: at("2027-08-01") }), { problem: "date", trip: null, markSent: ["expiry"] });
  assert.equal(passportNotice({ ...home, expiresOn: at("2027-08-01"), sent: ["expiry"] }), null);
  assert.equal(passportNotice({ ...home, expiresOn: at("2026-08-01") }), null);
});
