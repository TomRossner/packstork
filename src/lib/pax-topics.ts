/** The empty sections that send people to Ask Pax with a question ready. The question is `pax.empty.<topic>`. */
export const PAX_TOPICS = ["stays", "schedule", "todos"] as const;
export type PaxTopic = (typeof PAX_TOPICS)[number];

/** The topic in the page's address, if it is one. */
export const paxTopic = (value: unknown): PaxTopic | null => PAX_TOPICS.find((topic) => topic === value) ?? null;
