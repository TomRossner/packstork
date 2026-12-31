/*
 * Votes inside a trip: a question with a few options. Everyone ticks each option that works for them, and whoever
 * asked (or an admin) picks one, which can then go straight to the schedule or the stays.
 */

export const POLL_KINDS = ["FOOD", "ACTIVITY", "STAY", "OTHER"] as const;
export type PollKind = (typeof POLL_KINDS)[number];
export const isPollKind = (value: unknown): value is PollKind => (POLL_KINDS as readonly unknown[]).includes(value);

export const POLL_LIMITS = { question: 140, title: 100, note: 300, link: 2000, minOptions: 2, maxOptions: 12, perTrip: 60 };

export type OptionDraft = { title: string; note: string | null; link: string | null };

/** "booking.com/..." with https:// in front, null when empty, or "invalid". */
export function readWebLink(value: unknown): string | null | "invalid" {
  const text = String(value ?? "").trim();
  if (!text) return null;
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`);
  } catch {
    return "invalid";
  }
  const web = url.protocol === "https:" || url.protocol === "http:";
  return web && url.hostname.includes(".") && text.length <= POLL_LIMITS.link ? url.href : "invalid";
}

/** The options from the form's aligned lists. Rows left empty are dropped, and so is one with the same title and link as another. */
export function readPollOptions(titles: unknown[], notes: unknown[], links: unknown[]): { options: OptionDraft[] } | { error: "optionTitle" | "optionLink" } {
  const options: OptionDraft[] = [];
  for (const [index, value] of titles.entries()) {
    const title = String(value ?? "").trim().replace(/\s+/g, " ").slice(0, POLL_LIMITS.title);
    const note = String(notes[index] ?? "").trim().slice(0, POLL_LIMITS.note) || null;
    const link = readWebLink(links[index]);
    if (link === "invalid") return { error: "optionLink" };
    if (!title) {
      if (note || link) return { error: "optionTitle" };
      continue;
    }
    if (options.some((option) => option.title.toLowerCase() === title.toLowerCase() && option.link === link)) continue;
    options.push({ title, note, link });
  }
  return { options };
}

/** The ids of the options most people ticked: several when they tie, none before the first vote. */
export function leadingOptions(options: { id: string; votes: number }[]) {
  const most = Math.max(0, ...options.map((option) => option.votes));
  return most === 0 ? [] : options.filter((option) => option.votes === most).map((option) => option.id);
}

/** Open votes the person hasn't answered: the ones to remind them of on the trip home. */
export function unansweredPolls<Poll extends { closed: boolean; options: { voters: { id: string }[] }[] }>(polls: Poll[], userId: string) {
  return polls.filter((poll) => !poll.closed && !poll.options.some((option) => option.voters.some((voter) => voter.id === userId)));
}
