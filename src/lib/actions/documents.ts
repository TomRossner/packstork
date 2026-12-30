"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getT } from "@/i18n/server";
import { DOCUMENT_KINDS } from "@/lib/constants";
import { formatDate } from "@/lib/dates";
import { NOT_A_FLIGHT } from "@/lib/flight-day";
import { normalizeFlightNumber } from "@/lib/flight-lookup";
import { prisma } from "@/lib/prisma";
import { notifyTrip } from "@/lib/notify";
import { deleteFiles } from "@/lib/storage";
import { acceptedMembers, requireTrip } from "@/lib/trip-access";
import { storeImage } from "@/lib/uploads";

/** Which flight a ticket is for, from the form: one flight, every flight, or none (NOT_A_FLIGHT). */
async function readTicketFlight(tripId: string, kind: string, formData: FormData) {
  const choice = String(formData.get("flightId") ?? "");
  if (kind !== "TICKET" || !choice) return { flightId: null, notFlight: false };
  if (choice === NOT_A_FLIGHT) return { flightId: null, notFlight: true };
  const flight = await prisma.flight.findFirst({ where: { id: choice, tripId }, select: { id: true } });
  return { flightId: flight?.id ?? null, notFlight: false };
}

export async function createDocument(tripId: string, _: unknown, formData: FormData) {
  const t = await getT("documents");
  const { user } = await requireTrip(tripId);
  const title = String(formData.get("title") ?? "").trim();
  const kind = String(formData.get("kind") ?? "OTHER");
  const userId = String(formData.get("userId") ?? "");

  if (!title) return { error: t("errors.nameDocument") };
  if (!DOCUMENT_KINDS.includes(kind as (typeof DOCUMENT_KINDS)[number])) {
    return { error: t("errors.chooseType") };
  }

  const members = await acceptedMembers(tripId);
  if (!members.some((member) => member.userId === userId)) {
    return { error: t("errors.chooseTraveler") };
  }

  const ticket = await readTicketFlight(tripId, kind, formData);
  const stored = await storeImage(formData.get("file"), `documents/${tripId}`, { allowPdf: true });
  if ("empty" in stored) return { error: t("errors.chooseFile") };
  if ("error" in stored) return stored;

  await prisma.document.create({
    data: {
      tripId,
      userId,
      title,
      kind,
      ...ticket,
      storageKey: stored.key,
      mimeType: stored.mimeType,
    },
  });

  revalidatePath(`/trips/${tripId}`);
  revalidatePath(`/trips/${tripId}/documents`);
  await notifyTrip(tripId, user.id, {
    kind: "DOCUMENT",
    message: "documentAdded",
    values: { name: user.name ?? "", item: title },
    href: `/trips/${tripId}/documents`,
  });
  return { ok: true };
}

const KeptBookings = z.array(z.object({ kind: z.string().max(20), number: z.string().max(40), day: z.string().max(10), name: z.string().max(200) })).max(20);

/**
 * Keeps a confirmation the AI has read, once its bookings are on the trip. One with flights is saved as their
 * ticket, so it's at hand on the day.
 */
export async function keepConfirmation(tripId: string, formData: FormData) {
  const t = await getT("documents");
  const { user } = await requireTrip(tripId);
  let sent: unknown = null;
  try {
    sent = JSON.parse(String(formData.get("bookings") ?? "[]"));
  } catch {}
  const bookings = KeptBookings.safeParse(sent).data ?? [];
  const wanted = new Set(bookings.filter((booking) => booking.kind === "FLIGHT").map(({ number, day }) => `${normalizeFlightNumber(number) ?? number}|${day}`));
  const flights = (
    wanted.size === 0
      ? []
      : await prisma.flight.findMany({ where: { tripId, status: "BOOKED" }, orderBy: { departAt: "asc" }, include: { travelers: { select: { userId: true } } } })
  ).filter((flight) => wanted.has(`${normalizeFlightNumber(flight.flightNumber) ?? flight.flightNumber}|${formatDate(flight.departAt)}`));

  const stored = await storeImage(formData.get("file"), `documents/${tripId}`, { allowPdf: true });
  if ("empty" in stored) return { error: t("errors.chooseFile") };
  if ("error" in stored) return stored;

  // Under whoever is flying, when the person adding it isn't.
  const travelers = flights.flatMap((flight) => flight.travelers.map((traveler) => traveler.userId));
  const everyone = flights.length === 0 || flights.some((flight) => flight.travelers.length === 0);
  const userId = everyone || travelers.includes(user.id) ? user.id : travelers[0];
  const file = formData.get("file") as File;
  const title =
    (flights.length > 0
      ? flights.map((flight) => `${flight.flightNumber} ${flight.fromAirport} → ${flight.toAirport}`)
      : [...new Set(bookings.map((booking) => booking.name.trim()).filter(Boolean))]
    ).join(", ") || file.name.replace(/\.[a-z0-9]+$/i, "");

  await prisma.document.create({
    data: {
      tripId,
      userId,
      title: title.slice(0, 120),
      kind: wanted.size > 0 ? "TICKET" : "BOOKING",
      // Without a flight, a ticket counts for all of them.
      flightId: flights.length === 1 ? flights[0].id : null,
      storageKey: stored.key,
      mimeType: stored.mimeType,
    },
  });
  revalidatePath(`/trips/${tripId}`);
  revalidatePath(`/trips/${tripId}/documents`);
  await notifyTrip(tripId, user.id, {
    kind: "DOCUMENT",
    message: "documentAdded",
    values: { name: user.name ?? "", item: title.slice(0, 120) },
    href: `/trips/${tripId}/documents`,
  });
  return { ok: true };
}

export async function updateDocument(tripId: string, documentId: string, _: unknown, formData: FormData) {
  const t = await getT("documents");
  const { user } = await requireTrip(tripId);
  const document = await prisma.document.findFirst({ where: { id: documentId, tripId } });
  if (!document) return { error: t("errors.notFound") };

  const title = String(formData.get("title") ?? "").trim();
  const kind = String(formData.get("kind") ?? "OTHER");
  const userId = String(formData.get("userId") ?? "");

  if (!title) return { error: t("errors.nameDocument") };
  if (!DOCUMENT_KINDS.includes(kind as (typeof DOCUMENT_KINDS)[number])) {
    return { error: t("errors.chooseType") };
  }

  const members = await acceptedMembers(tripId);
  if (!members.some((member) => member.userId === userId)) {
    return { error: t("errors.chooseTraveler") };
  }

  const ticket = await readTicketFlight(tripId, kind, formData);
  const stored = await storeImage(formData.get("file"), `documents/${tripId}`, { allowPdf: true });
  if ("error" in stored) return stored;

  await prisma.document.update({
    where: { id: documentId },
    data: {
      title,
      kind,
      userId,
      ...ticket,
      ...("key" in stored ? { storageKey: stored.key, mimeType: stored.mimeType } : {}),
    },
  });
  if ("key" in stored) await deleteFiles([document.storageKey]);

  revalidatePath(`/trips/${tripId}`);
  revalidatePath(`/trips/${tripId}/documents`);
  await notifyTrip(tripId, user.id, {
    kind: "DOCUMENT",
    message: "documentUpdated",
    values: { name: user.name ?? "", item: title },
    href: `/trips/${tripId}/documents`,
  });
  return { ok: true };
}

export async function deleteDocument(tripId: string, documentId: string) {
  const t = await getT("documents");
  const { user } = await requireTrip(tripId);
  const document = await prisma.document.findFirst({ where: { id: documentId, tripId } });
  if (!document) return { error: t("errors.notFound") };
  await prisma.document.delete({ where: { id: documentId } });
  await deleteFiles([document.storageKey]);
  revalidatePath(`/trips/${tripId}`);
  revalidatePath(`/trips/${tripId}/documents`);
  await notifyTrip(tripId, user.id, {
    kind: "DOCUMENT",
    message: "documentRemoved",
    values: { name: user.name ?? "", item: document.title },
    href: `/trips/${tripId}/documents`,
  });
  return { ok: true };
}
