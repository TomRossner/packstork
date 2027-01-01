import { airportInfo } from "@/lib/airports";
import type { DayPlan, Spot } from "@/lib/day-order";
import { formatTime } from "@/lib/dates";
import type { Translator } from "@/i18n/translate";

/*
 * What the trip's own records say about a day, for orderDay.
 */

type Going = { travelers?: { userId: string }[] };
const who = (thing: Going) => thing.travelers?.map((traveler) => traveler.userId);

const airport = (code: string, lat: number | null, lng: number | null): Spot => ({ names: [code, airportInfo(code)?.city], lat, lng });

export const flightPlan = (
  flight: Going & { fromAirport: string; toAirport: string; fromLat: number | null; fromLng: number | null; toLat: number | null; toLng: number | null; departAt: Date; arriveAt: Date },
): DayPlan => ({
  at: flight.departAt,
  end: flight.arriveAt,
  ride: { from: airport(flight.fromAirport, flight.fromLat, flight.fromLng), to: airport(flight.toAirport, flight.toLat, flight.toLng) },
  who: who(flight),
});

export const transportPlan = (
  transport: Going & { mode: string; fromName: string; toName: string | null; fromLat: number | null; fromLng: number | null; toLat: number | null; toLng: number | null; departAt: Date; arriveAt: Date },
): DayPlan => ({
  at: transport.departAt,
  end: transport.arriveAt,
  ride: {
    from: { names: [transport.fromName], lat: transport.fromLat, lng: transport.fromLng },
    to: { names: [transport.toName], lat: transport.toLat, lng: transport.toLng },
    // A rental car is given back days later, so it says nothing about where the day ends.
    pickUp: transport.mode === "CAR",
  },
  who: who(transport),
});

export const stayPlan = (
  stay: Going & { name: string; address: string | null; lat: number | null; lng: number | null; checkIn: Date; checkOut: Date; checkInTimed: boolean; checkOutTimed: boolean },
  way: "in" | "out",
  area: string | null | undefined,
): DayPlan => ({
  at: way === "in" ? stay.checkIn : stay.checkOut,
  noTime: !(way === "in" ? stay.checkInTimed : stay.checkOutTimed),
  stay: { way, spot: { names: [stay.name, stay.address], lat: stay.lat, lng: stay.lng }, area },
  who: who(stay),
});

export const itemPlan = (
  item: Going & { kind: string; title: string; startAt: Date; endAt: Date | null; allDay: boolean; placeName: string | null; lat: number | null; lng: number | null; toPlaceName: string | null; toLat: number | null; toLng: number | null },
): DayPlan => ({
  at: item.startAt,
  end: item.endAt,
  allDay: item.allDay,
  // Without a place, the title may still say where it goes: "Transfer to Val Claret".
  ride:
    item.kind === "TRANSFER" && !item.allDay
      ? { from: { names: [item.placeName], lat: item.lat, lng: item.lng }, to: { names: [item.toPlaceName ?? item.title], lat: item.toLat, lng: item.toLng } }
      : undefined,
  who: who(item),
});

/** The time shown for checking in or out: "15:00", "From 15:00" when they get there later, or that none is set. */
export function stayTimeLabel(t: Translator<"common">, plan: DayPlan, moved = false) {
  if (plan.noTime) return t("time.none");
  const time = formatTime(plan.at);
  return moved ? t(plan.stay?.way === "out" ? "time.by" : "time.from", { time }) : time;
}
