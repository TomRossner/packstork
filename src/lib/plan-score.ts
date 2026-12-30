import { budgetLimit, isBookingPropertyPage, isKnownHost, lostParts, optionProblems, type PlanOption, type TripBrief } from "./planner.ts";

/*
 * What can be counted about the plans the planner made for a brief, to compare it before and after a change
 * (scripts/test-planner.mts). It can't tell whether a hotel is a good choice: read the plans for that.
 */

export type PlanScore = {
  /** Plans made, and how many the brief should get: three for each place. */
  plans: number;
  expected: number;
  /** What optionProblems finds. The planner fixes these before saving, so anything here is a bug. */
  problems: number;
  /** Plans more than 10% over the budget. Always 0 for a brief without one. */
  overBudget: number;
  /** Shares from 0 to 1. Of the lines with a price: read from a page, not estimated. */
  foundPrices: number;
  /** The same, with typical prices: read from a page, but for other dates, an average or a "from" price. */
  pagePrices: number;
  /** Of all lines that should have a price: missing one. */
  noPrice: number;
  /** Of the flights: with a flight number, so taken from a schedule or a page. */
  checkedFlights: number;
  /** Of the stays: linked to the property's own page, not a search. */
  stayPages: number;
  /** Flights, stays and rides that start before the trip or after it, so would be off its schedule. */
  outsideDates: number;
  /** Flights, stays and rides that would become only a link in the trip. */
  lostParts: number;
  /** Links to sites the app doesn't know. */
  unknownLinks: number;
};

const share = (part: number, whole: number) => (whole === 0 ? 0 : Math.round((part / whole) * 100) / 100);

/** `totals` are the plans' prices for the group in the budget's currency, in the same order. */
export function scorePlans(options: PlanOption[], brief: TripBrief, totals: number[]): PlanScore {
  const lines = options.flatMap((option) => option.lines);
  const priced = lines.filter((line) => line.price);
  const flights = lines.filter((line) => line.category === "flight");
  const stays = lines.filter((line) => line.category === "stay");
  const limit = budgetLimit(brief) ?? Infinity;
  return {
    plans: options.length,
    expected: Math.max(1, brief.places.length) * 3,
    problems: options.reduce((sum, option) => sum + optionProblems(option, brief).length, 0),
    overBudget: totals.filter((total) => total > limit * 1.1).length,
    foundPrices: share(priced.filter((line) => line.price?.kind === "found").length, priced.length),
    pagePrices: share(priced.filter((line) => line.price?.kind !== "estimate").length, priced.length),
    noPrice: share(lines.filter((line) => !line.price && !line.priceIncluded && line.sleep !== "wildCamp").length, lines.length),
    checkedFlights: share(flights.filter((line) => line.flightNumber).length, flights.length),
    stayPages: share(stays.filter((line) => isBookingPropertyPage(line.url)).length, stays.length),
    outsideDates: options.reduce(
      (sum, option) => sum + option.lines.filter((line) => line.start && (line.start.slice(0, 10) < option.startDate || line.start.slice(0, 10) > option.endDate)).length,
      0,
    ),
    lostParts: options.reduce((sum, option) => sum + lostParts(option).length, 0),
    unknownLinks: lines.filter((line) => !isKnownHost(line.url)).length,
  };
}
