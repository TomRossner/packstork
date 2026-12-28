"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { getLocale, getT } from "@/i18n/server";
import { Prisma } from "@/generated/prisma/client";
import { runLimit } from "@/lib/allowances";
import { AssistantOperation } from "@/lib/assistant";
import { parseDateTime } from "@/lib/dates";
import { reportError } from "@/lib/errors";
import { recordEvent } from "@/lib/events";
import { convertToBase } from "@/lib/fx";
import { notifyTrip } from "@/lib/notify";
import { finishAssistantRun } from "@/lib/plan-runs";
import { plannerModel } from "@/lib/planner-agent";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";

/** Asks the assistant about a trip: keeps the request, runs the agent after the response. */
export async function askAssistant(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("assistant");
  const { user } = await requireTrip(tripId);
  const locale = await getLocale();
  const request = String(formData.get("request") ?? "").trim().slice(0, 600);
  if (request.length < 3) return { error: t("errors.empty") };
  // Shared with the planner's runs.
  const limit = await runLimit(user.id);
  if (limit) return { error: limit.reason === "person" ? t("errors.limit", { count: limit.count }) : t("errors.busyDay") };
  if (await prisma.assistantRequest.findFirst({ where: { tripId, status: "RUNNING", createdAt: { gte: new Date(Date.now() - 10 * 60_000) } } })) {
    return { error: t("errors.busy") };
  }
  const run = await prisma.planRun.create({ data: { userId: user.id, kind: "assistant", model: plannerModel() } });
  const saved = await prisma.assistantRequest.create({ data: { tripId, userId: user.id, runId: run.id, request, locale } });
  recordEvent("assistantAsked", { userId: user.id, tripId }, {});
  after(() => finishAssistantRun({ requestId: saved.id, runId: run.id, userId: user.id, tripId, request, locale }));
  revalidatePath(`/trips/${tripId}/assistant`);
  return { ok: true as const, id: saved.id };
}

const BUDGET_TITLES = { FLIGHT: "flights", LODGING: "stays", CAR: "car", CUSTOM: "extras" } as const;

/**
 * Applies the chosen changes of a proposal, all in one transaction. Everything added is an idea, as the
 * planner adds it. A change can be applied once; the rest stay to apply later.
 */
export async function applyAssistantChanges(requestId: string, indexes: number[]) {
  const t = await getT("assistant");
  const saved = await prisma.assistantRequest.findUnique({ where: { id: requestId } });
  if (!saved) return { error: t("errors.notFound") };
  const { user, trip } = await requireTrip(saved.tripId);
  if (saved.status !== "READY" && saved.status !== "APPLIED") return { error: t("errors.notReady") };
  const operations = AssistantOperation.array().safeParse(saved.operations);
  if (!operations.success) return { error: t("errors.generic") };
  const chosen = [...new Set(indexes)].filter((index) => Number.isInteger(index) && operations.data[index] && !saved.applied.includes(index));
  if (chosen.length === 0) return { error: t("errors.nothingChosen") };

  // Prices into the trip's currency first: rates come from outside, so not inside the transaction.
  const budgetAmounts = new Map<number, number | null>();
  for (const index of chosen) {
    const op = operations.data[index];
    if (op.op !== "addBudgetRow") continue;
    const rate = await convertToBase(op.amount, op.currency, trip.baseCurrency).catch(() => null);
    budgetAmounts.set(index, rate && "amountInBase" in rate ? rate.amountInBase : null);
  }
  const tBudget = await getT("planner");
  const titles: string[] = [];
  const estimate = (price: { amount: number; currency: string } | null) =>
    price ? { priceEstimate: new Prisma.Decimal(price.amount), priceCurrency: price.currency, priceCheckedAt: new Date() } : {};
  const destinations = await prisma.destination.findMany({ where: { tripId: trip.id }, select: { id: true, name: true } });

  try {
    await prisma.$transaction(async (tx) => {
      for (const index of chosen) {
        const op = operations.data[index];
        switch (op.op) {
          case "addStay": {
            await tx.stay.create({
              data: {
                tripId: trip.id,
                name: op.name,
                address: op.place ?? null,
                checkIn: parseDateTime(op.checkIn)!,
                checkOut: parseDateTime(op.checkOut)!,
                notes: op.why,
                links: [op.url],
                status: "IDEA",
                bookingUrl: op.url,
                ...estimate(op.price),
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
                travelers: { create: { userId: user.id } },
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
                travelers: { create: { userId: user.id } },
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
                tags: [],
                startAt,
                allDay: Boolean(op.date && !op.time),
                notes: [op.why, op.url].filter(Boolean).join("\n"),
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
                assigneeId: op.forEveryone ? null : user.id,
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
            const table =
              (await tx.budgetTable.findFirst({ where: { tripId: trip.id, kind: op.kind, currency: trip.baseCurrency }, orderBy: { sortOrder: "asc" } })) ??
              (await tx.budgetTable.create({
                data: {
                  tripId: trip.id,
                  title: tBudget(`budget.${BUDGET_TITLES[op.kind]}`),
                  kind: op.kind,
                  currency: trip.baseCurrency,
                  sortOrder: ((await tx.budgetTable.aggregate({ where: { tripId: trip.id }, _max: { sortOrder: true } }))._max.sortOrder ?? -1) + 1,
                },
              }));
            const lastRow = await tx.budgetRow.aggregate({ where: { tableId: table.id }, _max: { sortOrder: true } });
            await tx.budgetRow.create({
              data: {
                tableId: table.id,
                label: op.label,
                amount: new Prisma.Decimal(amount.toFixed(2)),
                ...(op.currency !== trip.baseCurrency ? { originalAmount: new Prisma.Decimal(op.amount), originalCurrency: op.currency } : {}),
                note: op.note ?? null,
                sortOrder: (lastRow._max.sortOrder ?? -1) + 1,
              },
            });
            titles.push(op.label);
            break;
          }
        }
      }
      const applied = [...saved.applied, ...chosen].sort((a, b) => a - b);
      await tx.assistantRequest.update({ where: { id: saved.id }, data: { applied, status: "APPLIED" } });
    });
  } catch (error) {
    reportError("assistant", error, "Could not add changes");
    return { error: t("errors.applyFailed") };
  }

  recordEvent("assistantApplied", { userId: user.id, tripId: trip.id }, { changes: chosen.map((index) => operations.data[index].op) });
  revalidatePath(`/trips/${trip.id}`, "layout");
  await notifyTrip(trip.id, user.id, {
    kind: "ASSISTANT",
    message: "assistantApplied",
    values: { name: user.name ?? "", item: titles.join(", ").slice(0, 160) },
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
  revalidatePath(`/trips/${saved.tripId}/assistant`);
  return { ok: true as const };
}
