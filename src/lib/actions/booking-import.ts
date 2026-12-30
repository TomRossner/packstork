"use server";

import { getT } from "@/i18n/server";
import { takeAiRead } from "@/lib/allowances";
import { cleanBookings, matchBookings, MAX_PASTE, travelersOn, type BookingMatch, type ImportKind, type SavedBooking } from "@/lib/booking-import";
import { readBookingFacts } from "@/lib/booking-reader";
import { CURRENCIES } from "@/lib/constants";
import { formatDate } from "@/lib/dates";
import { documentReaderConfigured } from "@/lib/document-reader";
import { recordEvent } from "@/lib/events";
import { prisma } from "@/lib/prisma";
import { transportName } from "@/lib/transport";
import { acceptedMembers, requireTrip } from "@/lib/trip-access";
import { checkUpload, uploadErrorText } from "@/lib/uploads";

export type FoundBooking = {
  kind: ImportKind;
  /** The plan form's fields, by name. */
  fields: Record<string, string>;
  /** Trip members named on it, or null when none could be told. */
  travelerIds: string[] | null;
  destinationId: string;
  match: BookingMatch | null;
  /** Its days aren't within the trip's. */
  outside: boolean;
};

/** Reads a confirmation, sent as a file or pasted text, into bookings to check. Nothing is saved, the file included. */
export async function readBookings(tripId: string, formData: FormData): Promise<{ error: string } | { bookings: FoundBooking[] }> {
  const { user, trip } = await requireTrip(tripId);
  const t = await getT("bookingImport");
  const checked = checkUpload(formData.get("file"), { allowPdf: true });
  if (checked.status === "invalid") return { error: await uploadErrorText(checked.error) };
  const pasted = String(formData.get("text") ?? "").trim().slice(0, MAX_PASTE);
  if (checked.status === "empty" && !pasted) return { error: t("errors.empty") };
  if (!documentReaderConfigured()) return { error: t("errors.failed") };
  if (!takeAiRead(user.id)) {
    recordEvent("fileRead", { userId: user.id }, { kind: "booking", outcome: "limit" });
    return { error: (await getT("common"))("aiLimit") };
  }

  const source = checked.status === "ok" ? { bytes: new Uint8Array(await checked.file.arrayBuffer()), mediaType: checked.file.type } : { text: pasted };
  const days = { start: formatDate(trip.startDate), end: formatDate(trip.endDate) };
  const read = await readBookingFacts(source, t.locale, days);
  recordEvent("fileRead", { userId: user.id }, { kind: "booking", outcome: read ? "read" : "failed" });
  if (!read) return { error: t("errors.failed") };
  const bookings = cleanBookings(read, CURRENCIES);
  if (bookings.length === 0) return { error: t("errors.nothing") };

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
        travelerIds: travelersOn(booking.people, people),
        destinationId: booking.kind === "STAY" ? (destinations.find(({ name }) => name.length > 2 && place.includes(name.toLowerCase()))?.id ?? "") : "",
        match: matches[index],
        outside: !within(fields.checkIn ?? fields.departAt) || !within(fields.checkOut ?? fields.arriveAt),
      };
    }),
  };
}
