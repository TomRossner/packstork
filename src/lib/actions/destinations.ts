"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { getT } from "@/i18n/server";
import type { Translator } from "@/i18n/translate";
import { ACTIVITY_TAGS } from "@/lib/constants";
import { asDateOnly, parseDate } from "@/lib/dates";
import { reportError } from "@/lib/errors";
import { createSimplePlannedExpense, deleteExpenseById } from "@/lib/expenses";
import { notifyTrip } from "@/lib/notify";
import { readActivityPlace } from "@/lib/plan-places";
import { searchPlaces } from "@/lib/places";
import { prisma } from "@/lib/prisma";
import { planSeries, readScheduleWhen, repeatTimes } from "@/lib/schedule-when";
import { acceptedMembers, currentUser, requireTrip } from "@/lib/trip-access";
import { addTripCountries } from "@/lib/trip-countries";
import { deleteStaleWeather } from "@/lib/weather-cleanup";
import { refreshTripForecasts } from "@/lib/weather-refresh";
import { idsOf, readWho } from "@/lib/who-goes";

/** Once the form is answered, gets the forecast of a stop that is new or moved. */
const loadForecastLater = (tripId: string) =>
  after(() => refreshTripForecasts(tripId).catch((error) => reportError("weather", error)));

export async function searchPlacesAction(query: string) {
  const t = await getT("map");
  const user = await currentUser();
  if (!user) return { error: t("errors.signIn"), results: [] };
  if (!query.trim()) return { results: [] };
  return searchPlaces(query.trim());
}

function readDestination(trip: { startDate: Date; endDate: Date }, formData: FormData, t: Translator<"map">) {
  const name = String(formData.get("name") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim() || null;
  const placeId = String(formData.get("placeId") ?? "").trim() || null;
  const lat = Number(formData.get("lat"));
  const lng = Number(formData.get("lng"));
  const startDate = parseDate(String(formData.get("startDate") ?? ""));
  const endDate = parseDate(String(formData.get("endDate") ?? ""));
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!name) return { error: t("errors.nameDestination") };
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return { error: t("errors.choosePlace") };
  }
  if (!startDate || !endDate) return { error: t("errors.chooseDates") };
  if (endDate < startDate) return { error: t("errors.lastAfterFirst") };
  if (startDate < trip.startDate || endDate > trip.endDate) {
    return { error: t("errors.insideTrip") };
  }

  return { data: { name, address, placeId, lat, lng, startDate, endDate, notes } };
}

export async function createDestination(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("map");
  const { user, trip } = await requireTrip(tripId);
  const parsed = readDestination(trip, formData, t);
  if (parsed.error !== undefined) return { error: parsed.error };

  const last = await prisma.destination.findFirst({
    where: { tripId },
    orderBy: { sortOrder: "desc" },
  });

  await prisma.destination.create({
    data: {
      tripId,
      ...parsed.data,
      sortOrder: (last?.sortOrder ?? 0) + 1,
    },
  });
  // A new place brings its country to the trip's flags.
  await addTripCountries(tripId, trip.countries, [parsed.data]);

  revalidatePath(`/trips/${tripId}`);
  revalidatePath(`/trips/${tripId}/map`);
  loadForecastLater(tripId);
  await notifyTrip(tripId, user.id, {
    kind: "SCHEDULE",
    message: "destinationAdded",
    values: { name: user.name ?? "", item: parsed.data.name },
    href: `/trips/${tripId}/map`,
  });
  return { ok: true };
}

export async function updateDestination(tripId: string, destinationId: string, _: unknown, formData: FormData) {
  const t = await getT("map");
  const { user, trip } = await requireTrip(tripId);
  const existing = await prisma.destination.findFirst({ where: { id: destinationId, tripId } });
  if (!existing) return { error: t("errors.destinationNotFound") };
  const parsed = readDestination(trip, formData, t);
  if (parsed.error !== undefined) return { error: parsed.error };

  const moved = existing.lat !== parsed.data.lat || existing.lng !== parsed.data.lng;
  await prisma.$transaction([
    prisma.destination.update({ where: { id: destinationId }, data: parsed.data }),
    // A new place makes its whole forecast wrong; new dates only the days it no longer covers.
    moved ? prisma.weatherDay.deleteMany({ where: { destinationId } }) : deleteStaleWeather(tripId),
  ]);
  if (moved) await addTripCountries(tripId, trip.countries, [parsed.data]);

  revalidatePath(`/trips/${tripId}`);
  revalidatePath(`/trips/${tripId}/map`);
  loadForecastLater(tripId);
  await notifyTrip(tripId, user.id, {
    kind: "SCHEDULE",
    message: "destinationUpdated",
    values: { name: user.name ?? "", item: parsed.data.name },
    href: `/trips/${tripId}/map`,
  });
  return { ok: true };
}

export async function deleteDestination(tripId: string, destinationId: string) {
  const t = await getT("map");
  const { user } = await requireTrip(tripId);
  const destination = await prisma.destination.findFirst({
    where: { id: destinationId, tripId },
    include: { activities: true },
  });
  if (!destination) return { error: t("errors.destinationNotFound") };
  for (const activity of destination.activities) {
    await deleteExpenseById(activity.expenseId);
  }
  await prisma.destination.delete({ where: { id: destinationId } });
  revalidatePath(`/trips/${tripId}`);
  revalidatePath(`/trips/${tripId}/map`);
  await notifyTrip(tripId, user.id, {
    kind: "SCHEDULE",
    message: "destinationRemoved",
    values: { name: user.name ?? "", item: destination.name },
    href: `/trips/${tripId}/map`,
  });
  return { ok: true };
}

export async function createActivity(tripId: string, destinationId: string, _: unknown, formData: FormData) {
  const t = await getT("map");
  const { user, trip } = await requireTrip(tripId);
  const destination = await prisma.destination.findFirst({ where: { id: destinationId, tripId } });
  if (!destination) return { error: t("errors.destinationNotFound") };

  const title = String(formData.get("title") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const tags = formData
    .getAll("tags")
    .map(String)
    .filter((tag) => ACTIVITY_TAGS.includes(tag as (typeof ACTIVITY_TAGS)[number]));

  if (!title) return { error: t("errors.nameActivity") };
  // An activity may be left unscheduled; then there's nothing to repeat.
  const when = readScheduleWhen(formData, trip, { requireStart: false });
  if ("error" in when) {
    const tSchedule = await getT("schedule");
    return { error: tSchedule(`errors.${when.error}`, { max: when.max ?? 0 }) };
  }
  const times =
    "empty" in when
      ? [{ startAt: null, endAt: null }]
      : [{ startAt: when.startAt, endAt: when.endAt }, ...repeatTimes(when)];
  const allDay = "empty" in when ? false : when.allDay;
  const seriesId = times.length > 1 ? randomUUID() : null;

  const memberIds = (await acceptedMembers(tripId)).map((member) => member.userId);
  const going = readWho(formData, memberIds);
  if ("error" in going) return { error: (await getT("schedule"))(`errors.${going.error}`) };
  const who = going.who ?? [];

  const amountRaw = String(formData.get("amount") ?? "").trim();
  let expenseId: string | undefined;
  if (amountRaw) {
    const amount = Number(amountRaw);
    const currency = String(formData.get("currency") ?? "").toUpperCase();
    const manualRaw = String(formData.get("manualRate") ?? "").trim();
    const created = await createSimplePlannedExpense({
      tripId,
      title,
      category: "ACTIVITY",
      amount,
      currency,
      // The day it is on decides its exchange rate.
      date: times[0].startAt ? asDateOnly(times[0].startAt) : destination.startDate,
      paidById: user.id,
      memberIds: who.length > 0 ? who : memberIds,
      manualRate: manualRaw ? Number(manualRaw) : null,
      notes,
    });
    if ("error" in created) return created;
    expenseId = created.expense.id;
  }

  const place = await readActivityPlace(formData, destination.name);

  // The cost (if any) belongs to the first day only, so it isn't counted once per copy.
  await prisma.$transaction(async (tx) => {
    const added = await tx.activity.createManyAndReturn({
      data: times.map((timing, index) => ({
        destinationId,
        title,
        notes,
        tags,
        ...place,
        ...timing,
        allDay,
        seriesId,
        expenseId: index === 0 ? expenseId : undefined,
      })),
      select: { id: true },
    });
    await tx.activityTraveler.createMany({ data: added.flatMap(({ id }) => who.map((userId) => ({ activityId: id, userId }))) });
  });

  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "SCHEDULE",
    message: "planAdded",
    values: { name: user.name ?? "", item: title, count: times.length },
    href: `/trips/${tripId}/schedule`,
  });
  return { ok: true };
}

export async function updateActivity(tripId: string, activityId: string, _: unknown, formData: FormData) {
  const t = await getT("map");
  const { user, trip } = await requireTrip(tripId);
  const activity = await prisma.activity.findFirst({
    where: { id: activityId, destination: { tripId } },
    include: { destination: { select: { name: true } } },
  });
  if (!activity) return { error: t("errors.activityNotFound") };

  const title = String(formData.get("title") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim() || null;
  if (!title) return { error: t("errors.nameActivity") };
  // Only forms that show the tag picker send this marker; others leave tags as they are.
  const tags = formData.has("editTags")
    ? formData
        .getAll("tags")
        .map(String)
        .filter((tag) => ACTIVITY_TAGS.includes(tag as (typeof ACTIVITY_TAGS)[number]))
    : undefined;

  const when = readScheduleWhen(formData, trip, { requireStart: false });
  if ("error" in when) {
    const tSchedule = await getT("schedule");
    return { error: tSchedule(`errors.${when.error}`, { max: when.max ?? 0 }) };
  }
  // The form sends a saved point back with its place, so only a new or retyped place is looked up. A page
  // opened before the form had a place sends none, and the saved one stays.
  const place = formData.has("placeName")
    ? await readActivityPlace(formData, activity.destination.name)
    : { placeName: activity.placeName, placeId: activity.placeId, lat: activity.lat, lng: activity.lng };
  const going = readWho(formData, (await acceptedMembers(tripId)).map((member) => member.userId));
  if ("error" in going) return { error: (await getT("schedule"))(`errors.${going.error}`) };
  const tell = (count: number) =>
    notifyTrip(tripId, user.id, {
      kind: "SCHEDULE",
      message: "planUpdated",
      values: { name: user.name ?? "", item: title, count },
      href: `/trips/${tripId}/schedule`,
    });
  if ("empty" in when) {
    // Unscheduling only affects this activity; its series copies keep their days.
    await prisma.activity.update({
      where: { id: activityId },
      data: { title, notes, ...place, ...(tags ? { tags } : {}), startAt: null, endAt: null, allDay: false,
        ...(going.who ? { travelers: { deleteMany: {}, create: going.who.map((userId) => ({ userId })) } } : {}),
      },
    });
    revalidatePath(`/trips/${tripId}`);
    await tell(1);
    return { ok: true };
  }

  // The form's days describe the whole series, so edits apply to every day of it.
  const members = activity.seriesId
    ? await prisma.activity.findMany({
        where: { seriesId: activity.seriesId, destination: { tripId } },
        select: { id: true, startAt: true, expenseId: true },
      })
    : [activity];
  const plan = planSeries(when, activity.id, members);
  const seriesId = activity.seriesId ?? (plan.create.length > 0 ? randomUUID() : null);
  const shared = { title, notes, ...place, allDay: when.allDay, seriesId, ...(tags ? { tags } : {}) };

  // Keep the cost when the day holding it is dropped: move it to the activity being edited.
  const removed = members.filter((member) => plan.remove.includes(member.id));
  const orphanExpense = activity.expenseId ? null : (removed.find((member) => member.expenseId)?.expenseId ?? null);

  await prisma.$transaction(async (tx) => {
    const who = going.who ?? idsOf(await tx.activityTraveler.findMany({ where: { activityId: activity.id }, select: { userId: true } }));
    await tx.activity.deleteMany({ where: { id: { in: plan.remove }, destination: { tripId } } });
    for (const { id, startAt, endAt } of plan.update) {
      await tx.activity.update({
        where: { id },
        data: { ...shared, startAt, endAt, ...(id === activity.id && orphanExpense ? { expenseId: orphanExpense } : {}) },
      });
    }
    // New days share the place and tags; the cost stays on one activity only.
    const added = await tx.activity.createManyAndReturn({
      data: plan.create.map((timing) => ({
        destinationId: activity.destinationId,
        // `shared` overrides these when this form edits them.
        tags: activity.tags,
        ...shared,
        ...timing,
      })),
      select: { id: true },
    });
    // Like the rest of the form, who's going is the same on every day of a series.
    const activityIds = [...plan.update, ...added].map(({ id }) => id);
    await tx.activityTraveler.deleteMany({ where: { activityId: { in: activityIds } } });
    await tx.activityTraveler.createMany({ data: activityIds.flatMap((activityId) => who.map((userId) => ({ activityId, userId }))) });
  });
  for (const member of removed) {
    if (member.expenseId && member.expenseId !== orphanExpense) await deleteExpenseById(member.expenseId);
  }
  revalidatePath(`/trips/${tripId}`);
  await tell(plan.update.length + plan.create.length);
  return { ok: true };
}

export async function deleteActivity(tripId: string, activityId: string) {
  const t = await getT("map");
  const { user } = await requireTrip(tripId);
  const activity = await prisma.activity.findFirst({
    where: { id: activityId, destination: { tripId } },
  });
  if (!activity) return { error: t("errors.activityNotFound") };
  await prisma.activity.delete({ where: { id: activityId } });
  await deleteExpenseById(activity.expenseId);
  revalidatePath(`/trips/${tripId}`);
  await notifyTrip(tripId, user.id, {
    kind: "SCHEDULE",
    message: "planRemoved",
    values: { name: user.name ?? "", item: activity.title },
    href: `/trips/${tripId}/schedule`,
  });
  return { ok: true };
}
