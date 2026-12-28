/** The empty sections that send people to Ask Storbert with a question ready. The question is `storbert.empty.<topic>`. */
export const STORBERT_TOPICS = ["stays", "schedule", "todos"] as const;
export type StorbertTopic = (typeof STORBERT_TOPICS)[number];

/** The topic in the page's address, if it is one. */
export const storbertTopic = (value: unknown): StorbertTopic | null => STORBERT_TOPICS.find((topic) => topic === value) ?? null;
