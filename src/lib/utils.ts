import { INTL_LOCALES, type Locale } from "@/i18n/config";
import { currencyDigits, CURRENCY_SYMBOLS, isCurrency } from "@/lib/currencies";

export { cn } from "cn";

export function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

export function formatMoney(amount: number, currency: string, locale: Locale = "en") {
  const digits = currencyDigits(currency);
  if (locale !== "en") {
    // Each language places the symbol and separators its own way: "1.234,56 €", "₪ 1,234.56".
    try {
      return new Intl.NumberFormat(INTL_LOCALES[locale], {
        style: "currency",
        currency,
        currencyDisplay: "narrowSymbol",
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(amount);
    } catch {
      // An unknown code falls through to the plain number below.
    }
  }
  const number = new Intl.NumberFormat("en", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
  if (isCurrency(currency)) {
    const symbol = CURRENCY_SYMBOLS[currency];
    // A symbol that is only letters ("Fr", "kr") reads badly glued to the number: use the code, "CHF 338.00".
    return !symbol || /^\p{L}+$/u.test(symbol) ? `${currency}\u00a0${number}` : `${symbol}${number}`;
  }
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${number} ${currency}`;
  }
}
