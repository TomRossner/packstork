"use server";

import { getT } from "@/i18n/server";
import { airportInfo } from "@/lib/airports";
import { takeFileRead } from "@/lib/allowances";
import { cleanBookings, matchBookings, MAX_PASTE, travelersOn, type BookingMatch, type ImportedBooking, type TripBooking, type SavedBooking } from "@/lib/booking-import";
import { readBookingFacts } from "@/lib/booking-reader";
import { CURRENCIES } from "@/lib/constants";
import { formatDate } from "@/lib/dates";
import { documentReaderConfigured } from "@/lib/document-reader";
import { recordEvent } from "@/lib/events";
import { misfit, type FileKind } from "@/lib/file-kinds";
import { prisma } from "@/lib/prisma";
import { transportName } from "@/lib/transport";
import { acceptedMembers, requireTrip, requireUser } from "@/lib/trip-access";
import { checkUpload, uploadErrorText } from "@/lib/uploads";

export type FoundBooking = TripBooking & {
  /** Trip members named on it, or null when none could be told. */
  travelerIds: string[] | null;
  destinationId: string;
  match: BookingMatch | null;
  /** Its days aren't within the trip's. */
  outside: boolean;
};

/** `looksLike` is what the file is instead, when it has no bookings but belongs somewhere else. */
type ReadProblem = { error: string; looksLike?: FileKind | null };

/** What a confirmation says, sent as a file or pasted text. Nothing is saved, the file included. */
async function readConfirmation(userId: string, formData: FormData, days: Parameters<typeof readBookingFacts>[3]): Promise<ReadProblem | { bookings: ImportedBooking[] }> {
  const t = await getT("bookingImport");
  const checked = checkUpload(formData.get("file"), { allowPdf: true });
  if (checked.status === "invalid") return { error: await uploadErrorText(checked.error) };
  const pasted = String(formData.get("text") ?? "").trim().slice(0, MAX_PASTE);
  if (checked.status === "empty" && !pasted) return { error: t("errors.empty") };
  if (!documentReaderConfigured()) return { error: t("errors.failed") };
  if (!(await takeFileRead(userId))) {
    recordEvent("fileRead", { userId }, { kind: "booking", outcome: "limit" });
    return { error: (await getT("common"))("aiLimit") };
  }

  const source = checked.status === "ok" ? { bytes: new Uint8Array(await checked.file.arrayBuffer()), mediaType: checked.file.type } : { text: pasted };
  const read = await readBookingFacts(userId, source, t.locale, days);
  recordEvent("fileRead", { userId }, { kind: "booking", outcome: read ? "read" : "failed" });
  if (!read) return { error: t("errors.failed") };
  const bookings = cleanBookings(read.bookings, CURRENCIES);
  return bookings.length === 0 ? { error: t("errors.nothing"), looksLike: misfit("booking", read.fileKind) } : { bookings };
}

/** Where a booking is, with a flight's airports looked up: they're surer than what the AI made of them. */
function whereabouts({ kind, fields, place, country }: ImportedBooking) {
  const airport = (code: string) => (kind === "FLIGHT" && code ? (airportInfo(code)?.country ?? "") : "");
  return { place, country: airport(fields.toAirport) || country, fromCountry: airport(fields.fromAirport) };
}

/** Reads a confirmation before there's a trip, to start one from it. */
export async function readFirstBookings(formData: FormData): Promise<ReadProblem | { bookings: FoundBooking[] }> {
  const user = await requireUser();
  const read = await readConfirmation(user.id, formData, { today: formatDate(new Date()) });
  if ("error" in read) return read;
  return {
    bookings: read.bookings.map((booking) => ({ kind: booking.kind, fields: booking.fields, ...whereabouts(booking), travelerIds: null, destinationId: "", match: null, outside: false })),
  };
}

/** Reads a confirmation for a trip into bookings to check, each with what the trip already has of it. */
export async function readBookings(tripId: string, formData: FormData): Promise<ReadProblem | { bookings: FoundBooking[] }> {
  const { user, trip } = await requireTrip(tripId);
  const days = { start: formatDate(trip.startDate), end: formatDate(trip.endDate) };
  const read = await readConfirmation(user.id, formData, days);
  if ("error" in read) return read;
  const { bookings } = read;

  const [members, destinations, flights, stays, transports, tTransport] = await Promise.all([
    acceptedMembers(tripId),
    prisma.destination.findMany({ where: { tripId }, select: { id: true, name: true } }),
    prisma.flight.findMany({ where: { tripId } }),
    prisma.stay.findMany({ where: { tripId } }),
    prisma.transport.findMany({ where: { tripId } }),
    getT("transport"),
  ]);
  const time = (date: Date) => date.toISOString().slice(0, 16);
  const saved: SavedBooking[] = [
    ...flights
      .filter((one) => one.status !== "CANCELLED")
      .map((one) => ({
        kind: "FLIGHT" as const,
        id: one.id,
        idea: one.status === "IDEA",
        // A planned flight often has no number yet.
        label: one.flightNumber ? `${one.airline} ${one.flightNumber}` : `${one.fromAirport} → ${one.toAirport}`,
        start: time(one.departAt),
        end: time(one.arriveAt),
        name: one.flightNumber,
        route: `${one.fromAirport}-${one.toAirport}`,
      })),
    ...stays
      .filter((one) => one.status !== "CANCELLED")
      .map((one) => ({ kind: "STAY" as const, id: one.id, idea: one.status === "IDEA", label: one.name, start: time(one.checkIn), end: time(one.checkOut), name: one.name, route: "" })),
    ...transports
      .filter((one) => one.status !== "CANCELLED")
      .map((one) => ({
        kind: "TRANSIT" as const,
        id: one.id,
        idea: one.status === "IDEA",
        label: transportName(one, tTransport),
        start: time(one.departAt),
        end: time(one.arriveAt),
        name: one.number ?? "",
        route: one.mode,
      })),
  ];
  const matches = matchBookings(bookings, saved);
  const people = members.map(({ userId, user: member }) => ({ id: userId, name: member.name }));
  const within = (value: string | undefined) => !value || (value.slice(0, 10) >= days.start && value.slice(0, 10) <= days.end);

  return {
    bookings: bookings.map((booking, index) => {
      const { fields } = booking;
      const place = `${fields.address ?? ""} ${fields.name ?? ""}`.toLowerCase();
      return {
        kind: booking.kind,
        fields,
        ...whereabouts(booking),
        travelerIds: travelersOn(booking.people, people),
        destinationId: booking.kind === "STAY" ? (destinations.find(({ name }) => name.length > 2 && place.includes(name.toLowerCase()))?.id ?? "") : "",
        match: matches[index],
        outside: !within(fields.checkIn ?? fields.departAt) || !within(fields.checkOut ?? fields.arriveAt),
      };
    }),
  };
}
