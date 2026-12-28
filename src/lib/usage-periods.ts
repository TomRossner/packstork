/** The dashboard's periods, in whole weeks past the first two so each weekly column covers seven days. */
export const PERIODS = [
  { days: 7, label: "7 days", bucket: 1 },
  { days: 30, label: "30 days", bucket: 1 },
  { days: 91, label: "3 months", bucket: 7 },
  { days: 364, label: "1 year", bucket: 7 },
] as const;
export type Period = (typeof PERIODS)[number];

export const periodOf = (value: unknown): Period => PERIODS.find((period) => String(period.days) === value) ?? PERIODS[1];

const DAY_MS = 24 * 60 * 60 * 1000;

/** The first day of each column, "2027-03-13", from the period's first day. */
export function bucketStarts(firstDay: string, period: Pick<Period, "days" | "bucket">): string[] {
  const start = Date.parse(`${firstDay}T00:00:00Z`);
  return Array.from({ length: Math.ceil(period.days / period.bucket) }, (_, index) =>
    new Date(start + index * period.bucket * DAY_MS).toISOString().slice(0, 10),
  );
}

/** One number for each column, with 0 where nothing happened. */
export function fillBuckets(rows: { bucket: number; count: number }[], length: number): number[] {
  const values = Array.from({ length }, () => 0);
  for (const { bucket, count } of rows) if (bucket >= 0 && bucket < length) values[bucket] = count;
  return values;
}

/** The top of a chart's scale: the next round number that also has a whole number halfway up. */
export function niceMax(largest: number): number {
  if (largest <= 2) return 2;
  const power = 10 ** Math.floor(Math.log10(largest));
  const step = [1, 2, 4, 5, 10].map((n) => n * power).find((top) => top >= largest && top % 2 === 0);
  return step ?? 10 * power;
}
