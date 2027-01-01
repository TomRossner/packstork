import { takeUse } from "@/lib/monthly-use";
import { prisma } from "@/lib/prisma";
import { takeRateLimit } from "@/lib/rate-limit";
import { searchBudget, type SearchBudget } from "@/lib/search-budget";

/*
 * How much AI and web search one person, and everyone together, may use in a day. These only stop runaway use
 * and are the same for everyone. What the free plan and Premium include each month is in src/lib/premium.ts.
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
  const [own, all] = await Promise.all([
    prisma.planRun.count({ where: { userId, createdAt, kind } }),
    prisma.planRun.count({ where: { createdAt, kind } }),
  ]);
  if (own >= limits.runs()) return { reason: "person", count: limits.runs() };
  if (all >= limits.allRuns()) return { reason: "everyone" };
  return null;
}

const SEARCHES = "web-search";
const month = () => new Date().toISOString().slice(0, 7);

/** Takes one search from the month's shared allowance, in one step so two at once can't both take the last. */
async function takeMonthlySearch() {
  const limit = limits.allSearches();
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

/** Web searches left this month for everyone. */
export async function monthlySearchesLeft() {
  const { used, limit } = await monthlySearches();
  return Math.max(0, limit - used);
}

/** The searches a person's next run may make: what's left of their day, and of everyone's month. */
export async function searchBudgetFor(userId: string): Promise<SearchBudget> {
  const [today, everyone] = await Promise.all([
    prisma.planRun.aggregate({ where: { userId, createdAt: { gte: new Date(Date.now() - DAY_MS) } }, _sum: { searches: true } }),
    monthlySearchesLeft(),
  ]);
  return searchBudget(Math.min(limits.searches() - (today._sum.searches ?? 0), everyone), takeMonthlySearch);
}

/**
 * Whether a person may have one more file read by AI: within today's limit, and within their month's, which it
 * takes one from. Today's is counted in memory, like the sign-in limits: a restart clears it, which is fine for
 * a limit that only stops runaway use.
 */
export async function takeFileRead(userId: string) {
  return takeRateLimit(`ai-read:${userId}`, limits.reads(), DAY_MS).ok && (await takeUse(userId, "reads")).ok;
}
