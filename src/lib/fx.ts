import { getT } from "@/i18n/server";
import { roundMoney } from "@/lib/utils";

type RateResult =
  | { rate: number; date: string; amountInBase: number }
  | { error: string };

/** The day's exchange rate, or why there isn't one: no rate for the pair, or no answer from the service. */
async function fetchRate(from: string, to: string): Promise<{ rate: number; date: string } | "missing" | "unavailable"> {
  try {
    const response = await fetch(
      `https://api.frankfurter.app/latest?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      { cache: "no-store" },
    );
    if (!response.ok) return "missing";
    const data = (await response.json()) as { date?: string; rates?: Record<string, number> };
    const rate = data.rates?.[to];
    return rate && data.date ? { rate, date: data.date } : "missing";
  } catch {
    return "unavailable";
  }
}

/** An amount in another currency, or null without a rate. Needs no visitor, so background runs can use it. */
export async function convertAmount(amount: number, from: string, to: string) {
  if (from === to) return amount;
  const found = await fetchRate(from, to);
  return typeof found === "string" ? null : roundMoney(amount * found.rate);
}

export async function convertToBase(
  amount: number,
  from: string,
  to: string,
  manualRate?: number | null,
): Promise<RateResult> {
  if (from === to) {
    return {
      rate: 1,
      date: new Date().toISOString().slice(0, 10),
      amountInBase: roundMoney(amount),
    };
  }

  if (manualRate != null && manualRate > 0) {
    return {
      rate: manualRate,
      date: new Date().toISOString().slice(0, 10),
      amountInBase: roundMoney(amount * manualRate),
    };
  }

  const found = await fetchRate(from, to);
  if (typeof found === "string") {
    const t = await getT("money");
    return { error: found === "missing" ? t("errors.noRate", { from, to }) : t("errors.rateUnavailable") };
  }
  return { ...found, amountInBase: roundMoney(amount * found.rate) };
}
