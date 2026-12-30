import type { PlanSlideLabel } from "@/components/plan-carousel";
import type { Translator } from "@/i18n/translate";
import { convertToBase } from "@/lib/fx";
import { lineShares, lineTotal, mainPlace, PlanOption, type TripBrief } from "@/lib/planner";
import { formatMoney } from "@/lib/utils";

/** A saved plan's options, without any that no longer fit the format. */
export function readOptions(options: unknown): PlanOption[] {
  return (Array.isArray(options) ? options : [])
    .map((option) => PlanOption.safeParse(option))
    .flatMap((parsed) => (parsed.success ? [parsed.data] : []));
}

/** Prices in the brief's currency: what one unit of each currency in the plans is worth in it, or null without a rate. */
export type Rates = { to: string; of: Record<string, number | null> };

const HOUR_MS = 60 * 60 * 1000;
/** Rates looked up in the last hour, so opening a shared plan again doesn't ask the rate service again. */
const recent = new Map<string, { rate: number; at: number }>();

async function rateBetween(from: string, to: string) {
  const known = recent.get(`${from}-${to}`);
  if (known && Date.now() - known.at < HOUR_MS) return known.rate;
  const found = await convertToBase(1, from, to);
  if (!("rate" in found)) return null;
  recent.set(`${from}-${to}`, { rate: found.rate, at: Date.now() });
  return found.rate;
}

export async function ratesFor(options: PlanOption[], to: string): Promise<Rates> {
  const currencies = [...new Set(options.flatMap((option) => option.lines.flatMap((line) => (line.price ? [line.price.currency] : []))))];
  return { to, of: Object.fromEntries(await Promise.all(currencies.map(async (from) => [from, await rateBetween(from, to)] as const))) };
}

/** A price to read at a glance: whole when it isn't exact, except small ones, where the cents are much of it. */
export function roughMoney(amount: number, currency: string, locale: Translator<"planner">["locale"]) {
  if (amount > 0 && amount < 10) return formatMoney(amount, currency, locale);
  return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}

/** The option's total in the brief's currency, what it comes to for an adult and each child, and whether some lines had no price or couldn't convert. */
export function optionTotal(option: PlanOption, brief: TripBrief, rates: Rates) {
  let total = 0;
  const shares = { adult: 0, children: brief.childAges.map(() => 0) };
  let partial = false;
  let priced = 0;
  // An estimate or an exchange rate in it makes the total approximate too.
  let estimated = false;
  for (const line of option.lines) {
    const amount = lineTotal(line, brief);
    const share = lineShares(line, brief);
    if (amount == null || !share || !line.price) {
      // A wild camp has nothing to pay.
      if (!line.priceIncluded && line.sleep !== "wildCamp") partial = true;
      continue;
    }
    const rate = rates.of[line.price.currency];
    if (rate != null) {
      total += amount * rate;
      shares.adult += share.adult * rate;
      share.children.forEach((child, index) => (shares.children[index] += child * rate));
      priced += 1;
      if (line.price.kind !== "found" || line.price.currency !== rates.to) estimated = true;
    } else partial = true;
  }
  return { total, shares, partial, priced, estimated };
}
export type OptionTotal = ReturnType<typeof optionTotal>;

/** What each plan is called in the bar above the plans, with its total. */
export function planLabels(options: PlanOption[], totals: OptionTotal[], brief: TripBrief, t: Translator<"planner">): PlanSlideLabel[] {
  const placeOf = (option: PlanOption) => mainPlace(option).split(",")[0];
  // Plans for a region, or for no place at all, are each somewhere else, so the place names the plan.
  const namedByPlace = (option: PlanOption) => {
    const together = options.filter((other) => other.forPlace === option.forPlace);
    return together.length > 1 && new Set(together.map(placeOf)).size === together.length;
  };
  return options.map((option, index) => ({
    tier: namedByPlace(option) ? placeOf(option) : t(`plan.tiers.${option.tier}`),
    title: option.title,
    total: totals[index].priced > 0 ? roughMoney(totals[index].total, brief.budget.currency, t.locale) : null,
    place: brief.places.length === 0 ? undefined : (option.forPlace ?? mainPlace(option)),
    approx: totals[index].estimated,
  }));
}
