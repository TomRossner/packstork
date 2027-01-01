/*
 * What the free plan and Premium include. To change a limit, change it here: the Premium page and every check
 * read these numbers. Everything that isn't listed is the same for everyone.
 */

export const USE_KINDS = ["places", "questions", "reads"] as const;
/** Places Storbert plans, questions he answers, and files and photos AI reads. */
export type UseKind = (typeof USE_KINDS)[number];

/** How much each plan includes in a calendar month. */
export const MONTHLY_LIMITS: Record<"free" | "premium", Record<UseKind, number>> = {
  free: { places: 3, questions: 5, reads: 30 },
  premium: { places: 15, questions: 40, reads: 300 },
};

/**
 * The part of what everyone shares (the day's AI runs, the month's web searches) that's kept for people with
 * Premium, so free use can't use up what they pay for.
 */
const KEPT_FOR_PREMIUM = 0.3;
/** The most of the month's web searches one person can use, Premium or not. */
const MOST_FOR_ONE = 0.25;

/** How much of a shared limit someone may use up to, counting everyone's use. */
export const sharedLimit = (limit: number, premium: boolean) => (premium ? limit : Math.floor(limit * (1 - KEPT_FOR_PREMIUM)));

/** The web searches someone may still make this month, from what everyone and they themselves have used. */
export function searchesLeft({ limit, used, own, premium }: { limit: number; used: number; own: number; premium: boolean }) {
  return Math.max(0, Math.min(sharedLimit(limit, premium) - used, Math.ceil(limit * MOST_FOR_ONE) - own));
}

/** Whether someone's Premium record counts now. */
export function premiumIsOn(premium: { endsAt: Date | null } | null | undefined, now = Date.now()) {
  return Boolean(premium) && (!premium!.endsAt || premium!.endsAt.getTime() > now);
}

/** The month a moment belongs to, "2027-01", in UTC. */
export const monthOf = (moment: number) => new Date(moment).toISOString().slice(0, 7);

/** When the month's allowances start again. */
export function nextReset(now = Date.now()) {
  const today = new Date(now);
  return new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 1));
}

type Places = { places: readonly string[] };

/** How many places a plan uses up. The planner runs once for each, and once when it chooses them itself. */
export const placesIn = (brief: Places) => Math.max(1, brief.places.length);

/** How many of those got no plans, so they're given back. */
export function placesWithoutPlans(brief: Places, options: readonly { forPlace?: string }[]) {
  if (options.length === 0) return placesIn(brief);
  return brief.places.filter((place) => !options.some((option) => option.forPlace === place)).length;
}

/** Whether this copy of the app lets anyone signed in switch Premium on for themselves. Never on the live site. */
export const testSwitchOn = () => process.env.PREMIUM_TEST_SWITCH?.trim() === "true";
