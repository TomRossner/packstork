import { z } from "zod";

/*
 * Multi-day treks in the trip planner: what the traveler says about the walk, each day of it, and the checks a
 * trek plan must pass. No database or AI here, so it is unit-tested (trek.test.ts).
 */

export const TREK_SLEEPS = ["huts", "camping", "mix"] as const;
export type TrekSleep = (typeof TREK_SLEEPS)[number];
export const TREK_ROOMS = ["any", "dorm", "private"] as const;
export const TREK_LEVELS = ["easy", "moderate", "hard"] as const;
export const TREK_HOURS = { min: 3, max: 10, usual: 6 } as const;

/** The brief's answers about the walk. */
export const TrekBrief = z.object({
  sleep: z.enum(TREK_SLEEPS),
  /** A bed in a shared dorm or a private room, where they sleep in huts. */
  room: z.enum(TREK_ROOMS).optional(),
  level: z.enum(TREK_LEVELS),
  /** The most hours they want to walk in a day. */
  hours: z.number().int().min(TREK_HOURS.min).max(TREK_HOURS.max),
});
export type TrekBrief = z.infer<typeof TrekBrief>;

/** What a night on a trek is: "valley" is an ordinary hotel or guesthouse, before, after or between the walks. */
export const NIGHT_KINDS = ["hut", "campsite", "wildCamp", "valley"] as const;
export type NightKind = (typeof NIGHT_KINDS)[number];

export const TrekStage = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  from: z.string().trim().min(2).max(80),
  to: z.string().trim().min(2).max(80),
  km: z.number().positive().max(60),
  up: z.number().int().nonnegative().max(4000).describe("Meters climbed."),
  down: z.number().int().nonnegative().max(4000).describe("Meters descended."),
  hours: z.number().positive().max(16).describe("Walking time without breaks, for this group."),
  note: z.string().trim().max(200).optional().describe("In the traveler's language: the hard part, a shortcut or bus, or where to get water, food or gas."),
});
export type TrekStage = z.infer<typeof TrekStage>;

type Night = { category: string; title: string; sleep?: NightKind; start?: string; end?: string };
type TrekPlan = { startDate: string; endDate: string; stages?: TrekStage[]; lines: Night[] };

/**
 * About how long a day takes, by the rule on hiking signposts: 4 km, 300 m up or 500 m down an hour, and the
 * shorter of flat and steep counts half.
 */
export function walkingHours({ km, up, down }: Pick<TrekStage, "km" | "up" | "down">) {
  const flat = km / 4;
  const steep = up / 300 + down / 500;
  return Math.max(flat, steep) + Math.min(flat, steep) / 2;
}

const day = (iso: string) => iso.slice(0, 10);

/** What to fix in a trek plan, in plain words for the agent. */
export function trekProblems(plan: TrekPlan, trek: TrekBrief): string[] {
  const problems: string[] = [];
  const stages = plan.stages ?? [];
  if (stages.length < 2) problems.push("A trek needs stages: one for each day of walking, at least two.");
  stages.forEach((stage, index) => {
    const name = `The stage on ${stage.date} (${stage.from} to ${stage.to})`;
    if (stage.date < plan.startDate || stage.date > plan.endDate) problems.push(`${name} is outside startDate–endDate.`);
    if (index > 0 && stage.date <= stages[index - 1].date) problems.push(`${name} must come after the stage before it: one stage a day, in order.`);
    // A little over is fine: huts are where they are.
    if (stage.hours > trek.hours + 1) problems.push(`${name} is ${stage.hours} hours; they want ${trek.hours} at most. Split it, take a shorter way or a lift, or choose another route.`);
    // Fast walkers beat the signposts, but not by this much.
    const usual = walkingHours(stage);
    if (stage.hours < usual * 0.6) problems.push(`${name} says ${stage.hours} hours, but ${stage.km} km with ${stage.up} m up and ${stage.down} m down takes about ${Math.round(usual)}. Correct the numbers.`);
  });

  const stays = plan.lines.filter((line) => line.category === "stay");
  for (const stay of stays) {
    if (!stay.sleep) problems.push(`Stay "${stay.title}" needs sleep: hut, campsite, wildCamp or valley.`);
    if (stay.sleep === "hut" && trek.sleep === "camping") problems.push(`"${stay.title}" is a hut, but they want to camp.`);
    if ((stay.sleep === "campsite" || stay.sleep === "wildCamp") && trek.sleep === "huts") problems.push(`"${stay.title}" is camping, but they want to sleep in huts.`);
  }
  if (stages.length >= 2) {
    // Day trips from one hotel aren't a trek: most nights between the first and last walk are on the route.
    const first = stages[0].date;
    const last = stages[stages.length - 1].date;
    let nights = 0;
    let valley = 0;
    for (let night = Date.parse(first); night < Date.parse(last); night += 86_400_000) {
      const date = new Date(night).toISOString().slice(0, 10);
      const stay = stays.find((one) => one.start && one.end && day(one.start) <= date && day(one.end) > date);
      nights += 1;
      if (stay?.sleep === "valley") valley += 1;
    }
    if (nights > 0 && valley > nights / 2) problems.push(`${valley} of the ${nights} nights on the trek are in hotels. Sleep ${trek.sleep === "camping" ? "at campsites" : trek.sleep === "huts" ? "in huts" : "in huts or campsites"} along the route.`);
  }
  return problems;
}
