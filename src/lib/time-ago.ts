import { INTL_LOCALES, type Locale } from "@/i18n/config";

const relativeFormats = new Map<Locale, Intl.RelativeTimeFormat>();

/** "3 hr. ago" in the reader's language, or `justNow` in the first minute. */
export function timeAgo(iso: string, locale: Locale, justNow: string) {
  let relative = relativeFormats.get(locale);
  if (!relative) {
    relative = new Intl.RelativeTimeFormat(INTL_LOCALES[locale], { numeric: "auto", style: "short" });
    relativeFormats.set(locale, relative);
  }
  const seconds = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, size] of steps) {
    if (Math.abs(seconds) >= size) return relative.format(Math.round(seconds / size), unit);
  }
  return justNow;
}
