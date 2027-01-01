import { Armchair, DoorOpen, ExternalLink, Hash } from "lucide-react";
import { Plane } from "@/components/icons/planes";
import { DocumentFormToggle } from "@/components/document-form";
import { FlightTickets, type FlightTicket } from "@/components/flight-tickets";
import { IconTile } from "@/components/icon-tile";
import { Button } from "@/components/ui/button";
import { getT } from "@/i18n/server";
import { airlineHost } from "@/lib/airline-sites";
import { formatTime } from "@/lib/dates";
import { isFlightDay, ticketsByFlight } from "@/lib/flight-day";
import { formatMinutes, terminalLabel } from "@/lib/flight-lookup";
import { flightOption } from "@/lib/flight-option";
import { documentReaderConfigured } from "@/lib/document-reader";
import { prisma } from "@/lib/prisma";
import { wallClockNow } from "@/lib/wall-clock";

const DAY = 24 * 3_600_000;

/**
 * From the day before the viewer's flight, the trip home's first card: a way to check in, what they need at the
 * airport, and the tickets a tap away. Nothing on other days, or when they aren't on the flight.
 */
export async function FlightDayCard({ tripId, userId, members }: { tripId: string; userId: string; members: { id: string; name: string }[] }) {
  const me = await prisma.user.findUnique({ where: { id: userId }, select: { timeZone: true } });
  const now = wallClockNow(me?.timeZone);
  const booked = await prisma.flight.findMany({
    where: {
      tripId,
      status: "BOOKED",
      departAt: { gte: new Date(now.getTime() - 2 * DAY), lt: new Date(now.getTime() + 2 * DAY) },
      OR: [{ travelers: { some: { userId } } }, { travelers: { none: {} } }],
    },
    orderBy: { departAt: "asc" },
    include: { travelers: { select: { userId: true } }, checkInNotices: { where: { userId }, select: { departOn: true } } },
  });
  const flights = booked.filter((flight) => isFlightDay(flight, now));
  if (flights.length === 0) return null;

  const [t, documents] = await Promise.all([
    getT("today"),
    prisma.document.findMany({
      where: { tripId, kind: "TICKET", notFlight: false, OR: [{ flightId: null }, { flightId: { in: flights.map((flight) => flight.id) } }] },
      orderBy: { createdAt: "asc" },
      select: { id: true, title: true, storageKey: true, mimeType: true, userId: true, flightId: true, user: { select: { name: true } } },
    }),
  ]);
  const { byFlight, general } = ticketsByFlight(documents, flights, userId);
  const view = (ticket: (typeof documents)[number]): FlightTicket => ({
    id: ticket.id,
    title: ticket.title,
    src: `/api/files/${ticket.storageKey}`,
    pdf: ticket.mimeType === "application/pdf",
    owner: ticket.userId === userId ? null : ticket.user.name,
  });
  const options = flights.map((flight) => flightOption(flight, t.locale));

  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-primary/25 lg:col-span-6">
      <div className="flex items-center gap-3">
        <IconTile tone="tone-sky" size="sm">
          <Plane />
        </IconTile>
        <h2 className="font-heading text-base font-semibold tracking-tight">{t(flights.length > 1 ? "flights" : "flight")}</h2>
      </div>
      {flights.map((flight) => {
        const tickets = byFlight.get(flight.id) ?? [];
        const wait = Math.round((flight.departAt.getTime() - now.getTime()) / 60_000);
        const airlineSite = airlineHost({ flightNumber: flight.flightNumber, provider: flight.airline });
        const covered = [...tickets, ...general].some((ticket) => ticket.userId === userId);
        return (
          <div key={flight.id} className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-2xl bg-surface p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <div className="min-w-0">
                <p dir="ltr" className="font-heading text-xl font-semibold tracking-tight rtl:text-end">
                  {flight.fromAirport} → {flight.toAirport}
                </p>
                <p className="text-sm text-muted-foreground">
                  <bdi>
                    {flight.airline} {flight.flightNumber}
                  </bdi>
                </p>
              </div>
              <div className="sm:text-end">
                <p className="font-heading text-xl font-semibold tabular-nums">{formatTime(flight.departAt)}</p>
                {wait > 0 ? <p className="text-sm text-muted-foreground">{t("departsIn", { wait: formatMinutes(wait, t.locale) })}</p> : null}
              </div>
            </div>
            {flight.seats || flight.fromTerminal || flight.confirmation ? (
              <ul className="flex flex-wrap gap-2 text-sm font-medium [&_svg]:size-4 [&_svg]:text-primary">
                {[
                  { icon: <Armchair aria-hidden />, text: flight.seats ? t("seats", { seats: flight.seats }) : null },
                  { icon: <DoorOpen aria-hidden />, text: flight.fromTerminal ? terminalLabel(flight.fromTerminal, t.locale) : null },
                  { icon: <Hash aria-hidden />, text: flight.confirmation ? t("confirmation", { code: flight.confirmation }) : null },
                ].map(({ icon, text }, index) =>
                  text ? (
                    <li key={index} className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 ring-1 ring-foreground/[0.06]">
                      {icon}
                      <bdi>{text}</bdi>
                    </li>
                  ) : null,
                )}
              </ul>
            ) : null}
            {wait > 0 && airlineSite ? (
              <div className="grid gap-1.5">
                <Button
                  nativeButton={false}
                  variant="outline"
                  className="h-auto min-h-11 w-full whitespace-normal sm:min-h-10 sm:w-fit"
                  render={<a href={`https://www.${airlineSite}`} target="_blank" rel="noreferrer" />}
                >
                  <ExternalLink />
                  {t("checkInWith", { airline: flight.airline })}
                </Button>
                <p className="text-xs text-pretty text-muted-foreground">{t("checkInHint")}</p>
              </div>
            ) : null}
            <FlightTickets tickets={tickets.map(view)} />
            {covered ? null : <DocumentFormToggle tripId={tripId} currentUserId={userId} members={members} flights={options} flightId={flight.id} canRead={documentReaderConfigured()} compact />}
          </div>
        );
      })}
      {general.length > 0 ? (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
          <h3 className="text-sm font-medium text-muted-foreground">{t("allTickets")}</h3>
          <FlightTickets tickets={general.map(view)} />
        </div>
      ) : null}
    </section>
  );
}
