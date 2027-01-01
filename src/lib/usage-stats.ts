import { Prisma } from "@/generated/prisma/client";
import { costOf, type Tokens } from "@/lib/ai-cost";
import { monthlySearches } from "@/lib/allowances";
import { prisma } from "@/lib/prisma";
import { bucketStarts, fillBuckets, type Period } from "@/lib/usage-periods";

/*
 * The numbers on the private dashboard. Counts only: no names, emails or trips. scripts/activity-report.mjs
 * prints much the same in a terminal.
 */

type Count = { name: string; times: number; people: number };

/** Times are saved in UTC without a zone, so limits are compared as such text, never as a zoned date. */
async function limitsOf(period: Period, timeZone: string) {
  const [row] = await prisma.$queryRaw<{ firstDay: string; start: string; previousStart: string; previousEnd: string }[]>`
    WITH local AS (SELECT date_trunc('day', now() AT TIME ZONE ${timeZone}) - make_interval(days => ${period.days - 1}::int) AS start)
    SELECT to_char(start, 'YYYY-MM-DD') AS "firstDay",
           ((start AT TIME ZONE ${timeZone}) AT TIME ZONE 'UTC')::text AS start,
           (((start - make_interval(days => ${period.days}::int)) AT TIME ZONE ${timeZone}) AT TIME ZONE 'UTC')::text AS "previousStart",
           ((now() AT TIME ZONE 'UTC') - make_interval(days => ${period.days}::int))::text AS "previousEnd"
    FROM local`;
  return row;
}

type CostRow = Tokens & { userId: string; kind: string; model: string; times: number; searches: number; premium: boolean };

/** What AI cost in dollars, by what it was for and by kind of member. Models without a known price are named, not guessed. */
function costSummary(rows: CostRow[]) {
  const kinds = new Map<string, { kind: string; times: number; cost: number }>();
  const people = new Map<string, { premium: boolean; cost: number }>();
  const unpriced = new Set<string>();
  for (const row of rows) {
    const cost = costOf(row.model, row, row.searches);
    if (cost === null) unpriced.add(row.model);
    const kind = kinds.get(row.kind) ?? { kind: row.kind, times: 0, cost: 0 };
    kinds.set(row.kind, { ...kind, times: kind.times + row.times, cost: kind.cost + (cost ?? 0) });
    people.set(row.userId, { premium: row.premium, cost: (people.get(row.userId)?.cost ?? 0) + (cost ?? 0) });
  }
  const members = (premium: boolean) => {
    const costs = [...people.values()].filter((one) => one.premium === premium).map((one) => one.cost);
    const total = costs.reduce((sum, one) => sum + one, 0);
    return { premium, people: costs.length, total, average: costs.length > 0 ? total / costs.length : 0, most: Math.max(0, ...costs) };
  };
  return { kinds: [...kinds.values()].sort((a, b) => b.cost - a.cost), members: [members(false), members(true)], unpriced: [...unpriced] };
}

export async function usageStats(period: Period, timeZone: string, /** Leaves this person's own use out. */ without: string | null) {
  const { firstDay, start, previousStart, previousEnd } = await limitsOf(period, timeZone);
  const others = without ? Prisma.sql`AND "userId" IS DISTINCT FROM ${without}` : Prisma.empty;
  const since = Prisma.sql`"createdAt" >= ${start}::timestamp ${others}`;
  // Up to this time of day in the period before, so an unfinished today isn't compared with a whole day.
  const before = Prisma.sql`"createdAt" >= ${previousStart}::timestamp AND "createdAt" < ${previousEnd}::timestamp ${others}`;
  const column = Prisma.sql`(((("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${timeZone})::date - ${firstDay}::date) / ${period.bucket}::int)::int`;
  const totals = (range: Prisma.Sql) => prisma.$queryRaw<{ active: number; accounts: number; trips: number; plans: number; questions: number }[]>`
    SELECT count(DISTINCT "userId")::int AS active,
           count(*) FILTER (WHERE name = 'accountCreated')::int AS accounts,
           count(*) FILTER (WHERE name = 'tripCreated')::int AS trips,
           count(*) FILTER (WHERE name = 'planStarted')::int AS plans,
           count(*) FILTER (WHERE name = 'assistantAsked')::int AS questions
    FROM "AppEvent" WHERE ${range}`;
  const byDetail = (name: string, detail: string) => prisma.$queryRaw<Count[]>`
    SELECT coalesce(props->>${detail}, 'unknown') AS name, count(*)::int AS times, count(DISTINCT "userId")::int AS people
    FROM "AppEvent" WHERE name = ${name} AND ${since} GROUP BY 1 ORDER BY 2 DESC, 1`;

  const [now, previous, series, funnel, sections, purposes, asked, runs, files, votes, everyone, searches, errors, reports, openReports, costs] = await Promise.all([
    totals(since),
    totals(before),
    prisma.$queryRaw<{ bucket: number; active: number; plans: number; questions: number }[]>`
      SELECT ${column} AS bucket, count(DISTINCT "userId")::int AS active,
             count(*) FILTER (WHERE name = 'planStarted')::int AS plans,
             count(*) FILTER (WHERE name = 'assistantAsked')::int AS questions
      FROM "AppEvent" WHERE ${since} GROUP BY 1`,
    prisma.$queryRaw<{ started: number; finished: number; shared: number; trips: number }[]>`
      SELECT count(*) FILTER (WHERE name = 'planStarted')::int AS started,
             count(*) FILTER (WHERE name = 'planFinished' AND props->>'failed' = 'false')::int AS finished,
             count(*) FILTER (WHERE name = 'planShared')::int AS shared,
             count(*) FILTER (WHERE name = 'tripCreated' AND props->>'how' = 'plan')::int AS trips
      FROM "AppEvent" WHERE ${since}`,
    byDetail("sectionOpened", "section"),
    byDetail("planStarted", "purpose"),
    byDetail("assistantAsked", "section"),
    prisma.$queryRaw<{ kind: string; model: string; runs: number; failed: number; seconds: number | null; searches: number; tokensIn: number; tokensOut: number }[]>`
      SELECT kind, model, count(*)::int AS runs, count(error)::int AS failed,
             round(avg(ms) FILTER (WHERE ms > 1 AND error IS NULL) / 1000.0)::int AS seconds, sum(searches)::int AS searches,
             sum("inputTokens")::float8 AS "tokensIn", sum("outputTokens")::float8 AS "tokensOut"
      FROM "PlanRun" WHERE ${since} GROUP BY kind, model ORDER BY runs DESC`,
    prisma.$queryRaw<{ kind: string; read: number; failed: number; limited: number }[]>`
      SELECT coalesce(props->>'kind', 'unknown') AS kind,
             count(*) FILTER (WHERE props->>'outcome' = 'read')::int AS read,
             count(*) FILTER (WHERE props->>'outcome' = 'failed')::int AS failed,
             count(*) FILTER (WHERE props->>'outcome' = 'limit')::int AS limited
      FROM "AppEvent" WHERE name = 'fileRead' AND ${since} GROUP BY 1 ORDER BY count(*) DESC`,
    prisma.$queryRaw<{ votes: number; guests: number; plans: number }[]>`
      SELECT count(*)::int AS votes, count(*) FILTER (WHERE "userId" IS NULL)::int AS guests, count(DISTINCT "planId")::int AS plans
      FROM "PlanVote" WHERE ${since}`,
    Promise.all([prisma.user.count({ where: { guestTripId: null } }), prisma.trip.count()]),
    monthlySearches(),
    prisma.appError.findMany({ where: { lastSeenAt: { gte: new Date(`${start.replace(" ", "T")}Z`) } }, orderBy: { lastSeenAt: "desc" }, take: 30 }),
    // Everything still open, however old, then what was fixed in this period.
    prisma.problemReport.findMany({
      where: { OR: [{ fixedAt: null }, { createdAt: { gte: new Date(`${start.replace(" ", "T")}Z`) } }] },
      orderBy: [{ fixedAt: { sort: "asc", nulls: "first" } }, { createdAt: "desc" }],
      take: 50,
      omit: { userAgent: true },
    }),
    prisma.problemReport.count({ where: { fixedAt: null } }),
    prisma.$queryRaw<CostRow[]>`
      SELECT "userId", kind, model, count(*)::int AS times, sum(searches)::int AS searches, sum("inputTokens")::float8 AS "inputTokens",
             sum("cachedTokens")::float8 AS "cachedTokens", sum("cacheWriteTokens")::float8 AS "cacheWriteTokens", sum("outputTokens")::float8 AS "outputTokens",
             EXISTS (SELECT 1 FROM "Premium" p WHERE p."userId" = used."userId" AND (p."endsAt" IS NULL OR p."endsAt" > now() AT TIME ZONE 'UTC'))
               OR EXISTS (SELECT 1 FROM "PlayPurchase" p WHERE p."userId" = used."userId" AND p.state IN ('active', 'grace', 'canceled') AND p."expiresAt" > now() AT TIME ZONE 'UTC') AS premium
      FROM (
        SELECT "userId", kind, model, searches, "inputTokens", "cachedTokens", "cacheWriteTokens", "outputTokens", "createdAt" FROM "PlanRun"
        UNION ALL
        SELECT "userId", 'read:' || kind, model, 0, "inputTokens", "cachedTokens", "cacheWriteTokens", "outputTokens", "createdAt" FROM "AiRead"
      ) used WHERE ${since} GROUP BY "userId", kind, model`,
  ]);

  const days = bucketStarts(firstDay, period);
  const values = (key: "active" | "plans" | "questions") => fillBuckets(series.map((row) => ({ bucket: row.bucket, count: row[key] })), days.length);
  return {
    now: now[0],
    previous: previous[0],
    days,
    active: values("active"),
    plans: values("plans"),
    questions: values("questions"),
    funnel: funnel[0],
    sections,
    purposes,
    asked,
    runs,
    files,
    votes: votes[0],
    accounts: everyone[0],
    trips: everyone[1],
    searches,
    errors,
    reports,
    openReports,
    costs: costSummary(costs),
  };
}
