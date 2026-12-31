import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { EMERGENCY_LIMITS, embassiesNeeded, emergencyLines, readAllergies, readPhone, telHref, type EmergencyNumbers } from "./emergency.ts";

const data = JSON.parse(readFileSync(new URL("./emergency-data.json", import.meta.url), "utf8")) as Record<string, EmergencyNumbers>;

test("emergencyLines puts the number for everything first and groups services that share one", () => {
  assert.deepEqual(emergencyLines({ police: "110", ambulance: "119", fire: "119" }), [
    { number: "110", services: ["police"] },
    { number: "119", services: ["ambulance", "fire"] },
  ]);
  assert.deepEqual(emergencyLines({ all: "112", police: "110" }), [
    { number: "112", services: "all" },
    { number: "110", services: ["police"] },
  ]);
  assert.deepEqual(emergencyLines({ all: "112", police: "112" }), [{ number: "112", services: "all" }]);
  assert.deepEqual(emergencyLines(undefined), []);
});

test("the bundled numbers hold what is well known", () => {
  assert.equal(data.PT.all, "112");
  assert.equal(data.US.all, "911");
  assert.equal(data.GB.all, "999");
  assert.equal(data.AU.all, "000");
  assert.equal(data.NZ.all, "111");
  assert.equal(data.TR.all, "112");
  assert.deepEqual(data.IL, { police: "100", ambulance: "101", fire: "102" });
  assert.deepEqual(data.JP, { police: "110", ambulance: "119", fire: "119" });
  assert.deepEqual(data.TH, { police: "191", ambulance: "1669", fire: "199" });
  // In Lebanon 112 is only the police.
  assert.deepEqual(data.LB, { police: "112", ambulance: "140", fire: "175" });
  // Every country of the European Union answers 112.
  for (const code of "AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK".split(" ")) assert.equal(data[code].all, "112", code);
});

test("every bundled number can be dialed", () => {
  for (const [code, numbers] of Object.entries(data)) {
    assert.match(code, /^[A-Z]{2}$/);
    assert.ok(Object.keys(numbers).length > 0, code);
    for (const [service, number] of Object.entries(numbers)) {
      assert.ok(["all", "police", "ambulance", "fire"].includes(service), code);
      assert.match(number, /^\d{2,6}$/, `${code} ${service}`);
    }
  }
});

test("embassiesNeeded leaves out the country's own citizens and groups travelers by passport", () => {
  const travelers = [
    { id: "ana", passports: ["PT", "BR"] },
    { id: "tal", passports: ["IL"] },
    { id: "sam", passports: ["US", "IL"] },
    { id: "leo", passports: [] },
  ];
  assert.deepEqual(embassiesNeeded(["PT", "ES"], travelers), [
    { country: "PT", forCountry: "IL", travelerIds: ["tal", "sam"] },
    { country: "PT", forCountry: "US", travelerIds: ["sam"] },
    { country: "ES", forCountry: "PT", travelerIds: ["ana"] },
    { country: "ES", forCountry: "BR", travelerIds: ["ana"] },
    { country: "ES", forCountry: "IL", travelerIds: ["tal", "sam"] },
    { country: "ES", forCountry: "US", travelerIds: ["sam"] },
  ]);
  assert.deepEqual(embassiesNeeded([], travelers), []);
});

test("readPhone accepts what people paste and refuses what can't be dialed", () => {
  assert.equal(readPhone("  +351 21   123 4567 "), "+351 21 123 4567");
  assert.equal(readPhone("\u202a+972-3-1234567\u202c"), "+972-3-1234567");
  assert.equal(readPhone("*3939"), "*3939");
  assert.equal(readPhone(""), null);
  assert.equal(readPhone(null), null);
  assert.equal(readPhone("call them"), "invalid");
  assert.equal(readPhone("12"), "invalid");
  assert.equal(readPhone("1".repeat(21)), "invalid");
});

test("telHref keeps only what is dialed", () => {
  assert.equal(telHref("112"), "tel:112");
  assert.equal(telHref("+44 (0)20 7946 0000"), "tel:+442079460000");
  assert.equal(telHref("(202) 555-0100"), "tel:2025550100");
  assert.equal(telHref("*3939#"), "tel:*3939%23");
});

test("readAllergies tidies the text and treats empty as none", () => {
  const form = (value: string) => {
    const data = new FormData();
    data.set("allergies", value);
    return data;
  };
  assert.equal(readAllergies(form("  Peanuts\r\nEpiPen \n")), "Peanuts\nEpiPen");
  assert.equal(readAllergies(form("   ")), null);
  assert.equal(readAllergies(new FormData()), null);
  assert.equal(readAllergies(form("a".repeat(900)))?.length, EMERGENCY_LIMITS.allergies);
});
