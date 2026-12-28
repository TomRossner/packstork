import assert from "node:assert/strict";
import test from "node:test";
import { pageKey, pricePieces } from "./price-text.ts";

const filler = "Read about the airport, its lounges and how to get there by bus. ".repeat(8);

test("prices are found in the ways travel sites write them", () => {
  for (const price of ["$62", "US$1,361", "€ 35", "₪610", "£54", "R$ 766.91", "JPY 5,000", "1 250 €", "120 EUR", "450 zł"]) {
    assert.equal(pricePieces(`${filler}Round trip from ${price} this week. ${filler}`).length, 1, price);
  }
  assert.deepEqual(pricePieces("Flight LY345 leaves at 07:35 on 12 March 2027, 2,361 reviews."), []);
});

test("the pieces that say what a price is for, and the month asked about, come before bare numbers", () => {
  const text = `Lounge snack $9 ${filler} Average round-trip price in February $212 ${filler} Socket adapter $4 ${filler}`;
  assert.match(pricePieces(text, ["February"], 1)[0], /February \$212/);
  assert.equal(pricePieces(text, [], 3).length, 3);
});

test("a repeated piece counts once", () => {
  assert.equal(pricePieces(`${filler}From $80 a night. ${filler}${filler}From $80 a night. ${filler}`).length, 1);
});

test("a page is the same whatever follows its address", () => {
  assert.equal(pageKey("https://www.kayak.com/flight-routes/TLV/SOF/?msockid=1#x"), pageKey("https://kayak.com/flight-routes/TLV/SOF"));
  assert.notEqual(pageKey("https://kayak.com/a"), pageKey("https://kayak.com/b"));
});
