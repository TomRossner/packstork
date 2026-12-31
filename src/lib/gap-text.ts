import type { Translator } from "@/i18n/translate";
import type { TripGap } from "@/lib/assistant";
import { formatDateLong, formatDateRange, parseDate } from "@/lib/dates";

/** What's missing from a trip, in a sentence. */
export function gapText(gap: TripGap, t: Translator<"assistant">) {
  const day = (value: string) => formatDateLong(parseDate(value)!, t.locale);
  switch (gap.kind) {
    case "nights": {
      // The nights run up to the morning of `to`, so the last night is the day before.
      const last = new Date(parseDate(gap.to)!.getTime() - 86_400_000);
      return t("missing.nights", { range: formatDateRange(parseDate(gap.from)!, last, t.locale) });
    }
    case "beds":
      return t("missing.beds", { count: gap.people });
    case "fromAirport":
      return t("missing.fromAirport", { airport: gap.airport, flight: gap.flight, date: day(gap.date) });
    case "toAirport":
      return t("missing.toAirport", { airport: gap.airport, flight: gap.flight, date: day(gap.date) });
    case "unbooked":
      return t("missing.unbooked", { count: gap.count, days: gap.days });
    case "insurance":
      return t("missing.insurance");
    case "uninsured":
      return t("missing.uninsured", { count: gap.people });
  }
}

/** The trip section where a gap gets filled. */
export const GAP_SECTION: Record<TripGap["kind"], string> = {
  nights: "stays",
  beds: "stays",
  fromAirport: "schedule",
  toAirport: "schedule",
  unbooked: "schedule",
  insurance: "insurance",
  uninsured: "insurance",
};
