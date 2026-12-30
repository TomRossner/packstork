import { createHash } from "node:crypto";
import type { PlanOption } from "./planner.ts";

/*
 * The text Storbert wrote in a plan's options, for translating it. A translation is kept as original text to
 * translated text, so prices, dates, links and addresses never leave the plan and can't change.
 * No database or AI here, so it is unit-tested (plan-texts.test.ts).
 */

export type PlanText = { text: string; /** Names in it that must come through letter for letter. */ keep: string[] };
export type Translations = Record<string, string>;

/** Every different text people read in the options. A line's address isn't one: searches for other stays use it. */
export function planTexts(options: PlanOption[]): PlanText[] {
  const found = new Map<string, Set<string>>();
  const add = (text: string | undefined, names: (string | undefined)[] = []) => {
    if (!text) return;
    const keep = found.get(text) ?? new Set();
    for (const name of names) if (name && text.includes(name)) keep.add(name);
    found.set(text, keep);
  };
  for (const option of options) {
    const properties = option.lines.map((line) => line.property);
    add(option.title, properties);
    add(option.pitch, properties);
    add(option.forPlace);
    for (const place of option.places) add(place.name);
    for (const line of option.lines) {
      add(line.title, [line.property, line.flightNumber]);
      add(line.why, [line.property, line.flightNumber]);
    }
    for (const stage of option.stages ?? []) {
      add(stage.from);
      add(stage.to);
      add(stage.note, properties);
    }
    for (const item of option.notCovered ?? []) add(item.why);
  }
  return [...found].map(([text, keep]) => ({ text, keep: [...keep] }));
}

/** Tells one set of texts from another, so a translation of replaced plans isn't used. */
export const textsKey = (texts: PlanText[]) => createHash("sha256").update(JSON.stringify(texts.map(({ text }) => text))).digest("hex");

const digits = (text: string) => [...text.replace(/\D/g, "")].sort().join("");

/** Whether a translation can be shown: it has the same numbers and names, and isn't far longer than the original. */
export function keepsFacts({ text, keep }: PlanText, translated: string) {
  return translated.trim() !== "" && translated.length <= text.length * 3 + 40 && digits(text) === digits(translated) && keep.every((name) => translated.includes(name));
}

/** The options with their text translated. Text without a translation stays as it was. */
export function withTranslations(options: PlanOption[], translations: Translations): PlanOption[] {
  const say = (text: string) => (Object.hasOwn(translations, text) ? translations[text] : text);
  return options.map((option) => ({
    ...option,
    title: say(option.title),
    pitch: say(option.pitch),
    ...(option.forPlace ? { forPlace: say(option.forPlace) } : {}),
    places: option.places.map((place) => ({ ...place, name: say(place.name) })),
    lines: option.lines.map((line) => ({ ...line, title: say(line.title), why: say(line.why) })),
    ...(option.stages
      ? { stages: option.stages.map((stage) => ({ ...stage, from: say(stage.from), to: say(stage.to), ...(stage.note ? { note: say(stage.note) } : {}) })) }
      : {}),
    ...(option.notCovered ? { notCovered: option.notCovered.map((item) => ({ ...item, why: say(item.why) })) } : {}),
  }));
}
