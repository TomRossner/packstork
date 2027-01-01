import { membershipOf } from "@/lib/membership";
import { takeUse } from "@/lib/monthly-use";
import { monthOf, searchesLeft, sharedLimit } from "@/lib/premium";
import { prisma } from "@/lib/prisma";
import { takeRateLimit } from "@/lib/rate-limit";
import { searchBudget, type SearchBudget } from "@/lib/search-budget";

/*
 * How much AI and web search one person, and everyone together, may use in a day. These only stop runaway use
 * and are the same for everyone, except that part of what everyone shares is kept for Premium. What the free plan and Premium include each month is in src/lib/premium.ts.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

function setting(name: string, fallback: number) {
  const value = Number(process.env[name]?.trim() || NaN);
  return Number.isInteger(value) && value >= 0 ? value : fallback;
}

const limits = {
  /** Plans and assistant questions a person may start in 24 hours, and all people together. */
  runs: () => setting("PLANNER_DAILY_RUNS", 10) || 10,
  allRuns: () => setting("PLANNER_DAILY_RUNS_ALL", 100),
  /** Plan translations for everyone together in 24 hours. Anyone with a voting link can ask for one. */
  allTranslations: () => setting("TRANSLATION_DAILY_ALL", 100),
  /** Web searches a person's runs may make in 24 hours. */
  searches: () => setting("PLANNER_DAILY_SEARCHES", 150),
  /** Web searches everyone may make in a calendar month: Tavily's free plan has 1,000. */
  allSearches: () => setting("SEARCH_MONTHLY_LIMIT", 1000),
  /** Files and photos a person may have read, closets matched and workbooks imported, in 24 hours. */
  reads: () => setting("AI_DAILY_READS", 60),
};

/** The kind of run a plan translation is recorded as. */
export const TRANSLATION_RUN = "translate";

/** Whether everyone together may have one more plan translated today. */
export async function translationsLeft() {
  const today = await prisma.planRun.count({ where: { kind: TRANSLATION_RUN, createdAt: { gte: new Date(Date.now() - DAY_MS) } } });
  return today < limits.allTranslations();
}

/** Why a person can't start another run now, or null when they can. */
export async function runLimit(userId: string): Promise<{ reason: "person"; count: number } | { reason: "everyone" } | null> {
  const createdAt = { gte: new Date(Date.now() - DAY_MS) };
  // Translations are often asked for by the plan's voters, so they don't use up its owner's day.
  const kind = { not: TRANSLATION_RUN };
  const [own, all, { premium }] = await Promise.all([
    prisma.planRun.count({ where: { userId, createdAt, kind } }),
    prisma.planRun.count({ where: { createdAt, kind } }),
    membershipOf(userId),
  ]);
  if (own >= limits.runs()) return { reason: "person", count: limits.runs() };
  if (all >= sharedLimit(limits.allRuns(), premium)) return { reason: "everyone" };
  return null;
}

const SEARCHES = "web-search";
const month = () => monthOf(Date.now());

/** Takes one search from the month's shared allowance, in one step so two at once can't both take the last. */
async function takeMonthlySearch(premium: boolean) {
  const limit = sharedLimit(limits.allSearches(), premium);
  if (limit <= 0) return false;
  const taken = await prisma.$executeRaw`
    INSERT INTO "UsageCounter" ("key", "period", "count") VALUES (${SEARCHES}, ${month()}, 1)
    ON CONFLICT ("key", "period") DO UPDATE SET "count" = "UsageCounter"."count" + 1
    WHERE "UsageCounter"."count" < ${limit}`;
  return taken > 0;
}

/** Web searches made this month by everyone, and how many a month allows. */
export async function monthlySearches() {
  const counter = await prisma.usageCounter.findUnique({ where: { key_period: { key: SEARCHES, period: month() } } });
  return { used: counter?.count ?? 0, limit: limits.allSearches() };
}

/** Web searches someone may still make this month, out of what everyone shares. */
export async function monthlySearchesLeft(userId: string, premium: boolean) {
  const [shared, own] = await Promise.all([
    monthlySearches(),
    prisma.planRun.aggregate({ where: { userId, createdAt: { gte: new Date(`${month()}-01T00:00:00Z`) } }, _sum: { searches: true } }),
  ]);
  return searchesLeft({ ...shared, own: own._sum.searches ?? 0, premium });
}

/** The searches a person's next run may make: what's left of their day, and of everyone's month. */
export async function searchBudgetFor(userId: string): Promise<SearchBudget> {
  const { premium } = await membershipOf(userId);
  const [today, left] = await Promise.all([
    prisma.planRun.aggregate({ where: { userId, createdAt: { gte: new Date(Date.now() - DAY_MS) } }, _sum: { searches: true } }),
    monthlySearchesLeft(userId, premium),
  ]);
  return searchBudget(Math.min(limits.searches() - (today._sum.searches ?? 0), left), () => takeMonthlySearch(premium));
}

/**
 * Whether a person may have one more file read by AI: within today's limit, and within their month's, which it
 * takes one from. Today's is counted in memory, like the sign-in limits: a restart clears it, which is fine for
 * a limit that only stops runaway use.
 */
export async function takeFileRead(userId: string) {
  return takeRateLimit(`ai-read:${userId}`, limits.reads(), DAY_MS).ok && (await takeUse(userId, "reads")).ok;
}
