import type { Locale } from "@/i18n/config";
import { formatDateShort } from "@/lib/dates";

/** A flight in the ticket form's list: "LY 315 · TLV → LHR · 13 Mar". */
export function flightOption(flight: { id: string; airline: string; flightNumber: string; fromAirport: string; toAirport: string; departAt: Date }, locale: Locale) {
  return { id: flight.id, label: `${flight.airline} ${flight.flightNumber} · ${flight.fromAirport} → ${flight.toAirport} · ${formatDateShort(flight.departAt, locale)}` };
}
