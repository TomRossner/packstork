// Prints what's been going on in the app: sign-ups, actions, sections opened, AI runs, errors and problem
// reports. Reads only, and shows no names or emails.
//
//   node --env-file=.env scripts/activity-report.mjs        the last 30 days
//   node --env-file=.env scripts/activity-report.mjs 7      the last 7 days
import pg from "pg";

const days = Number(process.argv[2] ?? 30);
if (!Number.isInteger(days) || days < 1) {
  console.error("Give a number of days, such as 7.");
  process.exit(1);
}
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query("SET default_transaction_read_only = on");

async function show(title, sql, values = [days]) {
  const { rows } = await client.query(sql, values);
  console.log(`\n${title}`);
  if (rows.length === 0) console.log("  Nothing yet.");
  else console.table(rows);
}
const since = `now() - make_interval(days => $1)`;

console.log(`The last ${days} days`);
await show("People and trips", `
  SELECT (SELECT count(*)::int FROM "User" WHERE "guestTripId" IS NULL) AS accounts,
         (SELECT count(*)::int FROM "User" WHERE "guestTripId" IS NULL AND "createdAt" > ${since}) AS "new accounts",
         (SELECT count(DISTINCT "userId")::int FROM "AppEvent" WHERE "createdAt" > ${since}) AS "active people",
         (SELECT count(*)::int FROM "Trip") AS trips,
         (SELECT count(*)::int FROM "Trip" WHERE "createdAt" > ${since}) AS "new trips"`);
await show("Actions", `
  SELECT name, count(*)::int AS times, count(DISTINCT "userId")::int AS people
  FROM "AppEvent" WHERE name <> 'sectionOpened' AND "createdAt" > ${since} GROUP BY name ORDER BY times DESC`);
await show("Parts of the app opened (once a day per person)", `
  SELECT props->>'section' AS section, count(*)::int AS days, count(DISTINCT "userId")::int AS people
  FROM "AppEvent" WHERE name = 'sectionOpened' AND "createdAt" > ${since} GROUP BY 1 ORDER BY 2 DESC`);
await show("What plans are for", `
  SELECT props->>'purpose' AS purpose, count(*)::int AS started
  FROM "AppEvent" WHERE name = 'planStarted' AND "createdAt" > ${since} GROUP BY 1 ORDER BY 2 DESC`);
await show("Where people ask Storbert", `
  SELECT coalesce(props->>'section', 'all') AS section, count(*)::int AS questions, count(DISTINCT "userId")::int AS people
  FROM "AppEvent" WHERE name = 'assistantAsked' AND "createdAt" > ${since} GROUP BY 1 ORDER BY 2 DESC`);
await show("Votes on shared plans", `
  SELECT count(DISTINCT "planId")::int AS "plans voted on", count(*)::int AS votes, count(*) FILTER (WHERE "userId" IS NULL)::int AS "by guests"
  FROM "PlanVote" WHERE "createdAt" > ${since} HAVING count(*) > 0`);
await show("AI runs", `
  SELECT kind, model, count(*)::int AS runs, count(error)::int AS failed, sum(searches)::int AS searches,
         sum("inputTokens")::int AS "tokens in", sum("outputTokens")::int AS "tokens out",
         round(avg(ms) FILTER (WHERE ms > 1) / 1000.0)::int AS "avg seconds"
  FROM "PlanRun" WHERE "createdAt" > ${since} GROUP BY kind, model ORDER BY runs DESC`);
await show("Web searches by month", `SELECT period AS month, count FROM "UsageCounter" WHERE key = 'web-search' ORDER BY period DESC LIMIT 6`, []);
await show("Errors", `
  SELECT source, left(message, 90) AS message, route, count AS "times ever", to_char("lastSeenAt", 'YYYY-MM-DD HH24:MI') AS last, release
  FROM "AppError" WHERE "lastSeenAt" > ${since} ORDER BY "lastSeenAt" DESC LIMIT 25`);
await show("Problem reports", `
  SELECT to_char("createdAt", 'YYYY-MM-DD HH24:MI') AS sent, route, left(message, 120) AS message, "fixedAt" IS NOT NULL AS fixed
  FROM "ProblemReport" WHERE "createdAt" > ${since} ORDER BY "createdAt" DESC LIMIT 25`);
await client.end();
