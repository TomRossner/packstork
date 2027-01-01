"use server";

import { getT } from "@/i18n/server";
import { takeFileRead } from "@/lib/allowances";
import { formatDate } from "@/lib/dates";
import { documentReaderConfigured } from "@/lib/document-reader";
import { recordEvent } from "@/lib/events";
import { readFileKind, type SortedFile } from "@/lib/file-sorter";
import { flightOption } from "@/lib/flight-option";
import { settlerOf } from "@/lib/households";
import { prisma } from "@/lib/prisma";
import { loadSettlers } from "@/lib/settle-up";
import { acceptedMembers, requireTrip } from "@/lib/trip-access";
import { checkUpload, uploadErrorText } from "@/lib/uploads";

/** Says what a file is, so it can go to the right page. Nothing is saved, the file included. */
export async function sortFile(tripId: string, formData: FormData): Promise<({ status: "read" } & SortedFile) | { status: "unavailable" } | { status: "error"; error: string }> {
  const { user } = await requireTrip(tripId);
  const t = await getT("documents");
  const checked = checkUpload(formData.get("file"), { allowPdf: true });
  if (checked.status === "empty") return { status: "error", error: t("errors.chooseFile") };
  if (checked.status === "invalid") return { status: "error", error: await uploadErrorText(checked.error) };
  if (!documentReaderConfigured()) return { status: "unavailable" };
  if (!(await takeFileRead(user.id))) {
    recordEvent("fileRead", { userId: user.id }, { kind: "sort", outcome: "limit" });
    return { status: "error", error: (await getT("common"))("aiLimit") };
  }
  const sorted = await readFileKind(user.id, new Uint8Array(await checked.file.arrayBuffer()), checked.file.type, t.locale);
  recordEvent("fileRead", { userId: user.id }, { kind: "sort", outcome: sorted ? "read" : "failed" });
  return sorted ? { status: "read", ...sorted } : { status: "error", error: t("file.readFailed") };
}

/** What the forms a file can end up in need to know about the trip. */
export async function loadSorterTrip(tripId: string) {
  const { user, trip } = await requireTrip(tripId);
  const t = await getT("documents");
  const [members, destinations, flights, settlers] = await Promise.all([
    acceptedMembers(tripId),
    prisma.destination.findMany({ where: { tripId }, select: { id: true, name: true } }),
    prisma.flight.findMany({ where: { tripId }, orderBy: { departAt: "asc" } }),
    loadSettlers(prisma, tripId, user.id),
  ]);
  return {
    userId: user.id,
    currency: trip.baseCurrency,
    start: formatDate(trip.startDate),
    end: formatDate(trip.endDate),
    members: members.map(({ userId, user: member }) => ({ id: userId, name: member.name, imageKey: member.imageKey, settlerId: settlerOf(settlers, userId) })),
    destinations,
    flights: flights.map((flight) => flightOption(flight, t.locale)),
    flightLookup: Boolean(process.env.AERODATABOX_API_KEY),
  };
}

export type SorterTrip = Awaited<ReturnType<typeof loadSorterTrip>>;
