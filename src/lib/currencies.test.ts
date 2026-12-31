import assert from "node:assert/strict";
import test from "node:test";
import { CURRENCIES, currencyDigits, currencyInText } from "./currencies.ts";

test("the currencies travelers asked for are there, once each", () => {
  for (const code of ["CZK", "PLN", "SEK", "TRY", "BRL", "VND", "KRW", "MAD"]) assert.ok((CURRENCIES as readonly string[]).includes(code), code);
  assert.equal(new Set(CURRENCIES).size, CURRENCIES.length);
});

test("prices without cents", () => {
  assert.equal(currencyDigits("JPY"), 0);
  assert.equal(currencyDigits("VND"), 0);
  assert.equal(currencyDigits("EUR"), 2);
});

test("the currency a table names most often wins", () => {
  assert.equal(currencyInText("Price (ISK) Total (ISK) paid 110 ILS"), "ISK");
  assert.equal(currencyInText("Hotel $120 Dinner $40"), "USD");
  assert.equal(currencyInText("Hotel ₪500"), "ILS");
  assert.equal(currencyInText("Hotel ₩90,000"), "KRW");
  assert.equal(currencyInText("nothing here"), null);
});

test("codes that are also words only count beside an amount or in brackets", () => {
  assert.equal(currencyInText("ALL PEOPLE, TRY THE TOP PLACE"), null);
  assert.equal(currencyInText("Dinner 450 TRY"), "TRY");
  assert.equal(currencyInText("Total (ALL)"), "ALL");
  assert.equal(currencyInText("ALL costs, TRY to keep under €500"), "EUR");
});
