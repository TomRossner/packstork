"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { getLocale, getT } from "@/i18n/server";
import { Prisma } from "@/generated/prisma/client";
import { cleanActivityTags } from "@/lib/activity-tags";
import { runLimit } from "@/lib/allowances";
import { SavedOperation, type Target } from "@/lib/assistant";
import { parseDate, parseDateTime } from "@/lib/dates";
import { reportError } from "@/lib/errors";
import { recordEvent } from "@/lib/events";
import { convertToBase } from "@/lib/fx";
import { resetText, takeUse } from "@/lib/monthly-use";
import { notifyTrip } from "@/lib/notify";
import { finishAssistantRun } from "@/lib/plan-runs";
import { geocodeAddress } from "@/lib/places";
import { plannerModel } from "@/lib/planner-agent";
import { prisma } from "@/lib/prisma";
import { storbertSection } from "@/lib/storbert-sections";
import { requireTrip } from "@/lib/trip-access";
import { addTripCountries } from "@/lib/trip-countries";

/**
 * Asks the assistant about a trip: keeps the request, runs the agent after the response. "section" is the trip
 * section it was asked from, if any.
 */
export async function askAssistant(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("assistant");
  const { user } = await requireTrip(tripId);
  const locale = await getLocale();
  const request = String(formData.get("request") ?? "").trim().slice(0, 600);
  const section = storbertSection(formData.get("section"));
  if (request.length < 3) return { error: t("errors.empty") };
  const asked = String(formData.get("follows") ?? "");
  const followed = asked ? await prisma.assistantRequest.findFirst({ where: { id: asked, tripId, summary: { not: null } }, select: { id: true } }) : null;
  const followsId = followed?.id ?? null;
  // Shared with the planner's runs.
  const limit = await runLimit(user.id);
  if (limit) return { error: limit.reason === "person" ? t("errors.limit", { count: limit.count }) : t("errors.busyDay") };
  if (await prisma.assistantRequest.findFirst({ where: { tripId, status: "RUNNING", createdAt: { gte: new Date(Date.now() - 10 * 60_000) } } })) {
    return { error: t("errors.busy") };
  }
  const taken = await takeUse(user.id, "questions");
  if (!taken.ok) {
    const tPremium = await getT("premium");
    return { error: tPremium("errors.questions", { date: resetText(tPremium.locale) }) };
  }
  const run = await prisma.planRun.create({ data: { userId: user.id, kind: "assistant", model: plannerModel() } });
  const saved = await prisma.assistantRequest.create({ data: { tripId, userId: user.id, runId: run.id, request, section, locale, followsId } });
  recordEvent("assistantAsked", { userId: user.id, tripId }, { section: section ?? "all" });
  after(() => finishAssistantRun({ requestId: saved.id, runId: run.id, userId: user.id, tripId, request, section, locale, followsId }));
  revalidatePath(`/trips/${tripId}`, "layout");
  return { ok: true as const, id: saved.id };
}

const BUDGET_TITLES = { FLIGHT: "flights", LODGING: "stays", CAR: "car", CUSTOM: "extras" } as const;

/** Something to take out that has been booked or given a cost since it was suggested. Nothing is changed then. */
class ChangedSince extends Error {}

/**
 * Takes an item out of the trip for a suggestion. The same rule as in tripSnapshot, checked again on the row
 * itself: never something booked, and never something with a cost in Money. Already gone is fine.
 */
async function removeTarget(tx: Prisma.TransactionClient, tripId: string, { kind, id, name }: Target) {
  const own = { id, tripId };
  const idea = { ...own, status: "IDEA" as const, expenseId: null };
  const [removed, left] = await (async () => {
    switch (kind) {
      case "stay":
        return [await tx.stay.deleteMany({ where: idea }), await tx.stay.count({ where: own })] as const;
      case "flight":
        return [await tx.flight.deleteMany({ where: idea }), await tx.flight.count({ where: own })] as const;
      case "transport":
        return [await tx.transport.deleteMany({ where: idea }), await tx.transport.count({ where: own })] as const;
      case "plan":
        return [await tx.scheduleItem.deleteMany({ where: own }), 0] as const;
      case "activity":
        return [
          await tx.activity.deleteMany({ where: { id, destination: { tripId }, expenseId: null } }),
          await tx.activity.count({ where: { id, destination: { tripId } } }),
        ] as const;
      case "task":
        return [await tx.tripTask.deleteMany({ where: own }), 0] as const;
      case "budgetRow":
        return [
          await tx.budgetRow.deleteMany({ where: { id, table: { tripId }, expenseId: null } }),
          await tx.budgetRow.count({ where: { id, table: { tripId } } }),
        ] as const;
      case "packingItem":
        return [await tx.sharedPackingItem.deleteMany({ where: own }), 0] as const;
    }
  })();
  if (removed.count === 0 && left > 0) throw new ChangedSince(name);
}

/** Who was on the flight or ride being replaced, so the new one has the same people. Otherwise whoever adds it. */
async function ridersOf(tx: Prisma.TransactionClient, tripId: string, target: Target | undefined, userId: string) {
  const where = { id: target?.id, tripId };
  const item =
    target?.kind === "flight"
      ? await tx.flight.findFirst({ where, select: { travelers: { select: { userId: true } } } })
      : target?.kind === "transport"
        ? await tx.transport.findFirst({ where, select: { travelers: { select: { userId: true } } } })
        : null;
  const riders = item?.travelers.map((traveler) => ({ userId: traveler.userId })) ?? [];
  return riders.length > 0 ? riders : [{ userId }];
}

/** Who the stay, activity or plan being replaced was for, so the new one is for them too. Empty for everyone. */
async function whoOf(tx: Prisma.TransactionClient, tripId: string, target: Target | undefined) {
  const travelers = { select: { travelers: { select: { userId: true } } } };
  const item =
    target?.kind === "stay"
      ? await tx.stay.findFirst({ where: { id: target.id, tripId }, ...travelers })
      : target?.kind === "activity"
        ? await tx.activity.findFirst({ where: { id: target.id, destination: { tripId } }, ...travelers })
        : target?.kind === "plan"
          ? await tx.scheduleItem.findFirst({ where: { id: target.id, tripId }, ...travelers })
          : null;
  return item?.travelers.map(({ userId }) => ({ userId })) ?? [];
}

/** A place on the map for something suggested, or null when it can't be found. */
// Only the position: the lookup also names the country, which places and stays have no column for.
const locate = async (text: string) => {
  const found = await geocodeAddress(text).catch(() => null);
  return found && { lat: found.lat, lng: found.lng };
};

/**
 * Applies the chosen changes of a proposal, all in one transaction. Everything added is an idea, as the
 * planner adds it, and what it replaces goes at the same time. A change can be applied once; the rest stay to
 * apply later.
 */
export async function applyAssistantChanges(requestId: string, indexes: number[]) {
  const t = await getT("assistant");
  const saved = await prisma.assistantRequest.findUnique({ where: { id: requestId } });
  if (!saved) return { error: t("errors.notFound") };
  const { user, trip } = await requireTrip(saved.tripId);
  if (saved.status !== "READY" && saved.status !== "APPLIED") return { error: t("errors.notReady") };
  const operations = SavedOperation.array().safeParse(saved.operations);
  if (!operations.success) return { error: t("errors.generic") };
  const chosen = [...new Set(indexes)].filter((index) => Number.isInteger(index) && operations.data[index] && !saved.applied.includes(index));
  if (chosen.length === 0) return { error: t("errors.nothingChosen") };

  // Exchange rates and places on the map come from outside, so they're looked up before the transaction.
  const budgetAmounts = new Map<number, { amount: number; currency: string } | null>();
  const points = new Map<number, { lat: number; lng: number } | null>();
  await Promise.all(
    chosen.map(async (index) => {
      const op = operations.data[index];
      if (op.op === "addBudgetRow") {
        // A replaced row keeps its table, which may be in another currency than the trip.
        const row = op.target ? await prisma.budgetRow.findFirst({ where: { id: op.target.id, table: { tripId: trip.id } }, select: { table: { select: { currency: true } } } }) : null;
        const currency = row?.table.currency ?? trip.baseCurrency;
        const rate = await convertToBase(op.amount, op.currency, currency).catch(() => null);
        budgetAmounts.set(index, rate && "amountInBase" in rate ? { amount: rate.amountInBase, currency } : null);
      }
      if (op.op === "addStay") points.set(index, await locate([op.name, op.place].filter(Boolean).join(", ")));
      if (op.op === "addDestination") points.set(index, await locate(`${op.name}, ${op.country}`));
    }),
  );
  for (const index of chosen) {
    const op = operations.data[index];
    if (op.op === "addDestination" && !points.get(index)) return { error: t("errors.place", { item: op.name }) };
  }
  const tBudget = await getT("planner");
  const titles: string[] = [];
  const removed: string[] = [];
  const estimate = (price: { amount: number; currency: string } | null) =>
    price ? { priceEstimate: new Prisma.Decimal(price.amount), priceCurrency: price.currency, priceCheckedAt: new Date() } : {};
  const destinations = await prisma.destination.findMany({ where: { tripId: trip.id }, select: { id: true, name: true } });

  try {
    await prisma.$transaction(async (tx) => {
      const applied = [...saved.applied, ...chosen].sort((a, b) => a - b);
      // Only from the state it was read in: two people applying at once can't both add the same change.
      const { count } = await tx.assistantRequest.updateMany({
        where: { id: saved.id, status: saved.status, applied: { equals: saved.applied } },
        data: { applied, status: "APPLIED" },
      });
      if (count === 0) throw new Error("Applied by someone else at the same time");
      for (const index of chosen) {
        const op = operations.data[index];
        const riders = op.op === "addFlight" || op.op === "addTransport" ? await ridersOf(tx, trip.id, op.target, user.id) : [];
        const who = op.op === "addStay" || op.op === "addActivity" ? await whoOf(tx, trip.id, op.target) : [];
        const oldTask = op.op === "addTask" && op.target ? await tx.tripTask.findFirst({ where: { id: op.target.id, tripId: trip.id }, select: { assigneeId: true } }) : null;
        if (op.target) {
          // A budget row is changed in place below, so it keeps its table, payer and place in the list.
          if (op.op !== "addBudgetRow") await removeTarget(tx, trip.id, op.target);
          removed.push(op.target.name);
        }
        switch (op.op) {
          case "removeItem":
            break;
          case "addDestination": {
            const last = await tx.destination.aggregate({ where: { tripId: trip.id }, _max: { sortOrder: true } });
            await tx.destination.create({
              data: {
                tripId: trip.id,
                name: op.name,
                address: `${op.name}, ${op.country}`,
                ...points.get(index)!,
                startDate: parseDate(op.startDate)!,
                endDate: parseDate(op.endDate)!,
                notes: op.why,
                sortOrder: (last._max.sortOrder ?? 0) + 1,
              },
            });
            titles.push(op.name);
            break;
          }
          case "addPackingItem": {
            const last = await tx.sharedPackingItem.aggregate({ where: { tripId: trip.id }, _max: { sortOrder: true } });
            await tx.sharedPackingItem.create({
              data: { tripId: trip.id, name: op.name, category: op.category, quantity: op.quantity, sortOrder: (last._max.sortOrder ?? -1) + 1 },
            });
            titles.push(op.name);
            break;
          }
          case "addStay": {
            await tx.stay.create({
              data: {
                tripId: trip.id,
                name: op.name,
                address: op.place ?? null,
                destinationId: destinations.find((destination) => destination.name.toLowerCase() === op.place?.toLowerCase())?.id ?? null,
                ...points.get(index),
                checkIn: parseDateTime(op.checkIn)!,
                checkOut: parseDateTime(op.checkOut)!,
                notes: op.why,
                links: [op.url],
                status: "IDEA",
                bookingUrl: op.url,
                ...estimate(op.price),
                travelers: { create: who },
              },
            });
            titles.push(op.name);
            break;
          }
          case "addFlight": {
            await tx.flight.create({
              data: {
                tripId: trip.id,
                airline: op.airline,
                flightNumber: op.flightNumber.replace(/\s+/g, "").toUpperCase(),
                fromAirport: op.fromAirport,
                toAirport: op.toAirport,
                departAt: parseDateTime(op.departAt)!,
                arriveAt: parseDateTime(op.arriveAt)!,
                notes: op.why,
                status: "IDEA",
                bookingUrl: op.url,
                ...estimate(op.price),
                travelers: { create: riders },
              },
            });
            titles.push(`${op.flightNumber} ${op.fromAirport} → ${op.toAirport}`);
            break;
          }
          case "addTransport": {
            await tx.transport.create({
              data: {
                tripId: trip.id,
                mode: op.mode,
                operator: op.operator ?? null,
                fromName: op.fromName,
                toName: op.toName ?? null,
                departAt: parseDateTime(op.departAt)!,
                arriveAt: parseDateTime(op.arriveAt)!,
                notes: op.why,
                status: "IDEA",
                bookingUrl: op.url ?? null,
                ...estimate(op.price),
                travelers: { create: riders },
              },
            });
            titles.push(op.toName ? `${op.fromName} → ${op.toName}` : op.fromName);
            break;
          }
          case "addActivity": {
            const place = destinations.find((destination) => destination.name.toLowerCase() === op.destination.toLowerCase());
            if (!place) throw new Error("destination");
            const startAt = op.date ? parseDateTime(`${op.date}T${op.time ?? "00:00"}`) : null;
            await tx.activity.create({
              data: {
                destinationId: place.id,
                title: op.title,
                tags: cleanActivityTags(op.tags ?? [], 2),
                startAt,
                allDay: Boolean(op.date && !op.time),
                notes: [op.why, op.url].filter(Boolean).join("\n"),
                travelers: { create: who },
              },
            });
            titles.push(op.title);
            break;
          }
          case "addTask": {
            const last = await tx.tripTask.aggregate({ where: { tripId: trip.id }, _max: { sortOrder: true } });
            await tx.tripTask.create({
              data: {
                tripId: trip.id,
                title: op.title,
                note: op.note ?? null,
                daysBefore: op.daysBefore,
                forEveryone: op.forEveryone,
                // A replaced to-do stays with whoever had it.
                assigneeId: op.forEveryone ? null : (oldTask?.assigneeId ?? user.id),
                createdById: user.id,
                sortOrder: (last._max.sortOrder ?? -1) + 1,
              },
            });
            titles.push(op.title);
            break;
          }
          case "addBudgetRow": {
            const amount = budgetAmounts.get(index);
            if (amount == null) throw new Error("currency");
            const values = {
              label: op.label,
              amount: new Prisma.Decimal(amount.amount.toFixed(2)),
              originalAmount: op.currency !== amount.currency ? new Prisma.Decimal(op.amount) : null,
              originalCurrency: op.currency !== amount.currency ? op.currency : null,
              note: op.note ?? null,
            };
            titles.push(op.label);
            if (op.target) {
              const row = await tx.budgetRow.findFirst({ where: { id: op.target.id, table: { tripId: trip.id } }, select: { id: true, expenseId: true, splitType: true } });
              if (row?.expenseId) throw new ChangedSince(op.target.name);
              if (row) {
                // Exact shares add up to the old amount, so the row goes back to its table's split.
                const exact = row.splitType === "EXACT";
                await tx.budgetRow.update({ where: { id: row.id }, data: { ...values, ...(exact ? { splitType: null, shares: { deleteMany: {} } } : {}) } });
                break;
              }
            }
            const table =
              (await tx.budgetTable.findFirst({ where: { tripId: trip.id, kind: op.kind, currency: amount.currency }, orderBy: { sortOrder: "asc" } })) ??
              (await tx.budgetTable.create({
                data: {
                  tripId: trip.id,
                  title: tBudget(`budget.${BUDGET_TITLES[op.kind]}`),
                  kind: op.kind,
                  currency: amount.currency,
                  sortOrder: ((await tx.budgetTable.aggregate({ where: { tripId: trip.id }, _max: { sortOrder: true } }))._max.sortOrder ?? -1) + 1,
                },
              }));
            const lastRow = await tx.budgetRow.aggregate({ where: { tableId: table.id }, _max: { sortOrder: true } });
            await tx.budgetRow.create({ data: { tableId: table.id, ...values, sortOrder: (lastRow._max.sortOrder ?? -1) + 1 } });
            break;
          }
        }
      }
    });
  } catch (error) {
    if (error instanceof ChangedSince) return { error: t("errors.changed", { item: error.message }) };
    reportError("assistant", error, "Could not add changes");
    return { error: t("errors.applyFailed") };
  }

  recordEvent("assistantApplied", { userId: user.id, tripId: trip.id }, {
    changes: chosen.map((index) => {
      const { op, target } = operations.data[index];
      return target ? `${op === "removeItem" ? "remove" : "replace"}:${target.kind}` : op;
    }),
  });
  // A new place brings its country to the trip's flags, as when it's added by hand.
  const places = chosen.flatMap((index) => (operations.data[index].op === "addDestination" ? [points.get(index)!] : []));
  if (places.length > 0) await addTripCountries(trip.id, trip.countries, places).catch((error) => reportError("assistant", error, "Could not add countries"));
  revalidatePath(`/trips/${trip.id}`, "layout");
  await notifyTrip(trip.id, user.id, {
    kind: "ASSISTANT",
    message: removed.length === 0 ? "assistantApplied" : titles.length === 0 ? "assistantRemoved" : "assistantSwapped",
    values: { name: user.name ?? "", item: titles.join(", ").slice(0, 160), removed: removed.join(", ").slice(0, 160) },
    href: `/trips/${trip.id}/assistant`,
  });
  return { ok: true as const, applied: chosen.length };
}

/** Puts a proposal aside: nothing in the trip changes, and it stays in the list as discarded. */
export async function discardAssistantRequest(requestId: string) {
  const t = await getT("assistant");
  const saved = await prisma.assistantRequest.findUnique({ where: { id: requestId } });
  if (!saved) return { error: t("errors.notFound") };
  await requireTrip(saved.tripId);
  if (saved.status === "RUNNING") return { error: t("errors.notReady") };
  await prisma.assistantRequest.update({ where: { id: saved.id }, data: { status: "DISCARDED" } });
  revalidatePath(`/trips/${saved.tripId}`, "layout");
  return { ok: true as const };
}
