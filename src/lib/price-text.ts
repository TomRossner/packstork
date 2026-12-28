/*
 * Prices out of a travel page's text. A search result's own summary often leaves the price out, and the whole
 * page is thousands of words, so the planner gets only the short pieces of text around each price.
 */

const CODES = "USD|EUR|GBP|ILS|CHF|CAD|AUD|NZD|JPY|PLN|SEK|NOK|DKK|CZK|HUF|RON|BGN|TRY|THB|INR|SGD|HKD";
const NUMBER = String.raw`\d{1,3}(?:[.,\u00a0\u202f ]\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?`;
const PRICE = new RegExp(String.raw`(?:US|CA|AU|HK|NZ|R)?[$€£₪¥]\s?(?:${NUMBER})|\b(?:${CODES})\s?(?:${NUMBER})|(?:${NUMBER})\s?(?:[€£₪]|zł|(?:${CODES})\b)`, "g");
/** Words that say what a price is for, so it's worth more than a bare number in a list. */
const TELLS = /round.?trip|return|one.?way|per night|nightly|\/night|average|typical|cheapest|lowest|from|starting|per person|price/gi;

const BEFORE = 90;
const AFTER = 60;

/** The most telling pieces of text with a price in them, in the page's order. `about` are words that make a piece matter more. */
export function pricePieces(text: string, about: string[] = [], most = 6): string[] {
  const flat = text.replace(/\s+/g, " ");
  const spans: { from: number; to: number }[] = [];
  for (const match of flat.matchAll(PRICE)) {
    const from = Math.max(0, match.index - BEFORE);
    const to = Math.min(flat.length, match.index + match[0].length + AFTER);
    const last = spans.at(-1);
    // Prices close together share one piece, up to a length worth reading.
    if (last && from <= last.to && to - last.from <= 260) last.to = to;
    else if (!last || match.index >= last.to) spans.push({ from, to });
  }
  const wanted = about.map((word) => word.toLowerCase()).filter((word) => word.length > 2);
  const seen = new Set<string>();
  return spans
    .map(({ from, to }, order) => {
      const piece = flat.slice(from, to).trim();
      const lower = piece.toLowerCase();
      const tells = new Set((piece.match(TELLS) ?? []).map((word) => word.toLowerCase())).size;
      return { piece, order, worth: tells + 2 * wanted.filter((word) => lower.includes(word)).length };
    })
    .filter(({ piece }) => !seen.has(piece) && seen.add(piece))
    .sort((a, b) => b.worth - a.worth || a.order - b.order)
    .slice(0, most)
    .sort((a, b) => a.order - b.order)
    .map(({ piece }) => piece);
}

/** The same page, whatever its "www." and what follows the "?" or "#". */
export function pageKey(url: string) {
  try {
    const { hostname, pathname } = new URL(url);
    return `${hostname.replace(/^www\./, "")}${pathname.replace(/\/$/, "")}`.toLowerCase();
  } catch {
    return url;
  }
}
