"use server";

import { randomBytes } from "crypto";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { getLocale, getT } from "@/i18n/server";
import type { Locale } from "@/i18n/config";
import { runLimit } from "@/lib/allowances";
import { CURRENCIES } from "@/lib/constants";
import { parseDate, parseDateTime } from "@/lib/dates";
import { recordEvent } from "@/lib/events";
import { resetText, takeUse } from "@/lib/monthly-use";
import { placesIn } from "@/lib/premium";
import { cleanWants } from "@/lib/plan-wants";
import { convertToBase } from "@/lib/fx";
import { geocodeAddress } from "@/lib/places";
import {
  nightsBetween,
  optionToTrip,
  PLAN_TASKS,
  PlanOption,
  PURPOSES,
  TripBrief,
  type PriceEstimate,
  type Purpose,
} from "@/lib/planner";
import { plannerModel } from "@/lib/planner-agent";
import { finishPlanRun } from "@/lib/plan-runs";
import { trekNumbers } from "@/lib/trek-text";
import { prisma } from "@/lib/prisma";
import { planVoteNotices } from "@/lib/vote-notices";
import { requireUser } from "@/lib/trip-access";

/**
 * Why this person can't start a plan now, in their language, or null when they can. Then its places are taken
 * from their month, and finishPlanRun gives back the ones that get no plans.
 */
async function limitError(userId: string, brief: TripBrief) {
  const limit = await runLimit(userId);
  if (limit) {
    const t = await getT("planner");
    return { error: limit.reason === "person" ? t("errors.limit", { count: limit.count }) : t("errors.busyDay") };
  }
  const places = placesIn(brief);
  const taken = await takeUse(userId, "places", places);
  if (taken.ok) return null;
  const t = await getT("premium");
  return { error: taken.left > 0 ? t("errors.fewerPlaces", { count: taken.left, asked: places }) : t("errors.places", { date: resetText(t.locale) }) };
}

/** What's counted about a plan being started. */
const planDetails = (brief: TripBrief, again: boolean) => ({
  purpose: brief.purpose,
  places: brief.places.length,
  adults: brief.adults,
  children: brief.childAges.length,
  dates: brief.dates.kind,
  budget: brief.budget.kind,
  // Not step-free access, which can say something about a person's health.
  wants: (brief.wants ?? []).filter((id) => id !== "stepFree"),
  again,
});

/** The trek's answers, or undefined for any other trip. */
function readTrek(formData: FormData, purpose: Purpose) {
  if (purpose !== "trek") return undefined;
  const sleep = text(formData, "trekSleep");
  return {
    sleep,
    room: sleep === "camping" ? undefined : text(formData, "trekRoom") || "any",
    level: text(formData, "trekLevel"),
    hours: number(formData, "trekHours"),
  };
}

const text = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();
const number = (formData: FormData, name: string) => {
  const value = text(formData, name);
  return value === "" ? undefined : Number(value);
};

/** The brief form's fields, as the TripBrief the agent gets. */
function readBrief(formData: FormData) {
  const flexible = text(formData, "dateMode") === "flexible";
  const start = text(formData, "startDate");
  const end = text(formData, "endDate");
  const budgetMode = text(formData, "budgetMode");
  const budgetCurrency = text(formData, "currency").toUpperCase() || "USD";
  const chosen = text(formData, "purpose");
  const purpose = PURPOSES.find((one) => one === chosen) ?? "other";
  const trek = readTrek(formData, purpose);
  const eventName = text(formData, "eventName");
  const eventDate = text(formData, "eventDate");
  const maxStops = text(formData, "maxStops");
  return TripBrief.safeParse({
    origin: text(formData, "origin"),
    adults: number(formData, "adults") ?? 1,
    childAges: text(formData, "childAges")
      .split(/[,\s]+/)
      .filter(Boolean)
      .map(Number),
    dates: flexible
      ? { kind: "flexible", earliest: start, latest: end, minNights: number(formData, "minNights") ?? 3, maxNights: number(formData, "maxNights") ?? number(formData, "minNights") ?? 7 }
      : { kind: "exact", start, end },
    places: text(formData, "places")
      .split(/[,;\n]+/)
      .map((place) => place.trim())
      .filter(Boolean),
    placeHints: text(formData, "placeHints") || undefined,
    purpose,
    event: purpose === "event" && eventName && eventDate ? { name: eventName, date: eventDate } : undefined,
    trek,
    budget:
      budgetMode === "tiers"
        ? { kind: "tiers", currency: budgetCurrency }
        : { kind: budgetMode === "total" ? "total" : "perPerson", amount: number(formData, "budgetAmount") ?? 0, currency: budgetCurrency },
    stay: text(formData, "stay") || "any",
    car: text(formData, "car") || "maybe",
    maxStops: maxStops === "" ? undefined : Number(maxStops),
    wants: cleanWants(formData.getAll("wants").map(String), purpose, text(formData, "childAges") !== "", trek?.sleep === "camping"),
    note: text(formData, "note") || undefined,
  });
}

/** Starts a plan from the brief form, runs the agent after the response, and opens the plan's page. */
export async function startPlan(_: unknown, formData: FormData) {
  const t = await getT("planner");
  const user = await requireUser();
  const locale = await getLocale();
  const parsed = readBrief(formData);
  if (!parsed.success) {
    const field = String(parsed.error.issues[0]?.path[0] ?? "");
    return { error: t.dynamic(`errors.${field}`, undefined, t("errors.generic")) };
  }
  // One age for each child, so fares and rooms can be priced.
  const children = Number(text(formData, "children") || 0);
  if (!Number.isInteger(children) || children < 0 || children > 10) return { error: t("errors.childAges") };
  if (parsed.data.childAges.length !== children) return { error: t("errors.childAgesCount", { count: String(children) }) };
  const limited = await limitError(user.id, parsed.data);
  if (limited) return limited;

  const plan = await prisma.tripPlan.create({ data: { ownerId: user.id, brief: parsed.data, locale } });
  const run = await prisma.planRun.create({ data: { planId: plan.id, userId: user.id, kind: "plan", model: plannerModel() } });
  recordEvent("planStarted", { userId: user.id }, planDetails(parsed.data, false));
  after(() => finishPlanRun({ planId: plan.id, runId: run.id, userId: user.id, brief: parsed.data, locale }));
  redirect(`/trips/plan/${plan.id}`);
}

/** Lets the plan page start again with the same brief after a failed or unhelpful run. */
export async function retryPlan(planId: string) {
  const t = await getT("planner");
  const user = await requireUser();
  const plan = await prisma.tripPlan.findFirst({ where: { id: planId, ownerId: user.id } });
  if (!plan) return { error: t("errors.notFound") };
  if (plan.tripId) return { error: t("errors.used") };
  const brief = TripBrief.safeParse(plan.brief);
  if (!brief.success) return { error: t("errors.generic") };
  const limited = await limitError(user.id, brief.data);
  if (limited) return limited;
  // The votes were for the plans being replaced, so they go with them.
  const [, , , run] = await prisma.$transaction([
    prisma.tripPlan.update({ where: { id: planId }, data: { options: [] } }),
    prisma.planVote.deleteMany({ where: { planId } }),
    prisma.notification.deleteMany({ where: planVoteNotices(planId) }),
    prisma.planRun.create({ data: { planId, userId: user.id, kind: "refine", model: plannerModel() } }),
    prisma.planTranslation.deleteMany({ where: { planId } }),
  ]);
  recordEvent("planStarted", { userId: user.id }, planDetails(brief.data, true));
  after(() => finishPlanRun({ planId, runId: run.id, userId: user.id, brief: brief.data, locale: plan.locale as Locale }));
  return { ok: true as const };
}

const BUDGET_TITLES = { FLIGHT: "flights", LODGING: "stays", CAR: "car", CUSTOM: "extras" } as const;

/**
 * Creates a trip from one of a plan's options: the trip, its places, the flights, stays and transport as
 * ideas (not booked), the priced lines as a budget plan, and to-dos to book each part. One transaction,
 * and a plan makes one trip: a second tap opens the trip already made.
 */
export async function createTripFromPlan(planId: string, index: number) {
  const t = await getT("planner");
  const user = await requireUser();
  const plan = await prisma.tripPlan.findFirst({ where: { id: planId, ownerId: user.id } });
  if (!plan) return { error: t("errors.notFound") };
  if (plan.tripId) redirect(`/trips/${plan.tripId}`);
  const brief = TripBrief.safeParse(plan.brief);
  const option = PlanOption.safeParse((plan.options as unknown[])[index]);
  if (!brief.success || !option.success) return { error: t("errors.generic") };

  const draft = optionToTrip(option.data, brief.data);
  const tripCurrency = (CURRENCIES as readonly string[]).includes(brief.data.budget.currency) ? brief.data.budget.currency : "USD";
  const located = await Promise.all(draft.destinations.map((place) => geocodeAddress(place.name)));
  const countries = [...new Set(located.map((point) => point?.country).filter((code): code is string => Boolean(code)))];
  // A budget row keeps what was estimated and is shown in its table's currency.
  const budgetRows = await Promise.all(
    draft.budget.map(async (row) => {
      if (row.currency === tripCurrency) return { ...row, converted: row.amount };
      const rate = await convertToBase(row.amount, row.currency, tripCurrency);
      return { ...row, converted: "amountInBase" in rate ? rate.amountInBase : null };
    }),
  );
  const tLabels = t;
  const now = new Date();
  const estimate = (price: PriceEstimate | null) =>
    price ? { priceEstimate: price.amount, priceCurrency: price.currency, priceCheckedAt: now } : {};

  const tripId = await prisma.$transaction(async (tx) => {
    const trip = await tx.trip.create({
      data: {
        name: draft.name,
        startDate: parseDate(draft.startDate)!,
        endDate: parseDate(draft.endDate)!,
        baseCurrency: tripCurrency,
        countries,
        purpose: draft.purpose,
        ownerId: user.id,
        joinToken: randomBytes(24).toString("hex"),
        members: { create: { userId: user.id, role: "ADMIN", status: "ACCEPTED" } },
      },
    });
    for (const [order, place] of draft.destinations.entries()) {
      const point = located[order];
      if (!point) continue;
      await tx.destination.create({
        data: {
          tripId: trip.id,
          name: place.name,
          lat: point.lat,
          lng: point.lng,
          startDate: parseDate(place.startDate)!,
          endDate: parseDate(place.endDate)!,
          sortOrder: order,
        },
      });
    }
    for (const flight of draft.flights) {
      await tx.flight.create({
        data: {
          tripId: trip.id,
          airline: flight.airline,
          flightNumber: flight.flightNumber,
          fromAirport: flight.fromAirport,
          toAirport: flight.toAirport,
          departAt: parseDateTime(flight.departAt)!,
          arriveAt: parseDateTime(flight.arriveAt)!,
          notes: flight.notes,
          status: "IDEA",
          bookingUrl: flight.bookingUrl,
          ...estimate(flight.price),
          travelers: { create: { userId: user.id } },
        },
      });
    }
    for (const stay of draft.stays) {
      await tx.stay.create({
        data: {
          tripId: trip.id,
          name: stay.name,
          address: stay.address,
          checkIn: parseDateTime(stay.checkIn)!,
          checkOut: parseDateTime(stay.checkOut)!,
          notes: stay.notes,
          links: stay.links.slice(0, 10),
          status: "IDEA",
          bookingUrl: stay.bookingUrl,
          ...estimate(stay.price),
        },
      });
    }
    for (const transport of draft.transports) {
      await tx.transport.create({
        data: {
          tripId: trip.id,
          mode: transport.mode,
          operator: transport.operator,
          fromName: transport.fromName,
          toName: transport.toName,
          departAt: parseDateTime(transport.departAt)!,
          arriveAt: parseDateTime(transport.arriveAt)!,
          notes: transport.notes,
          status: "IDEA",
          bookingUrl: transport.bookingUrl,
          ...estimate(transport.price),
          travelers: { create: { userId: user.id } },
        },
      });
    }
    if (draft.stages.length > 0) {
      await tx.scheduleItem.createMany({
        data: draft.stages.map((stage) => ({
          tripId: trip.id,
          title: t("trek.walk", { place: stage.to }),
          kind: "OTHER",
          startAt: parseDate(stage.date)!,
          allDay: true,
          notes: [`${stage.from} – ${stage.to}`, trekNumbers(stage, t), stage.note].filter(Boolean).join("\n"),
        })),
      });
    }
    // The priced lines as a budget plan, one table per kind, in the trip's currency.
    let order = 0;
    for (const kind of ["FLIGHT", "LODGING", "CAR", "CUSTOM"] as const) {
      const rows = budgetRows.filter((row) => row.kind === kind && row.converted != null);
      if (rows.length === 0) continue;
      await tx.budgetTable.create({
        data: {
          tripId: trip.id,
          title: tLabels(`budget.${BUDGET_TITLES[kind]}`),
          kind,
          currency: tripCurrency,
          sortOrder: order++,
          rows: {
            create: rows.map((row, sortOrder) => ({
              label: row.label.slice(0, 120),
              amount: row.converted!,
              ...(row.currency !== tripCurrency ? { originalAmount: row.amount, originalCurrency: row.currency } : {}),
              note: row.note,
              startDate: row.startDate ? parseDate(row.startDate) : null,
              endDate: row.endDate ? parseDate(row.endDate) : null,
              sortOrder,
            })),
          },
        },
      });
    }
    // To-dos to book each part, for the creator; insurance is for everyone.
    const tasks: { title: string; note?: string; daysBefore: number; forEveryone: boolean }[] = [];
    const flightNote = draft.flights.length > 0 ? undefined : option.data.lines.find((line) => line.category === "flight")?.url;
    if (option.data.lines.some((line) => line.category === "flight")) tasks.push({ title: t("tasks.flights"), note: flightNote, daysBefore: PLAN_TASKS.flights, forEveryone: false });
    // Wild camps have nothing to book.
    if (draft.stays.some((stay) => stay.bookingUrl)) tasks.push({ title: t("tasks.stays"), daysBefore: draft.stages.length > 0 ? PLAN_TASKS.huts : PLAN_TASKS.stays, forEveryone: false });
    if (draft.stages.length > 0) tasks.push({ title: t("tasks.trekCheck"), note: t("trek.check"), daysBefore: PLAN_TASKS.trekCheck, forEveryone: false });
    if (draft.transports.some((transport) => transport.mode === "CAR")) tasks.push({ title: t("tasks.car"), daysBefore: PLAN_TASKS.car, forEveryone: false });
    for (const extra of draft.extras.filter((item) => !option.data.lines.some((line) => line.category === "flight" && line.url === item.url))) {
      tasks.push({ title: t("tasks.extra", { item: extra.title.slice(0, 80) }), note: `${extra.note}\n${extra.url}`.slice(0, 500), daysBefore: PLAN_TASKS.extras, forEveryone: false });
    }
    tasks.push({ title: t("tasks.insurance"), daysBefore: PLAN_TASKS.insurance, forEveryone: true });
    // A trip close by shouldn't start with overdue to-dos: anything due before today is due today.
    const daysAway = Math.max(0, nightsBetween(new Date().toISOString().slice(0, 10), draft.startDate));
    await tx.tripTask.createMany({
      data: tasks.map((task, sortOrder) => ({
        tripId: trip.id,
        title: task.title,
        note: task.note ?? null,
        daysBefore: Math.min(task.daysBefore, daysAway),
        forEveryone: task.forEveryone,
        assigneeId: task.forEveryone ? null : user.id,
        createdById: user.id,
        sortOrder,
      })),
    });
    await tx.tripPlan.update({ where: { id: planId }, data: { tripId: trip.id, chosen: index, status: "USED", votersMayJoin: null } });
    return trip.id;
  });
  recordEvent("tripCreated", { userId: user.id, tripId }, { how: "plan", purpose: brief.data.purpose, tier: option.data.tier });
  redirect(`/trips/${tripId}`);
}
