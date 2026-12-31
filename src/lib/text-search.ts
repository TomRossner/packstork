/*
 * Finding things by what was typed, whatever the accents, capitals or spaces. No imports from the app here, so it
 * is unit-tested (text-search.test.ts).
 */

/** Text as it's compared: "Café São" and "cafe sao" are the same. */
export const foldText = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** The words of a query, folded. */
export const searchWords = (query: string) => foldText(query).split(/\s+/).filter(Boolean);

/** A code or a phone number without what people type in between: "XK7-92P" and "xk7 92p" are the same. */
const compact = (value: string) => foldText(value).replace(/[\s().\-–/]/g, "");

export type Searchable = {
  title: string;
  /** Shown under the title. */
  detail: string;
  /** What else it can be found by. The one that matched is shown, so it's clear why it came up. */
  fields: { label: string; text: string }[];
  /** Found by these too, without showing them. */
  keywords: string;
};

export type Found<T> = { entry: T; /** What matched, when neither the title nor the detail did. */ hit: { label: string; text: string } | null };

const SNIPPET = 90;

/** The part of a long text around a folded word. */
export function snippet(text: string, word: string) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= SNIPPET) return flat;
  // Folding can change a text's length, so each folded character remembers where it came from.
  const origin: number[] = [];
  let folded = "";
  let at = 0;
  for (const char of flat) {
    const plain = foldText(char);
    for (let index = 0; index < plain.length; index += 1) origin.push(at);
    folded += plain;
    at += char.length;
  }
  const found = origin[folded.indexOf(word)] ?? 0;
  let start = Math.max(0, found - 25);
  // From the start of a word.
  if (start > 0) start = flat.lastIndexOf(" ", start) + 1;
  let end = Math.min(flat.length, start + SNIPPET);
  if (end < flat.length) end = Math.max(found + word.length, flat.lastIndexOf(" ", end));
  return `${start > 0 ? "…" : ""}${flat.slice(start, end)}${end < flat.length ? "…" : ""}`;
}

/**
 * What matches every word typed, or a code typed with other spaces or dashes. Titles that start with the query come
 * first, then exact codes and titles that have every word; within those, the order given stays.
 */
export function searchEntries<T extends Searchable>(entries: T[], query: string): Found<T>[] {
  const words = searchWords(query);
  if (words.length === 0) return [];
  const phrase = words.join(" ");
  const code = compact(query);
  const codeLike = code.length >= 3 && /\d/.test(code);
  const scored: (Found<T> & { score: number })[] = [];
  for (const entry of entries) {
    const title = foldText(entry.title);
    const shown = `${title} ${foldText(entry.detail)}`;
    const fields = entry.fields.map((field) => foldText(field.text));
    const everything = [shown, ...fields, foldText(entry.keywords)].join(" ");
    const byWords = words.every((word) => everything.includes(word));
    const codeField = codeLike ? entry.fields.findIndex((field) => compact(field.text).includes(code)) : -1;
    const codeTitle = codeLike && compact(entry.title).includes(code);
    if (!byWords && codeField < 0 && !codeTitle) continue;

    const missing = words.find((word) => !shown.includes(word));
    const byField = missing === undefined ? -1 : fields.findIndex((field) => field.includes(missing));
    const field = missing === undefined || codeTitle ? undefined : entry.fields[byField >= 0 ? byField : codeField];
    const exactCode = codeField >= 0 && compact(entry.fields[codeField].text) === code;
    scored.push({
      entry,
      hit: field ? { label: field.label, text: snippet(field.text, missing!) } : null,
      score: title.startsWith(phrase) ? 0 : exactCode || codeTitle || words.every((word) => title.includes(word)) ? 1 : 2,
    });
  }
  return scored.sort((a, b) => a.score - b.score).map(({ entry, hit }) => ({ entry, hit }));
}
