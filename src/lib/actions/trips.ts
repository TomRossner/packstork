"use server";

import { getT, translatorFor } from "@/i18n/server";
import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { readTripCountries } from "@/lib/account-details";
import { removeGuest } from "@/lib/actions/guests";
import { createPlan } from "@/lib/actions/schedule";
import { MAX_TRIP_BOOKINGS } from "@/lib/booking-import";
import { CURRENCIES } from "@/lib/constants";
import { formatDate, formatDateRange, parseDate, sameDay } from "@/lib/dates";
import { recordEvent } from "@/lib/events";
import { prisma } from "@/lib/prisma";
import { isSeason } from "@/lib/season";
import { reportError } from "@/lib/errors";
import { z } from "zod";
import { deleteTripRecords } from "@/lib/guest-records";
import { sendInviteMail } from "@/lib/invite-mail";
import { claimPendingInvites } from "@/lib/invites";
import { notifyTrip, notifyUsers } from "@/lib/notify";
import { deleteFiles } from "@/lib/storage";
import { requireTrip, requireUser, requireVerifiedUser } from "@/lib/trip-access";
import { balanceOnLeaving } from "@/lib/settle-up";
import { closeWaysBack, departTrip, newJoinToken } from "@/lib/trip-departure";
import { tripFileKeys } from "@/lib/trip-files";
import { formatMoney } from "@/lib/utils";
import { deleteStaleWeather } from "@/lib/weather-cleanup";
import { refreshTripForecasts } from "@/lib/weather-refresh";

const DAY_MS = 24 * 60 * 60 * 1000;

const TripBookings = z.array(z.array(z.tuple([z.string().max(40), z.string().max(5000)])).max(60)).max(MAX_TRIP_BOOKINGS);

/** The booking forms sent along with a new trip, as the plan form sends them. Null when they can't be read. */
function readTripBookings(formData: FormData) {
  const sent = String(formData.get("bookings") ?? "");
  if (!sent) return [];
  let list: unknown;
  try {
    list = JSON.parse(sent);
  } catch {
    return null;
  }
  const parsed = TripBookings.safeParse(list);
  if (!parsed.success) return null;
  const forms = parsed.data.map((entries) => {
    const form = new FormData();
    for (const [name, value] of entries) form.append(name, value);
    return form;
  });
  return forms.every((form) => ["FLIGHT", "STAY", "TRANSIT"].includes(String(form.get("kind")))) ? forms : null;
}

export async function createTrip(_: unknown, formData: FormData) {
  const t = await getT("trips");
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const startDate = parseDate(String(formData.get("startDate") ?? ""));
  const endDate = parseDate(String(formData.get("endDate") ?? ""));
  const baseCurrency = String(formData.get("baseCurrency") ?? "USD").toUpperCase();
  const coverNote = String(formData.get("coverNote") ?? "").trim() || null;
  const countries = readTripCountries(formData);

  if (name.length < 2) return { error: t("errors.name") };
  if (!startDate || !endDate) return { error: t("errors.dates") };
  if (endDate < startDate) return { error: t("errors.endBeforeStart") };
  if (!CURRENCIES.includes(baseCurrency as (typeof CURRENCIES)[number])) {
    return { error: t("errors.currency") };
  }

  const bookings = readTripBookings(formData);
  if (!bookings) return { error: t("errors.bookings") };

  const trip = await prisma.trip.create({
    data: {
      name,
      startDate,
      endDate,
      baseCurrency,
      countries,
      coverNote,
      ownerId: user.id,
      joinToken: newJoinToken(),
      members: {
        create: { userId: user.id, role: "ADMIN", status: "ACCEPTED" },
      },
    },
  });

  // The trip comes with its bookings or not at all, so trying again after a mistake can't make a second one.
  for (const booking of bookings) {
    const result: { ok?: boolean; error?: string } = await createPlan(trip.id, null, booking).catch((error) => {
      reportError("trip-bookings", error, "Booking for a new trip failed");
      return { error: t("errors.bookings") };
    });
    if (!result.error) continue;
    await prisma.trip.delete({ where: { id: trip.id } });
    const item = ["flightNumber", "name", "operator", "placeName"].map((field) => String(booking.get(field) ?? "").trim()).find(Boolean) ?? "";
    return { error: item ? t("errors.booking", { item, error: result.error }) : result.error };
  }

  recordEvent("tripCreated", { userId: user.id, tripId: trip.id }, { how: "manual" });
  // The form still has files to send, one at a time, before it opens the trip.
  if (formData.get("keepFiles") === "1") return { tripId: trip.id };
  redirect(`/trips/${trip.id}`);
}

export async function updateTrip(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("trips");
  const { user, trip } = await requireTrip(tripId);

  const name = String(formData.get("name") ?? "").trim();
  const startDate = parseDate(String(formData.get("startDate") ?? ""));
  const endDate = parseDate(String(formData.get("endDate") ?? ""));
  const coverNote = String(formData.get("coverNote") ?? "").trim() || null;
  const countries = readTripCountries(formData);
  const shiftPlans = formData.get("shiftPlans") === "1";
  // Anything but a season means the banner follows the trip's dates and places.
  const bannerValue = formData.get("banner");
  const banner = isSeason(bannerValue) ? bannerValue : null;

  if (name.length < 2) return { error: t("errors.name") };
  if (!startDate || !endDate) return { error: t("errors.dates") };
  if (endDate < startDate) return { error: t("errors.endBeforeStart") };

  // Moving the start can carry the trip's plans, activities, stays, transport and destinations along by the same days.
  // Flights are fixed bookings, so they keep their dates.
  const days = Math.round((startDate.getTime() - trip.startDate.getTime()) / DAY_MS);
  await prisma.$transaction([
    prisma.trip.update({
      where: { id: tripId },
      data: { name, startDate, endDate, countries, coverNote, banner },
    }),
    ...(shiftPlans && days !== 0
      ? [
          prisma.$executeRaw`UPDATE "ScheduleItem"
            SET "startAt" = "startAt" + make_interval(days => ${days}::int),
                "endAt" = "endAt" + make_interval(days => ${days}::int)
            WHERE "tripId" = ${tripId}`,
          prisma.$executeRaw`UPDATE "Activity"
            SET "startAt" = "startAt" + make_interval(days => ${days}::int),
                "endAt" = "endAt" + make_interval(days => ${days}::int)
            WHERE "destinationId" IN (SELECT "id" FROM "Destination" WHERE "tripId" = ${tripId})`,
          prisma.$executeRaw`UPDATE "Stay"
            SET "checkIn" = "checkIn" + make_interval(days => ${days}::int),
                "checkOut" = "checkOut" + make_interval(days => ${days}::int)
            WHERE "tripId" = ${tripId}`,
          prisma.$executeRaw`UPDATE "Transport"
            SET "departAt" = "departAt" + make_interval(days => ${days}::int),
                "arriveAt" = "arriveAt" + make_interval(days => ${days}::int)
            WHERE "tripId" = ${tripId}`,
          prisma.$executeRaw`UPDATE "Destination"
            SET "startDate" = "startDate" + ${days}::int,
                "endDate" = "endDate" + ${days}::int
            WHERE "tripId" = ${tripId}`,
        ]
      : []),
    // Forecasts saved for days the destinations no longer cover.
    deleteStaleWeather(tripId),
  ]);
  revalidatePath(`/trips/${tripId}`, "layout");
  // The profile's trip list paints each trip in its banner's season.
  revalidatePath("/profile");
  if (!sameDay(startDate, trip.startDate) || !sameDay(endDate, trip.endDate)) {
    await notifyTrip(tripId, user.id, {
      kind: "SCHEDULE",
      message: "tripDates",
      values: (locale) => ({ name: user.name ?? "", trip: name, when: formatDateRange(startDate, endDate, locale) }),
      href: `/trips/${tripId}/schedule`,
    });
    after(() => refreshTripForecasts(tripId).catch((error) => reportError("weather", error)));
  }
  return { ok: true };
}

/** Starts the trip a day earlier, for a flight that leaves the night before. Everything on it keeps its date. */
export async function startTripEarlier(tripId: string, from: string) {
  const { user, trip } = await requireTrip(tripId);
  // Only from the first day it was offered for, so two taps, or two people, can't move it twice.
  if (formatDate(trip.startDate) !== from) return {};
  const startDate = new Date(trip.startDate.getTime() - DAY_MS);
  const moved = await prisma.trip.updateMany({ where: { id: tripId, startDate: trip.startDate }, data: { startDate } });
  if (moved.count === 0) return {};
  revalidatePath(`/trips/${tripId}`, "layout");
  await notifyTrip(tripId, user.id, {
    kind: "SCHEDULE",
    message: "tripDates",
    values: (locale) => ({ name: user.name ?? "", trip: trip.name, when: formatDateRange(startDate, trip.endDate, locale) }),
    href: `/trips/${tripId}/schedule`,
  });
  return {};
}

export async function deleteTrip(tripId: string) {
  const t = await getT("trips");
  const { user, trip } = await requireTrip(tripId);
  if (user.id !== trip.ownerId) return { error: t("errors.adminDelete") };
  const files = await tripFileKeys(prisma, tripId);
  await prisma.$transaction((tx) => deleteTripRecords(tx, tripId));
  await deleteFiles(files);
  redirect("/trips");
}

export async function createInvite(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("trips");
  const { user, membership, trip } = await requireTrip(tripId);
  if (membership.role !== "ADMIN") return { error: t("errors.adminInvite") };

  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.endsWith("@users.invalid")) return { error: t("errors.email") };

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    const already = await prisma.tripMember.findUnique({
      where: { tripId_userId: { tripId, userId: existingUser.id } },
    });
    if (already?.status === "ACCEPTED") return { error: t("errors.alreadyOn") };
  }

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 14);
  const invite = await prisma.tripInvite.create({
    data: {
      tripId,
      email,
      token: randomBytes(24).toString("hex"),
      expiresAt,
    },
  });

  if (existingUser) await claimPendingInvites(existingUser.id);
  recordEvent("inviteSent", { userId: user.id, tripId }, {});

  const sent = await sendInviteMail({
    to: email,
    token: invite.token,
    inviter: { id: user.id, name: user.name },
    trip,
    savedLocale: existingUser?.locale,
  });

  revalidatePath(`/trips/${tripId}`);
  // The link works either way, so the admin gets it even when the email didn't go out.
  if ("error" in sent) return { token: invite.token, message: t("overview.inviteNotEmailed", { email }) };
  if ("devLink" in sent) return { token: invite.token, devLink: sent.devLink };
  return { token: invite.token, message: t("overview.inviteEmailed", { email }) };
}

/** Whether someone joining this trip is new to trips, so Trip home can say where to start. */
async function isFirstTrip(userId: string, tripId: string) {
  const other = await prisma.tripMember.findFirst({ where: { userId, status: "ACCEPTED", tripId: { not: tripId } }, select: { id: true } });
  return !other;
}

/** Hides the "where to start" card for good, on every device. */
export async function closeJoinHint(tripId: string) {
  const { membership } = await requireTrip(tripId);
  await prisma.tripMember.update({ where: { id: membership.id }, data: { joinHint: false } });
  revalidatePath(`/trips/${tripId}`);
}

export async function acceptInvite(token: string) {
  const t = await getT("trips");
  const user = await requireVerifiedUser();
  const invite = await prisma.tripInvite.findUnique({ where: { token } });
  if (!invite || invite.status !== "PENDING" || invite.expiresAt < new Date()) {
    return { error: t("errors.inviteInvalid") };
  }
  if (invite.email.toLowerCase() !== user.email.toLowerCase()) {
    return { error: t("errors.wrongEmail", { email: invite.email }) };
  }

  const joinHint = await isFirstTrip(user.id, invite.tripId);
  await prisma.$transaction(async (tx) => {
    await tx.tripInvite.update({ where: { id: invite.id }, data: { status: "ACCEPTED" } });
    await tx.tripMember.upsert({
      where: { tripId_userId: { tripId: invite.tripId, userId: user.id } },
      update: { status: "ACCEPTED", joinHint },
      create: { tripId: invite.tripId, userId: user.id, role: "MEMBER", status: "ACCEPTED", joinHint },
    });
  });

  const trip = await prisma.trip.findUnique({ where: { id: invite.tripId } });
  await notifyTrip(invite.tripId, user.id, {
    kind: "JOIN",
    message: "joined",
    values: (locale) => ({
      name: user.name ?? "",
      trip: trip?.name ?? translatorFor(locale, "notifications")("theTrip"),
    }),
    href: `/trips/${invite.tripId}`,
  });
  recordEvent("tripJoined", { userId: user.id, tripId: invite.tripId }, { how: "invite" });
  redirect(`/trips/${invite.tripId}`);
}

export async function acceptJoin(token: string) {
  const t = await getT("trips");
  const user = await requireVerifiedUser();
  const trip = await prisma.trip.findUnique({ where: { joinToken: token } });
  if (!trip) return { error: t("errors.linkInvalid") };

  const existing = await prisma.tripMember.findUnique({
    where: { tripId_userId: { tripId: trip.id, userId: user.id } },
  });
  if (existing?.status === "ACCEPTED") redirect(`/trips/${trip.id}`);

  const joinHint = await isFirstTrip(user.id, trip.id);
  await prisma.tripMember.upsert({
    where: { tripId_userId: { tripId: trip.id, userId: user.id } },
    update: { status: "ACCEPTED", joinHint },
    create: { tripId: trip.id, userId: user.id, role: "MEMBER", status: "ACCEPTED", joinHint },
  });

  await notifyTrip(trip.id, user.id, {
    kind: "JOIN",
    message: "joined",
    values: { name: user.name ?? "", trip: trip.name },
    href: `/trips/${trip.id}`,
  });
  recordEvent("tripJoined", { userId: user.id, tripId: trip.id }, { how: "link" });
  redirect(`/trips/${trip.id}`);
}

/** Gives the join link a new address, so the old one stops working. Admins only. */
export async function resetJoinLink(tripId: string) {
  const t = await getT("trips");
  const { membership } = await requireTrip(tripId);
  if (membership.role !== "ADMIN") return { error: t("errors.adminJoinLink") };
  await prisma.trip.update({ where: { id: tripId }, data: { joinToken: newJoinToken() } });
  revalidatePath(`/trips/${tripId}`, "layout");
  return { ok: true };
}

export async function declineInvite(token: string) {
  const t = await getT("trips");
  const user = await requireVerifiedUser();
  const invite = await prisma.tripInvite.findUnique({ where: { token } });
  if (!invite || invite.email.toLowerCase() !== user.email.toLowerCase()) {
    return { error: t("errors.inviteInvalid") };
  }

  await prisma.tripInvite.update({ where: { id: invite.id }, data: { status: "DECLINED" } });
  if (user.id) {
    await prisma.tripMember.deleteMany({
      where: { tripId: invite.tripId, userId: user.id, status: "INVITED" },
    });
  }
  redirect("/trips");
}

export async function makeAdmin(tripId: string, userId: string) {
  const t = await getT("trips");
  const { user, membership, trip } = await requireTrip(tripId);
  if (membership.role !== "ADMIN") return { error: t("errors.adminPromote") };

  const member = await prisma.tripMember.findUnique({ where: { tripId_userId: { tripId, userId } }, select: { status: true, user: { select: { guestTripId: true } } } });
  // Nobody can sign in as a traveler without an account.
  if (member?.status !== "ACCEPTED" || member.user.guestTripId) return { error: t("errors.notOnTrip") };
  // Only the tap that changed something tells them, not a second one.
  const { count } = await prisma.tripMember.updateMany({
    where: { tripId, userId, status: "ACCEPTED", role: "MEMBER" },
    data: { role: "ADMIN" },
  });
  if (count > 0) {
    await notifyUsers(tripId, [userId], {
      kind: "ADMIN",
      message: "madeAdmin",
      values: { name: user.name ?? "", trip: trip.name },
      href: `/trips/${tripId}`,
    });
  }

  revalidatePath(`/trips/${tripId}`);
  return { ok: true };
}

/** Back to an ordinary traveler. Whoever created the trip always stays an admin, so there is always one. */
export async function removeAdmin(tripId: string, userId: string) {
  const t = await getT("trips");
  const { membership, trip } = await requireTrip(tripId);
  if (membership.role !== "ADMIN") return { error: t("errors.adminDemote") };
  if (userId === trip.ownerId) return { error: t("errors.ownerAdmin") };

  await prisma.tripMember.updateMany({ where: { tripId, userId }, data: { role: "MEMBER" } });
  revalidatePath(`/trips/${tripId}`);
  return { ok: true };
}

export async function removeMember(tripId: string, userId: string) {
  const t = await getT("trips");
  const { user, membership, trip } = await requireTrip(tripId);
  if (membership.role !== "ADMIN") return { error: t("errors.adminRemove") };
  if (userId === trip.ownerId) return { error: t("errors.ownerStays") };
  if (userId === user.id) return leaveTrip(tripId);
  // A traveler without an account has records of their own to clear.
  if (await prisma.user.findFirst({ where: { id: userId, guestTripId: tripId }, select: { id: true } })) return removeGuest(tripId, userId);

  await prisma.$transaction(async (tx) => {
    await departTrip(tx, tripId, userId);
    await closeWaysBack(tx, tripId, userId);
  });
  revalidatePath(`/trips/${tripId}`, "layout");
  return { ok: true };
}

/** Takes yourself off a trip, once you're even with the group. Its creator stays, or deletes the trip. */
export async function leaveTrip(tripId: string) {
  const t = await getT("trips");
  const { user, trip } = await requireTrip(tripId);
  if (user.id === trip.ownerId) return { error: t("errors.ownerStays") };

  const net = await balanceOnLeaving(prisma, tripId, user.id);
  if (Math.abs(net) > 0.009) {
    const amount = formatMoney(Math.abs(net), trip.baseCurrency, t.locale);
    return { error: t(net < 0 ? "errors.leaveOwing" : "errors.leaveOwed", { amount }) };
  }

  await prisma.$transaction((tx) => departTrip(tx, tripId, user.id));
  await notifyTrip(tripId, user.id, {
    kind: "LEFT",
    message: "leftTrip",
    values: { name: user.name ?? "", trip: trip.name },
    href: `/trips/${tripId}`,
  });
  redirect("/trips");
}
