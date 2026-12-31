/*
 * What goes on the trip's map. No database here, so it is unit-tested (map-pins.test.ts).
 */

export type PinKind = "stop" | "stay" | "activity" | "plan" | "airport";

export type MapPin = {
  id: string;
  kind: PinKind;
  /** The icon and its color (see KindIcon and the tone classes). A stop shows its number instead. */
  icon: string;
  tone: string;
  number?: number;
  lat: number;
  lng: number;
  label: string;
  /** When it is on, one line per time. */
  detail: string[];
  /** The days it is on, as first and last day (YYYY-MM-DD). None means it has no day yet. */
  days: [string, string][];
  placeId?: string | null;
};

type Point = { lat: number; lng: number };

/** Pins at the same spot, within about a hundred meters, share one marker so none hides another. */
export function groupPins(pins: MapPin[]) {
  const groups = new Map<string, { key: string; position: Point; pins: MapPin[] }>();
  for (const pin of pins) {
    const key = `${pin.lat.toFixed(3)},${pin.lng.toFixed(3)}`;
    const group = groups.get(key) ?? { key, position: { lat: pin.lat, lng: pin.lng }, pins: [] };
    group.pins.push(pin);
    groups.set(key, group);
  }
  return [...groups.values()];
}

export const onDay = (pin: MapPin, day: string) => pin.days.some(([first, last]) => first <= day && day <= last);

/** The trip's days that have something pinned, in order. */
export const daysWithPins = (pins: MapPin[], tripDays: string[]) => tripDays.filter((day) => pins.some((pin) => onDay(pin, day)));

function kilometers(a: Point, b: Point) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 12_742 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** An airport further than this from everything else is the way in or a layover, not where the trip is. */
const NEAR_KM = 300;

/**
 * The points the map opens on. The airport back home is pinned too, but fitting it would shrink the trip to a
 * dot, so a faraway airport only counts when there is nothing else to show.
 */
export function framePoints(pins: MapPin[]): Point[] {
  const places = pins.filter((pin) => pin.kind !== "airport");
  if (places.length === 0) return pins;
  return [...places, ...pins.filter((pin) => pin.kind === "airport" && places.some((place) => kilometers(pin, place) <= NEAR_KM))];
}

type AirportStop = { code: string; lat: number | null; lng: number | null; day: string; line: string };

/** One pin per airport, however many flights use it. */
export function airportPins(stops: AirportStop[], label: (code: string) => string, look: { icon: string; tone: string }): MapPin[] {
  const pins = new Map<string, MapPin>();
  for (const stop of stops) {
    if (stop.lat == null || stop.lng == null) continue;
    const pin = pins.get(stop.code) ?? {
      id: `airport-${stop.code}`,
      kind: "airport" as const,
      ...look,
      lat: stop.lat,
      lng: stop.lng,
      label: label(stop.code),
      detail: [],
      days: [],
    };
    if (!pin.detail.includes(stop.line)) pin.detail.push(stop.line);
    pin.days.push([stop.day, stop.day]);
    pins.set(stop.code, pin);
  }
  return [...pins.values()];
}
