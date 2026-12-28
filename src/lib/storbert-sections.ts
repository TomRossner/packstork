/** The trip sections with a Storbert button. Its wording is `storbert.sections.<section>`. */
export const STORBERT_SECTIONS = ["stays", "schedule", "map", "packing", "money", "insurance", "todos"] as const;
export type StorbertSection = (typeof STORBERT_SECTIONS)[number];

/** The section a question was asked from, if it is one. */
export const storbertSection = (value: unknown): StorbertSection | null => STORBERT_SECTIONS.find((section) => section === value) ?? null;
