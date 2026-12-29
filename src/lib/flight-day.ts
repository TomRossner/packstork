/*
 * What the trip home's flight card shows, and when. No database here, so it is unit-tested (flight-day.test.ts).
 * Times are wall-clock times in UTC fields, like all plan times.
 */

/** The ticket form's choice for a ticket that isn't for a flight. */
export const NOT_A_FLIGHT = "none";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const dayStart = (date: Date) => Math.floor(date.getTime() / DAY) * DAY;

/**
 * Whether a flight's tickets should be at hand: all through its day, so a delay doesn't hide them, and until it
 * lands. A flight just after midnight counts from 12 hours before, since people leave home the evening before.
 */
export function isFlightDay(flight: { departAt: Date; arriveAt: Date }, now: Date) {
  const from = Math.min(dayStart(flight.departAt), flight.departAt.getTime() - 12 * HOUR);
  const until = Math.max(dayStart(flight.departAt) + DAY, flight.arriveAt.getTime());
  return now.getTime() >= from && now.getTime() < until;
}

type Ticket = { userId: string; flightId: string | null };
type FlightWithTravelers = { id: string; travelers: { userId: string }[] };

/**
 * The tickets for each of the day's flights, and those that cover every flight, each with the viewer's own first.
 * A ticket for every flight counts only for someone on one of these; with one flight, it goes with that flight.
 */
export function ticketsByFlight<T extends Ticket>(tickets: T[], flights: FlightWithTravelers[], viewerId: string) {
  const mineFirst = (list: T[]) => [...list.filter((ticket) => ticket.userId === viewerId), ...list.filter((ticket) => ticket.userId !== viewerId)];
  const aboard = (userId: string) => flights.some((flight) => flight.travelers.length === 0 || flight.travelers.some((traveler) => traveler.userId === userId));
  const general = tickets.filter((ticket) => ticket.flightId === null && aboard(ticket.userId));
  const single = flights.length === 1;
  return {
    byFlight: new Map(flights.map((flight) => [flight.id, mineFirst([...tickets.filter((ticket) => ticket.flightId === flight.id), ...(single ? general : [])])])),
    general: single ? [] : mineFirst(general),
  };
}
