import { Prisma } from "@/generated/prisma/client";
import type { Locale } from "@/i18n/config";
import { searchBudgetFor } from "@/lib/allowances";
import { SavedOperation, savedOperations, type TripSnapshot } from "@/lib/assistant";
import { giveBack } from "@/lib/monthly-use";
import { placesIn, placesWithoutPlans } from "@/lib/premium";
import { insuranceCover } from "@/lib/insurance-cover";
import { missingBeds, nightsBetween } from "@/lib/overlaps";
import { idsOf } from "@/lib/who-goes";
import { runAssistant, type AssistantProgress, type EarlierAnswer } from "@/lib/assistant-agent";
import { reportError } from "@/lib/errors";
import { recordEvent } from "@/lib/events";
import { linksOnlyOptions, TripBrief, type PlanProgress } from "@/lib/planner";
import { plannerConfigured, runPlanner } from "@/lib/planner-agent";
import { stayMoment } from "@/lib/day-order";
import { prisma } from "@/lib/prisma";
import type { SearchBudget } from "@/lib/search-budget";
import { storbertSection, type StorbertSection } from "@/lib/storbert-sections";

/*
 * The part of a planner or assistant run that goes on after the page has answered. The actions start it with
 * after(); resumeRuns starts it again when the server stopped partway, such as for a deploy. It can't use
 * anything from a request (cookies, the visitor's language), since a resumed run has none.
 */

/** Saves a run's progress for the waiting screen, at most every 1.5s, with the searches made so far. */
function saveProgress<Progress extends PlanProgress | AssistantProgress>(runId: string, budget: SearchBudget) {
  let latest: Progress | null = null;
  let saved: Progress | null = null;
  let saving: Promise<unknown> = Promise.resolve();
  const timer = setInterval(() => {
    if (!latest || latest === saved) return;
    saved = latest;
    const progress = latest;
    saving = saving.then(() =>
      prisma.planRun.update({ where: { id: runId }, data: { progress, searches: budget.used() } }).catch(() => null),
    );
  }, 1500);
  return {
    report: (progress: Progress) => {
      latest = progress;
    },
    /** Stops saving, once the last save is through. */
    stop: async () => {
      clearInterval(timer);
      await saving;
    },
  };
}

type Outcome = { toolCalls: number; inputTokens: number; outputTokens: number; error: string | null };

/** What a finished run records about itself. */
const finished = (outcome: Outcome, budget: SearchBudget, started: number) => ({
  toolCalls: outcome.toolCalls,
  inputTokens: outcome.inputTokens,
  outputTokens: outcome.outputTokens,
  searches: budget.used(),
  // ms > 0 marks the run finished, even when it took under a millisecond.
  ms: Math.max(1, Date.now() - started),
  error: outcome.error,
  progress: Prisma.DbNull,
});

const seconds = (started: number) => Math.round((Date.now() - started) / 1000);

export type PlanRunJob = { planId: string; runId: string; userId: string; brief: TripBrief; locale: Locale };

/** Runs the agent, or the links-only plan without a gateway or when the agent fails, and saves the result. */
export async function finishPlanRun({ planId, runId, userId, brief, locale }: PlanRunJob) {
  const started = Date.now();
  const budget = await searchBudgetFor(userId);
  const progress = saveProgress<PlanProgress>(runId, budget);
  const result = plannerConfigured()
    ? await runPlanner(brief, locale, budget, progress.report).finally(progress.stop)
    : { options: [], toolCalls: 0, inputTokens: 0, outputTokens: 0, error: "AI gateway not configured" };
  await progress.stop();
  const options = result.options.length > 0 ? result.options : linksOnlyOptions(brief, locale);
  await prisma.tripPlan.update({ where: { id: planId }, data: { options } });
  await prisma.planRun.update({ where: { id: runId }, data: finished(result, budget, started) });
  await giveBack(userId, "places", placesWithoutPlans(brief, result.options), started);
  recordEvent("planFinished", { userId }, {
    purpose: brief.purpose,
    plans: result.options.length,
    seconds: seconds(started),
    failed: result.options.length === 0,
  });
}

export type AssistantRunJob = {
  requestId: string;
  runId: string;
  userId: string;
  tripId: string;
  request: string;
  section: StorbertSection | null;
  locale: Locale;
  /** The question it follows up on. */
  followsId: string | null;
};

/** How many earlier questions and answers a follow-up brings along. */
const EARLIER = 4;

/** The questions and answers a follow-up is about, oldest first. */
async function earlierAnswers(tripId: string, followsId: string | null) {
  const earlier: EarlierAnswer[] = [];
  for (let id = followsId; id && earlier.length < EARLIER; ) {
    const one = await prisma.assistantRequest.findFirst({ where: { id, tripId, summary: { not: null } } });
    if (!one) break;
    const operations = SavedOperation.array().safeParse(one.operations);
    earlier.unshift({
      question: one.request,
      answer: one.summary!,
      suggestions: (operations.success ? operations.data : []).map((operation, index) => ({ ...operation, added: one.applied.includes(index) })),
    });
    id = one.followsId;
  }
  return earlier;
}

export async function finishAssistantRun({ requestId, runId, userId, tripId, request, section, locale, followsId }: AssistantRunJob) {
  const started = Date.now();
  const [snapshot, budget, earlier] = await Promise.all([tripSnapshot(tripId), searchBudgetFor(userId), earlierAnswers(tripId, followsId)]);
  const progress = saveProgress<AssistantProgress>(runId, budget);
  const result = snapshot
    ? await runAssistant(snapshot, request, earlier, section, locale, budget, progress.report).finally(progress.stop)
    : { proposal: null, toolCalls: 0, inputTokens: 0, outputTokens: 0, error: "Trip not found" };
  await progress.stop();
  await prisma.$transaction([
    prisma.planRun.update({ where: { id: runId }, data: finished(result, budget, started) }),
    prisma.assistantRequest.update({
      where: { id: requestId },
      data: result.proposal && snapshot
        ? { status: "READY", summary: result.proposal.summary, operations: savedOperations(result.proposal.operations, snapshot) }
        : { status: "FAILED", summary: null },
    }),
  ]);
  if (!result.proposal) await giveBack(userId, "questions", 1, started);
  recordEvent("assistantAnswered", { userId, tripId }, {
    changes: result.proposal?.operations.length ?? 0,
    seconds: seconds(started),
    failed: !result.proposal,
  });
}

/** A run cut off longer ago than this is closed, not restarted: whoever asked has seen it fail by now. */
const RESUME_WITHIN_MS = 10 * 60_000;
/** One restart each, so a run that brings the server down can't do it again and again. */
const MAX_ATTEMPTS = 2;

/**
 * Starts again the runs the last server left unfinished, and closes the ones too old for that. Called once
 * when the server starts (src/instrumentation.ts), after the old one has stopped.
 */
export async function resumeRuns() {
  const open = await prisma.planRun.findMany({
    where: { ms: 0 },
    include: { plan: { select: { brief: true, locale: true, options: true } }, request: true },
  });
  for (const run of open) {
    const recent = Date.now() - run.startedAt.getTime() < RESUME_WITHIN_MS;
    const brief = run.plan ? TripBrief.safeParse(run.plan.brief).data : undefined;
    const job =
      run.planId && run.plan && brief
        ? () => finishPlanRun({ planId: run.planId!, runId: run.id, userId: run.userId, brief, locale: run.plan!.locale as Locale })
        : run.request
          ? () =>
              finishAssistantRun({
                requestId: run.request!.id,
                runId: run.id,
                userId: run.userId,
                tripId: run.request!.tripId,
                request: run.request!.request,
                section: storbertSection(run.request!.section),
                locale: run.request!.locale as Locale,
                followsId: run.request!.followsId,
              })
          : null;
    if (job && recent && run.attempts < MAX_ATTEMPTS) {
      // Only one server gets to take it.
      const { count } = await prisma.planRun.updateMany({
        where: { id: run.id, ms: 0, attempts: run.attempts },
        data: { attempts: { increment: 1 }, startedAt: new Date(), progress: Prisma.DbNull },
      });
      if (count === 1) void job().catch((error) => reportError("runs", error, "A restarted run failed"));
      continue;
    }
    const closed = await prisma.planRun.updateMany({ where: { id: run.id, ms: 0 }, data: { ms: 1, error: "Cut off by a server restart", progress: Prisma.DbNull } });
    if (closed.count === 1 && run.request) await giveBack(run.userId, "questions", 1, run.createdAt.getTime());
    else if (closed.count === 1 && brief) await giveBack(run.userId, "places", placesIn(brief), run.createdAt.getTime());
    if (run.request?.status === "RUNNING") await prisma.assistantRequest.update({ where: { id: run.request.id }, data: { status: "FAILED" } });
    if (run.planId && brief && Array.isArray(run.plan?.options) && run.plan.options.length === 0) {
      await prisma.tripPlan.update({ where: { id: run.planId }, data: { options: linksOnlyOptions(brief, run.plan.locale) } });
    }
  }
}

const wallClock = (date: Date) => date.toISOString().slice(0, 16);
const dateOnly = (date: Date) => date.toISOString().slice(0, 10);

const cost = { expense: { select: { amount: true, currency: true } } } as const;
type Bookable = {
  id: string;
  status: string;
  expenseId: string | null;
  expense: { amount: Prisma.Decimal; currency: string } | null;
  priceEstimate: Prisma.Decimal | null;
  priceCurrency: string | null;
};
/** Only an idea without a cost may be replaced or removed, so only that gets an id. applyAssistantChanges checks again. */
const ideaId = (item: Bookable) => (item.status === "IDEA" && !item.expenseId ? item.id : null);
const priceOf = (item: Bookable) =>
  item.expense
    ? { amount: Number(item.expense.amount), currency: item.expense.currency }
    : item.priceEstimate && item.priceCurrency
      ? { amount: Number(item.priceEstimate), currency: item.priceCurrency }
      : null;

/**
 * The trip as the assistant reads it. Counts of travelers only: no names or emails go to the model, and nothing
 * only one traveler can see (their bags, documents, policy details), since the whole trip sees the answers.
 */
export async function tripSnapshot(tripId: string): Promise<TripSnapshot | null> {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: {
      destinations: {
        orderBy: [{ startDate: "asc" }, { sortOrder: "asc" }],
        include: { activities: true, weatherDays: { orderBy: { date: "asc" }, take: 16 } },
      },
      flights: { orderBy: { departAt: "asc" }, include: { ...cost, travelers: { select: { userId: true } } } },
      stays: { orderBy: { checkIn: "asc" }, include: { ...cost, travelers: { select: { userId: true } } } },
      transports: { orderBy: { departAt: "asc" }, include: { ...cost, travelers: { select: { userId: true } } } },
      scheduleItems: { orderBy: { startAt: "asc" }, take: 100 },
      tasks: { orderBy: { sortOrder: "asc" }, take: 60 },
      sharedPackingItems: { orderBy: { sortOrder: "asc" }, take: 150 },
      budgetTables: { orderBy: { sortOrder: "asc" }, include: { rows: { orderBy: { sortOrder: "asc" }, take: 60 } } },
      policies: { select: { type: true, startDate: true, endDate: true, userId: true } },
      members: { where: { status: "ACCEPTED" }, select: { userId: true } },
    },
  });
  if (!trip) return null;
  const spent = await prisma.expense.groupBy({
    by: ["category"],
    where: { tripId, category: { not: "SETTLEMENT" }, OR: [{ phase: "ACTUAL" }, { paid: true }] },
    _sum: { amountInBase: true },
  });
  const memberIds = trip.members.map((member) => member.userId);
  const cover = insuranceCover(memberIds, trip.policies, trip);
  const nights = nightsBetween(new Date(Math.max(trip.startDate.getTime(), Date.parse(dateOnly(new Date())))), trip.endDate);
  const beds = missingBeds(
    nights,
    memberIds,
    trip.stays.map((stay) => ({ ...stay, people: idsOf(stay.travelers) })),
    [...trip.flights, ...trip.transports.filter((ride) => ride.mode !== "CAR")].map((ride) => ({ ...ride, people: idsOf(ride.travelers) })),
  );
  return {
    name: trip.name,
    startDate: dateOnly(trip.startDate),
    endDate: dateOnly(trip.endDate),
    currency: trip.baseCurrency,
    travelers: memberIds.length,
    purpose: trip.purpose,
    destinations: trip.destinations.map((place) => ({ name: place.name, startDate: dateOnly(place.startDate), endDate: dateOnly(place.endDate) })),
    flights: trip.flights.map((flight) => ({
      id: ideaId(flight),
      flightNumber: flight.flightNumber,
      airline: flight.airline,
      fromAirport: flight.fromAirport,
      toAirport: flight.toAirport,
      departAt: wallClock(flight.departAt),
      arriveAt: wallClock(flight.arriveAt),
      booked: flight.status === "BOOKED",
      price: priceOf(flight),
    })),
    stays: trip.stays.map((stay) => ({
      id: ideaId(stay),
      name: stay.name,
      checkIn: stayMoment(stay.checkIn, stay.checkInTimed),
      checkOut: stayMoment(stay.checkOut, stay.checkOutTimed),
      booked: stay.status === "BOOKED",
      price: priceOf(stay),
    })),
    transports: trip.transports.map((ride) => ({
      id: ideaId(ride),
      mode: ride.mode,
      operator: ride.operator,
      fromName: ride.fromName,
      toName: ride.toName,
      departAt: wallClock(ride.departAt),
      arriveAt: wallClock(ride.arriveAt),
      booked: ride.status === "BOOKED",
      price: priceOf(ride),
    })),
    plans: trip.scheduleItems.map((item) => ({ id: item.id, kind: item.kind, title: item.title, startAt: wallClock(item.startAt) })),
    activities: trip.destinations.flatMap((place) =>
      place.activities.map((activity) => ({
        id: activity.expenseId ? null : activity.id,
        title: activity.title,
        destination: place.name,
        startAt: activity.startAt ? wallClock(activity.startAt) : null,
      })),
    ),
    tasks: trip.tasks.map(({ id, title, daysBefore, forEveryone }) => ({ id, title, daysBefore, forEveryone })),
    sharedPacking: trip.sharedPackingItems.map(({ id, name, category, quantity }) => ({ id, name, category, quantity })),
    budget: trip.budgetTables.flatMap((table) =>
      table.rows.map((row) => ({ id: row.expenseId ? null : row.id, kind: table.kind, label: row.label, amount: Number(row.amount), currency: table.currency })),
    ),
    spent: spent.map((row) => ({ category: row.category, amount: Number(row._sum.amountInBase ?? 0) })),
    insurance: trip.policies.map((policy) => ({ type: policy.type, startDate: dateOnly(policy.startDate), endDate: dateOnly(policy.endDate) })),
    travelersInsured: memberIds.length - cover.none.length - cover.partial.length,
    travelersWithoutBed: new Set(beds.some.flatMap((gap) => gap.people)).size,
    weather: trip.destinations.flatMap((place) =>
      place.weatherDays.map((weather) => ({
        place: place.name,
        date: dateOnly(weather.date),
        minC: Math.round(weather.tempMin),
        maxC: Math.round(weather.tempMax),
        rainMm: Math.round(weather.precipitation),
        condition: weather.condition,
      })),
    ),
  };
}
