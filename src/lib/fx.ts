import { getT } from "@/i18n/server";
import { formatDate } from "@/lib/dates";
import { fetchRate } from "@/lib/fx-rates";
import { roundMoney } from "@/lib/utils";

type RateResult =
  | { rate: number; date: string; amountInBase: number }
  | { error: string };

/** An amount in another currency, or null without a rate. Needs no visitor, so background runs can use it. */
export async function convertAmount(amount: number, from: string, to: string) {
  if (from === to) return amount;
  const found = await fetchRate(from, to);
  return typeof found === "string" ? null : roundMoney(amount * found.rate);
}

/**
 * An amount in the trip's currency, at `manualRate` when there is one, or else at the rate of the day `on`:
 * a cost keeps the rate of the day it was paid, not of the day someone typed it in. Without a day it's today's.
 */
export async function convertToBase(
  amount: number,
  from: string,
  to: string,
  manualRate?: number | null,
  on?: Date,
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

  const found = await fetchRate(from, to, on ? formatDate(on) : null);
  if (typeof found === "string") {
    const t = await getT("money");
    return { error: found === "missing" ? t("errors.noRate", { from, to }) : t("errors.rateUnavailable") };
  }
  return { ...found, amountInBase: roundMoney(amount * found.rate) };
}
