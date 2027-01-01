// Runs the test briefs (planner-briefs.ts) through the real planner and scores the plans, to compare the
// planner before and after a change. Uses the AI gateway and, unless told not to, real web searches: all
// thirteen take about 200 of the 1,000 a month in Tavily's free plan, so it says how many it may use first.
//
//   npx tsx --env-file=.env --env-file=.env.local scripts/test-planner.mts --only city-weekend
//   ... --only ski-toddlers,no-place     some briefs
//   ... --all                            every brief
//   ... --no-search                      plan from the model's own estimates, with no web searches
//   ... --schedules                      check real flight numbers too. Off by default: it uses the month's
//                                        AeroDataBox units, up to 24 a place, which the live site shares
//   ... --compare planner-results/x.json show the change from an earlier run
//
// Plans and scores are saved in planner-results/, which git ignores. Nothing is written to the database
// except errors. These searches aren't in the app's monthly count (UsageCounter), but Tavily counts them.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { convertAmount } from "@/lib/fx";
import { scorePlans, type PlanScore } from "@/lib/plan-score";
import { lineTotal, type PlanOption, type TripBrief } from "@/lib/planner";
import { plannerConfigured, plannerModel, runPlanner, webSearchConfigured } from "@/lib/planner-agent";
import { searchBudget } from "@/lib/search-budget";
import { testBriefs } from "./planner-briefs";

type Result = {
  id: string;
  score: PlanScore & { seconds: number; searches: number; toolCalls: number; tokens: number; cached: number };
  error: string | null;
  totals: number[];
  brief: TripBrief;
  options: PlanOption[];
};

/** Searches one place may take: the agent's 12 and a Booking.com lookup for each stay. */
const PER_PLACE = 22;
const AT_ONCE = 4;

const { values: args } = parseArgs({
  options: {
    only: { type: "string" },
    all: { type: "boolean", default: false },
    "no-search": { type: "boolean", default: false },
    schedules: { type: "boolean", default: false },
    compare: { type: "string" },
  },
});

const today = new Date().toISOString().slice(0, 10);
const every = testBriefs(today);
const ids = args.only?.split(",").map((id) => id.trim());
const unknown = ids?.filter((id) => !every.some((one) => one.id === id)) ?? [];
if ((!ids && !args.all) || unknown.length > 0) {
  if (unknown.length > 0) console.error(`No such brief: ${unknown.join(", ")}\n`);
  console.log("Choose briefs with --only id,id or run them --all:\n");
  for (const one of every) console.log(`  ${one.id.padEnd(22)} ${one.about}`);
  process.exit(unknown.length > 0 ? 1 : 0);
}
if (!plannerConfigured()) {
  console.error("The AI gateway isn't set up: pass --env-file=.env");
  process.exit(1);
}

const chosen = ids ? every.filter((one) => ids.includes(one.id)) : every;
const search = !args["no-search"] && webSearchConfigured();
const places = chosen.reduce((sum, one) => sum + Math.max(1, one.brief.places.length), 0);
console.log(`${chosen.length} briefs with ${plannerModel()}, ${search ? `at most ${places * PER_PLACE} web searches` : "no web searches"}`);

async function run({ id, brief, locale }: (typeof every)[number]): Promise<Result> {
  const started = Date.now();
  const budget = searchBudget(search ? Math.max(1, brief.places.length) * PER_PLACE : 0);
  const made = await runPlanner(brief, locale ?? "en", budget, () => {}, args.schedules);
  const seconds = Math.round((Date.now() - started) / 1000);
  const totals: number[] = [];
  for (const option of made.options) {
    let total = 0;
    for (const line of option.lines) {
      const amount = lineTotal(line, brief);
      if (amount !== null && line.price) total += (await convertAmount(amount, line.price.currency, brief.budget.currency)) ?? 0;
    }
    totals.push(Math.round(total));
  }
  console.log(`  ${id}: ${made.options.length} plans in ${seconds}s${made.error ? ` (${made.error})` : ""}`);
  return {
    id,
    score: {
      ...scorePlans(made.options, brief, totals),
      seconds,
      searches: budget.used(),
      toolCalls: made.toolCalls,
      tokens: made.tokens.inputTokens + made.tokens.outputTokens,
      cached: made.tokens.cachedTokens,
    },
    error: made.error,
    totals,
    brief,
    options: made.options,
  };
}

const waiting = [...chosen];
const results: Result[] = [];
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    for (let next = waiting.shift(); next; next = waiting.shift()) results.push(await run(next));
  }),
);
results.sort((a, b) => every.findIndex((one) => one.id === a.id) - every.findIndex((one) => one.id === b.id));

console.log();
console.table(Object.fromEntries(results.map((one) => [one.id, one.score])));

if (args.compare) {
  const earlier = JSON.parse(readFileSync(args.compare, "utf8")) as { results: Result[] };
  const change = results.flatMap((now) => {
    const saved = earlier.results.find((one) => one.id === now.id);
    if (!saved) return [];
    // Scored again from its plans, so a check added since then counts for both.
    const before = { score: { ...saved.score, ...scorePlans(saved.options, saved.brief, saved.totals) } };
    const keys = Object.keys(now.score) as (keyof Result["score"])[];
    return [[now.id, Object.fromEntries(keys.map((key) => [key, Math.round((now.score[key] - (before.score[key] ?? 0)) * 100) / 100]))]];
  });
  console.log(`Change from ${args.compare}`);
  console.table(Object.fromEntries(change));
}

mkdirSync("planner-results", { recursive: true });
const file = `planner-results/${new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-")}${search ? "" : "-no-search"}.json`;
writeFileSync(file, JSON.stringify({ model: plannerModel(), search, results }, null, 2));
console.log(`Saved to ${file}`);
process.exit(0);
