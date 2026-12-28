import type { PlanOption } from "./planner.ts";

/*
 * Voting on a shared plan: what a vote may hold, how votes add up, and what the shared page leaves out.
 * No database here, so it is unit-tested (plan-votes.test.ts). The actions are in actions/plan-votes.ts.
 */

export const VOTE_LIMITS = { name: 40, comment: 500, perPlan: 50 } as const;

/** A voting link's code, as sharePlan makes it. */
export const VOTE_TOKEN = /^[A-Za-z0-9_-]{32}$/;

export type Vote = { name: string; works: number[]; favorite: number | null; comment: string | null };

/** What someone sent, made safe to save, or the part that needs fixing. The favorite always counts as working too. */
export function cleanVote(
  input: { name: string; works: string[]; favorite: string; comment: string },
  optionCount: number,
): Vote | { problem: "name" | "empty" } {
  const option = (value: string) => {
    const index = /^\d{1,2}$/.test(value) ? Number(value) : -1;
    return index >= 0 && index < optionCount ? index : null;
  };
  const favorite = option(input.favorite);
  const picked = [...input.works.map(option), favorite].filter((index): index is number => index != null);
  const works = [...new Set(picked)].sort((a, b) => a - b);
  const name = input.name.replace(/\s+/g, " ").trim().slice(0, VOTE_LIMITS.name);
  const comment = input.comment.trim().slice(0, VOTE_LIMITS.comment) || null;
  if (!name) return { problem: "name" };
  // "None of these" is an answer too, but it needs a word on why.
  if (works.length === 0 && !comment) return { problem: "empty" };
  return { name, works, favorite, comment };
}

/** A comment short enough for a notification, on one line. */
export function commentPreview(comment: string, max = 140): string {
  const line = comment.replace(/\s+/g, " ").trim();
  const letters = [...line];
  return letters.length > max ? `${letters.slice(0, max - 1).join("").trimEnd()}…` : line;
}

export type Tally = { works: string[]; favorites: number };

/** For each plan, who it works for and how many like it best. */
export function tallyVotes(votes: Pick<Vote, "name" | "works" | "favorite">[], optionCount: number): Tally[] {
  return Array.from({ length: optionCount }, (_, index) => ({
    works: votes.filter((vote) => vote.works.includes(index)).map((vote) => vote.name),
    favorites: votes.filter((vote) => vote.favorite === index).length,
  }));
}

/** The plan that works for the most people, then the one most like best. Null while plans are tied or nobody picked one. */
export function leadingPlan(tallies: Tally[]): number | null {
  const ranked = tallies
    .map((tally, index) => ({ index, works: tally.works.length, favorites: tally.favorites }))
    .sort((a, b) => b.works - a.works || b.favorites - a.favorites);
  const [first, second] = ranked;
  if (!first || first.works === 0) return null;
  if (second && second.works === first.works && second.favorites === first.favorites) return null;
  return first.index;
}

/** What to call each plan in a list: "Les Gets" or "Budget", with the place first ("Lisbon · Budget") when there are several. */
export function planNames(labels: { place?: string; tier: string }[]): string[] {
  const severalPlaces = new Set(labels.map((label) => label.place)).size > 1;
  return labels.map(({ place, tier }) => (severalPlaces && place && place !== tier ? `${place} · ${tier}` : tier));
}

/** A plan as others see it: without step-free access, which can say something about a person's health. */
export function forSharing(option: PlanOption): PlanOption {
  return {
    ...option,
    lines: option.lines.map((line) => (line.covers ? { ...line, covers: line.covers.filter((want) => want !== "stepFree") } : line)),
    notCovered: option.notCovered?.filter((item) => item.want !== "stepFree"),
  };
}
