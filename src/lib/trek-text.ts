import type { Translator } from "@/i18n/translate";
import type { TrekStage } from "@/lib/trek";

/** A day's walk in numbers: "14 km · 900 m up · 700 m down · about 6 h". */
export function trekNumbers(stage: TrekStage, t: Translator<"planner">) {
  const number = (value: number) => new Intl.NumberFormat(t.locale, { maximumFractionDigits: 1 }).format(value);
  return t("trek.numbers", { km: number(stage.km), up: number(stage.up), down: number(stage.down), hours: number(stage.hours) });
}
