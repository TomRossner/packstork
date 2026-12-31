/*
 * The currencies the app works with. No imports, so it is unit-tested (currencies.test.ts).
 */

/** The ones most trips here use come first; the rest follow by code. Every one has a rate (see fx-rates.ts). */
export const CURRENCIES = [
  "USD", "EUR", "GBP", "ILS", "JPY", "CAD", "AUD", "CHF", "THB", "MXN", "INR", "SGD", "ISK",
  "AED", "AFN", "ALL", "AMD", "AOA", "ARS", "AWG", "AZN", "BAM", "BBD", "BDT", "BHD",
  "BIF", "BMD", "BND", "BOB", "BRL", "BSD", "BTN", "BWP", "BYN", "BZD", "CDF", "CLP",
  "CNY", "COP", "CRC", "CUP", "CVE", "CZK", "DJF", "DKK", "DOP", "DZD", "EGP", "ERN",
  "ETB", "FJD", "FKP", "GEL", "GHS", "GIP", "GMD", "GNF", "GTQ", "GYD", "HKD", "HNL",
  "HTG", "HUF", "IDR", "IQD", "IRR", "JMD", "JOD", "KES", "KGS", "KHR", "KMF", "KPW",
  "KRW", "KWD", "KYD", "KZT", "LAK", "LBP", "LKR", "LRD", "LSL", "LYD", "MAD", "MDL",
  "MGA", "MKD", "MMK", "MNT", "MOP", "MRU", "MUR", "MVR", "MWK", "MYR", "MZN", "NAD",
  "NGN", "NIO", "NOK", "NPR", "NZD", "OMR", "PAB", "PEN", "PGK", "PHP", "PKR", "PLN",
  "PYG", "QAR", "RON", "RSD", "RUB", "RWF", "SAR", "SBD", "SCR", "SDG", "SEK", "SHP",
  "SLE", "SOS", "SRD", "SSP", "STN", "SYP", "SZL", "TJS", "TMT", "TND", "TOP", "TRY",
  "TTD", "TWD", "TZS", "UAH", "UGX", "UYU", "UZS", "VES", "VND", "VUV", "WST", "XAF",
  "XCD", "XCG", "XOF", "XPF", "YER", "ZAR", "ZMW", "ZWG",
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number];

export function isCurrency(value: string): value is CurrencyCode {
  return (CURRENCIES as readonly string[]).includes(value);
}

/**
 * Symbols that point at one currency only. Any other shows its code, since "kr" or "$" alone could be one of several.
 */
export const CURRENCY_SYMBOLS: Partial<Record<CurrencyCode, string>> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  ILS: "₪",
  JPY: "¥",
  CAD: "CA$",
  AUD: "A$",
  CHF: "Fr",
  THB: "฿",
  MXN: "MX$",
  INR: "₹",
  SGD: "S$",
  ISK: "kr",
  BRL: "R$",
  CZK: "Kč",
  GEL: "₾",
  HKD: "HK$",
  HUF: "Ft",
  KRW: "₩",
  KZT: "₸",
  NGN: "₦",
  NZD: "NZ$",
  PHP: "₱",
  PLN: "zł",
  RUB: "₽",
  TRY: "₺",
  TWD: "NT$",
  UAH: "₴",
  VND: "₫",
};

/** Currencies whose prices have no cents. */
const WHOLE = new Set(["CLP", "GNF", "IDR", "IRR", "ISK", "JPY", "KRW", "LAK", "LBP", "MMK", "PYG", "RWF", "UGX", "UZS", "VND", "VUV", "XAF", "XOF", "XPF"]);

export function currencyDigits(code: string) {
  return WHOLE.has(code) ? 0 : 2;
}

/** Codes that are also words a table might hold in capitals ("ALL", "TRY"), so they only count beside an amount or in brackets. */
const WORD_CODES = new Set(["ALL", "BAM", "BOB", "COP", "CUP", "GEL", "LAK", "MAD", "MOP", "PEN", "RON", "SAR", "SOS", "TOP", "TRY", "WST"]);

/** The currency a text names most often, by code or symbol, or null when it names none. */
export function currencyInText(text: string): CurrencyCode | null {
  // "(ISK)" in every header beats "110 ILS" in one comment.
  let best: CurrencyCode | null = null;
  let bestCount = 0;
  for (const code of CURRENCIES) {
    const symbol = CURRENCY_SYMBOLS[code] ?? "";
    const named = WORD_CODES.has(code) ? `\\(${code}\\)|\\d\\s?${code}\\b` : `\\b${code}\\b`;
    let count = text.match(new RegExp(named, "g"))?.length ?? 0;
    if (code === "USD") count += text.match(/(^|[^A-Z])\$/g)?.length ?? 0;
    else if (code === "ILS") count += text.match(/₪|ש״ח|ש"ח/g)?.length ?? 0;
    else if (/^[^\w\s]$/.test(symbol)) count += text.split(symbol).length - 1;
    if (count > bestCount) {
      best = code;
      bestCount = count;
    }
  }
  return best;
}
