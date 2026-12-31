"use client";

import { Maximize, Minimize, X } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PlaneLanding, PlaneTakeoff } from "@/components/icons/planes";
import { KindIcon } from "@/components/kind-icon";
import { DirectionsButton } from "@/components/place-links";
import { Button } from "@/components/ui/button";
import { useLocale, useT } from "@/i18n/client";
import { dragToScroll } from "@/lib/drag-to-scroll";
import { formatDayRange, weekdayNames, dayOfWeek } from "@/lib/dates";
import { daysWithPins, framePoints, groupPins, onDay, type MapPin, type PinTime } from "@/lib/map-pins";
import { cn } from "@/lib/utils";

type Point = { lat: number; lng: number };
type PinGroup = ReturnType<typeof groupPins>[number];

type MapsLibrary = {
  Map: new (
    element: HTMLElement,
    options: {
      center: Point;
      zoom: number;
      mapId: string;
      colorScheme?: string;
      disableDefaultUI?: boolean;
      zoomControl?: boolean;
      fullscreenControl?: boolean;
    },
  ) => {
    fitBounds: (bounds: unknown, padding?: number) => void;
    panTo: (position: Point) => void;
    panBy: (x: number, y: number) => void;
    setCenter: (position: Point) => void;
    setZoom: (zoom: number) => void;
  };
  AdvancedMarkerElement: new (options: {
    position: Point;
    map: unknown;
    content?: HTMLElement;
    gmpClickable?: boolean;
    zIndex?: number;
  }) => { map: unknown; zIndex?: number | null };
  LatLngBounds: new () => {
    extend: (position: Point) => void;
  };
};

type LibraryRecord = Record<string, unknown>;

type GoogleNamespace = {
  maps: {
    importLibrary?: (name: string) => Promise<LibraryRecord>;
  } & LibraryRecord;
};

function constructorOf<T>(value: unknown): T | null {
  return typeof value === "function" ? (value as T) : null;
}

declare global {
  interface Window {
    google?: GoogleNamespace;
    gm_authFailure?: () => void;
    __packstorkMapsReady?: () => void;
  }
}

let mapsLoader: Promise<GoogleNamespace["maps"]> | null = null;

/**
 * Loads the Maps script once and resolves when Google calls back, i.e. once `importLibrary` is usable.
 * Waiting for `window.google.maps` alone is not enough: on a cold load it exists before the API is ready.
 */
function loadGoogleMaps(apiKey: string, language: string) {
  if (window.google?.maps && typeof window.google.maps.importLibrary === "function") {
    return Promise.resolve(window.google.maps);
  }
  if (mapsLoader) return mapsLoader;
  mapsLoader = new Promise((resolve, reject) => {
    window.__packstorkMapsReady = () => {
      if (window.google?.maps) resolve(window.google.maps);
      else reject(new Error("Google Maps did not initialise."));
    };
    document.getElementById("google-maps-js")?.remove();
    const script = document.createElement("script");
    script.id = "google-maps-js";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&language=${encodeURIComponent(language)}&loading=async&callback=__packstorkMapsReady`;
    script.async = true;
    script.onerror = () => {
      script.remove();
      reject(new Error("Google Maps failed to load."));
    };
    document.head.appendChild(script);
  });
  // Let a later mount try again after a failed load.
  mapsLoader.catch(() => {
    mapsLoader = null;
  });
  return mapsLoader;
}

/** Advanced markers need a map ID. Google's demo ID works without setup; set GOOGLE_MAPS_MAP_ID for your own. */
const DEMO_MAP_ID = "DEMO_MAP_ID";

/**
 * Pins and the destination list point at each other through this window event: `source` says which side
 * sent it, so each only reacts to the other.
 */
export const PIN_EVENT = "duffle:pin";
export type PinEventDetail = { id: string; source: "map" | "list"; /** Also move the map to the pin. */ pan?: boolean };

export function focusPin(id: string, source: PinEventDetail["source"], pan = false) {
  window.dispatchEvent(new CustomEvent<PinEventDetail>(PIN_EVENT, { detail: { id, source, pan } }));
}

type LoadedMap = {
  map: InstanceType<MapsLibrary["Map"]>;
  Marker: MapsLibrary["AdvancedMarkerElement"] | null;
  Bounds: MapsLibrary["LatLngBounds"] | null;
};

/** Zoom for a single place: near enough to see its streets, or the city around a stop. */
const ONE_PLACE_ZOOM = { stop: 11, other: 14 };

/** One pin for each kind of thing at a spot, besides its stops. */
const otherKinds = (group: PinGroup) => [...new Map(group.pins.filter((pin) => pin.kind !== "stop").map((pin) => [pin.icon, pin])).values()];

/** What a pin on the sketch shows: the numbers of its stops, then an icon for each other kind of thing there. */
function PinContent({ group }: { group: PinGroup }) {
  const numbers = group.pins.flatMap((pin) => pin.number ?? []);
  const others = otherKinds(group).slice(0, 3);
  return (
    <span className="flex items-center gap-1">
      {numbers.length > 0 ? <span>{numbers.join(" · ")}</span> : null}
      {others.map((pin) => (
        <span key={pin.icon} className={cn("grid size-5 place-items-center rounded-full", pin.tone)}>
          <KindIcon kind={pin.icon} className="size-3 text-[var(--tone-icon)]" />
        </span>
      ))}
    </span>
  );
}

/** A marker on the Google map (styled as .map-pin): a dot for its stops and one for each other kind of thing there, and its name on hover. */
function MarkerContent({ group }: { group: PinGroup }) {
  const numbers = group.pins.flatMap((pin) => pin.number ?? []);
  const others = otherKinds(group).slice(0, 3);
  return (
    <>
      {numbers.length > 0 ? <span className="map-pin-dot">{numbers.join(" · ")}</span> : null}
      {others.map((pin) => (
        <span key={pin.icon} className={cn("map-pin-dot", pin.tone)} data-kind="">
          <KindIcon kind={pin.icon} className="size-3.5" />
        </span>
      ))}
      <span className="map-pin-name" aria-hidden><bdi>{group.pins.map((pin) => pin.label).join(", ")}</bdi></span>
    </>
  );
}

/** Keeps a pin's name inside the map: below the pin at the top edge, and moved sideways at the others. */
function placeName(pin: HTMLElement, map: HTMLElement) {
  const name = pin.querySelector<HTMLElement>(".map-pin-name");
  if (!name) return;
  const [box, frame] = [pin.getBoundingClientRect(), map.getBoundingClientRect()];
  pin.toggleAttribute("data-below", box.top - frame.top < 44);
  const middle = box.left + box.width / 2;
  const half = name.offsetWidth * 0.56 + 8;
  const shift = Math.max(frame.left + half - middle, 0) || Math.min(frame.right - half - middle, 0);
  pin.style.setProperty("--name-shift", `${Math.round(shift)}px`);
}

const onlyStops = (group: PinGroup) => group.pins.every((pin) => pin.kind === "stop");

/**
 * The trip's map: numbered stops, and smaller pins for stays, activities, plans and airports, with a strip of
 * days above it that narrows the pins to one day. Tapping a pin says what is there.
 */
export function MapView({
  apiKey,
  mapId,
  pins,
  tripDays,
  className,
}: {
  apiKey: string;
  mapId?: string;
  pins: MapPin[];
  /** The trip's days as YYYY-MM-DD. */
  tripDays: string[];
  className?: string;
}) {
  const locale = useLocale();
  const t = useT("map");
  const ref = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [full, setFull] = useState(false);
  const [failed, setFailed] = useState(!apiKey);
  const [loaded, setLoaded] = useState<LoadedMap | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [sketchPin, setSketchPin] = useState<HTMLElement | null>(null);
  const days = daysWithPins(pins, tripDays);
  const shownDay = day && days.includes(day) ? day : null;
  // Tracks what the pins say, so a render with the same pins doesn't draw them again.
  const pinKey = JSON.stringify(shownDay ? pins.filter((pin) => onDay(pin, shownDay)) : pins);
  const groups = useMemo(() => groupPins(JSON.parse(pinKey) as MapPin[]), [pinKey]);
  // The elements Google places on the map; React fills them in through portals.
  const drawn = useMemo(
    () => (loaded ? groups.map((group) => ({ group, element: document.createElement("button") })) : []),
    [loaded, groups],
  );
  const open = groups.find((group) => group.key === openKey && !onlyStops(group)) ?? null;

  const nameOf = (pin: MapPin) => (pin.kind === "stop" ? t("head.pin", { number: pin.number ?? 0, name: pin.label }) : `${t(`pins.${pin.kind}`)}: ${pin.label}`);
  const choose = (group: PinGroup) => {
    const stop = group.pins.find((pin) => pin.kind === "stop");
    if (stop) focusPin(stop.id, "map");
    setOpenKey(group.key);
  };
  const highlight = (id: string) => {
    // Stops at the same spot share one marker, so pick it first, then light up only that one.
    const active = drawn.find(({ group }) => group.pins.some((pin) => pin.id === id));
    for (const pin of drawn) pin.element.toggleAttribute("data-active", pin === active);
    return active;
  };

  // A destination hovered in the list lights up its pin; tapping or focusing it also brings the pin into view.
  useEffect(() => {
    const onPin = (event: Event) => {
      const { id, source, pan } = (event as CustomEvent<PinEventDetail>).detail;
      const active = highlight(id);
      if (source === "list" && active && pan) loaded?.map.panTo(active.group.position);
    };
    window.addEventListener(PIN_EVENT, onPin);
    return () => window.removeEventListener(PIN_EVENT, onPin);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawn, loaded]);

  // Also follows the Escape key, which leaves full screen without our button.
  useEffect(() => {
    const onChange = () => setFull(Boolean(frame) && document.fullscreenElement === frame);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [frame]);

  // The pin whose details are open stays lit, so it's clear what they belong to.
  const openPin = open?.key;
  useEffect(() => {
    for (const { group, element } of drawn) element.toggleAttribute("data-open", group.key === openPin);
  }, [drawn, openPin]);

  // The map itself, once. Every load is billed, so a new day or an edited stop only redraws the pins below.
  useEffect(() => {
    if (!apiKey || !ref.current) return;

    let cancelled = false;
    let errorTimer = 0;
    const previousAuthFailure = window.gm_authFailure;
    window.gm_authFailure = () => {
      if (!cancelled) setFailed(true);
      previousAuthFailure?.();
    };

    const draw = async () => {
      const bootstrap = await loadGoogleMaps(apiKey, locale);
      if (!ref.current || cancelled) return;
      const load = async (name: string) =>
        typeof bootstrap.importLibrary === "function" ? bootstrap.importLibrary(name) : bootstrap;
      const [mapsLibrary, coreLibrary, markerLibrary] = await Promise.all([load("maps"), load("core"), load("marker")]);
      const MapCtor = constructorOf<MapsLibrary["Map"]>(mapsLibrary.Map);
      if (!ref.current || cancelled) return;
      if (!MapCtor) {
        setFailed(true);
        return;
      }
      const map = new MapCtor(ref.current, {
        center: { lat: 20, lng: 0 },
        zoom: 2,
        mapId: mapId || DEMO_MAP_ID,
        // Light or dark tiles to match the theme chosen in the profile, or else the device.
        colorScheme:
          document.documentElement.dataset.theme === "dark"
            ? "DARK"
            : document.documentElement.dataset.theme === "light"
              ? "LIGHT"
              : "FOLLOW_SYSTEM",
        disableDefaultUI: true,
        // Phones zoom with a pinch, so the buttons would only cover the small map there.
        zoomControl: !window.matchMedia("(max-width: 639px)").matches,
        // Ours enlarges the pins' details along with the map; Google's would leave them behind.
        fullscreenControl: false,
      });
      setLoaded({
        map,
        Marker: constructorOf<MapsLibrary["AdvancedMarkerElement"]>(markerLibrary.AdvancedMarkerElement),
        Bounds: constructorOf<MapsLibrary["LatLngBounds"]>(coreLibrary.LatLngBounds),
      });
      errorTimer = window.setTimeout(() => {
        if (!cancelled && ref.current?.querySelector(".gm-err-container, .gm-err-message")) setFailed(true);
      }, 800);
    };

    draw().catch(() => {
      if (!cancelled) setFailed(true);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(errorTimer);
      window.gm_authFailure = previousAuthFailure;
      setLoaded(null);
    };
  }, [apiKey, mapId, locale]);

  // The pins, redrawn when the day or what is planned changes.
  useEffect(() => {
    if (!loaded) return;
    const { map, Marker, Bounds } = loaded;
    if (!Marker) return;
    const markers = drawn.map(({ group, element }) => {
      element.type = "button";
      const zIndex = group.pins.some((pin) => pin.kind === "stop") ? 2 : 1;
      const kinds = otherKinds(group);
      // A pin with one kind of thing glows in its color.
      element.className = cn("map-pin", zIndex === 1 && kinds.length === 1 && kinds[0].tone);
      element.setAttribute("aria-label", group.pins.map(nameOf).join(", "));
      element.onclick = () => choose(group);
      const marker = new Marker({
        position: group.position,
        map,
        content: element,
        gmpClickable: true,
        // Zoomed out, the stops' numbers stay readable over the smaller pins around them.
        zIndex,
      });
      // The one being pointed at comes to the front, so its name isn't behind another pin.
      element.onpointerenter = element.onfocus = () => {
        marker.zIndex = 3;
        if (ref.current) placeName(element, ref.current);
      };
      element.onpointerleave = element.onblur = () => { marker.zIndex = zIndex; };
      return marker;
    });

    const frame = framePoints(groups.flatMap((group) => group.pins));
    if (new Set(frame.map((point) => `${point.lat},${point.lng}`)).size > 1 && Bounds) {
      const bounds = new Bounds();
      for (const { lat, lng } of frame) bounds.extend({ lat, lng });
      map.fitBounds(bounds, 48);
    } else if (frame.length > 0) {
      map.setCenter({ lat: frame[0].lat, lng: frame[0].lng });
      map.setZoom(groups.some((group) => group.pins.some((pin) => pin.kind === "stop")) ? ONE_PLACE_ZOOM.stop : ONE_PLACE_ZOOM.other);
    }
    return () => {
      for (const marker of markers) marker.map = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, drawn]);

  const sketch = !apiKey || failed;
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
      {days.length > 1 ? <DayStrip days={days} value={shownDay} onChange={(next) => { setDay(next); setOpenKey(null); }} /> : null}
      <div ref={setFrame} className={cn("relative", full && "bg-background")}>
        {sketch ? (
          <Sketch groups={groups} missingKey={!apiKey} nameOf={nameOf} choose={(group, pin) => { setSketchPin(pin); choose(group); }} className={className} />
        ) : (
          <div
            ref={ref}
            className={cn("h-64 w-full overflow-hidden rounded-3xl bg-secondary shadow-soft ring-1 ring-foreground/[0.05] sm:h-[480px]", className, full && "h-full! rounded-none!")}
          />
        )}
        {/* iPhones can't show a part of a page in full screen. */}
        {!sketch && loaded && document.fullscreenEnabled ? (
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={full ? t("view.exitFullScreen") : t("view.fullScreen")}
            onClick={() => void (full ? document.exitFullscreen() : frame?.requestFullscreen())?.catch(() => {})}
            className="absolute top-2.5 right-2.5 z-[5] bg-card shadow-soft hover:bg-card dark:bg-card dark:hover:bg-card"
          >
            {full ? <Minimize /> : <Maximize />}
          </Button>
        ) : null}
        {open ? (
          <PinDetails
            key={open.key}
            group={open}
            pin={drawn.find(({ group }) => group === open)?.element ?? sketchPin}
            map={sketch ? null : (loaded?.map ?? null)}
            menuContainer={full ? frame : null}
            close={() => setOpenKey(null)}
          />
        ) : null}
      </div>
      {sketch && pins.length > 0 ? (
        <p className="text-sm text-muted-foreground">{apiKey ? t("view.sketchFailed") : t("view.sketchNoKey")}</p>
      ) : null}
      {drawn.map(({ group, element }) => createPortal(<MarkerContent group={group} />, element, group.key))}
    </div>
  );
}

function DayStrip({ days, value, onChange }: { days: string[]; value: string | null; onChange: (day: string | null) => void }) {
  const t = useT("map");
  const locale = useLocale();
  const weekdays = weekdayNames(locale);
  const [drag] = useState(dragToScroll);
  const chip = (day: string | null, label: string) => (
    <button
      key={day ?? "all"}
      type="button"
      aria-pressed={day === value}
      onClick={(event) => {
        onChange(day);
        // Brings the days on either side of it into view.
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        event.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: still ? "auto" : "smooth" });
      }}
      className={cn(
        "h-9 shrink-0 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-4 focus-visible:ring-ring/30 sm:h-8",
        day === value ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground shadow-soft ring-1 ring-foreground/[0.05] hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
  return (
    // A finger swipes it and a mouse drags it. The faded edges hint at more days.
    <div
      {...drag}
      role="group"
      aria-label={t("pins.oneDay")}
      className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto overscroll-x-contain px-4 py-1 select-none [mask-image:linear-gradient(to_right,transparent,black_1rem,black_calc(100%-1rem),transparent)] data-dragging:cursor-grabbing data-dragging:*:cursor-grabbing"
    >
      {chip(null, t("pins.allDays"))}
      {days.map((day, index) => {
        const date = new Date(`${day}T00:00:00Z`);
        // The month only where it starts, to keep the strip short.
        const newMonth = day.slice(0, 7) !== days[index - 1]?.slice(0, 7);
        return chip(day, `${weekdays[dayOfWeek(date, locale)]} ${newMonth ? formatDayRange(date, date, locale) : date.getUTCDate()}`);
      })}
    </div>
  );
}

/** How far the details stay from the map's edges, clear of Google's logo below. */
const DETAILS_EDGE = { side: 12, top: 12, bottom: 32 };
/** From a pin's middle to its details, past its rounded top or the tip below it. */
const PIN_REACH = { up: 32, down: 37 };
/** How near its corners the tail may sit. */
const TAIL_INSET = 20;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

/**
 * Keeps the details right above their pin on wider screens, or below it where there's more room, and has them
 * follow it as the map moves. When they fit on neither side, the map moves just enough.
 */
function useByPin(pin: HTMLElement | null, map: LoadedMap["map"] | null) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const card = ref.current;
    const frame = card?.parentElement;
    if (!card || !frame) return;
    const wide = window.matchMedia("(min-width: 640px)");
    let placed: { left: number; top: number; size: string } | null = null;
    let next = 0;
    let last = "";
    let still = 0;

    const follow = () => {
      next = requestAnimationFrame(follow);
      if (!wide.matches) {
        // Phones keep them at the bottom of the map, where the styles put them.
        placed = null;
        card.style.translate = card.style.visibility = "";
        return;
      }
      // Google can take a pin away while it's out of view.
      const shown = Boolean(pin?.isConnected && pin.offsetWidth);
      card.style.visibility = shown ? "" : "hidden";
      if (!pin || !shown) return;

      const [at, box] = [pin.getBoundingClientRect(), frame.getBoundingClientRect()];
      const x = at.left + at.width / 2 - box.left;
      // From its foot, which stays put while the pin grows.
      const y = at.bottom - pin.offsetHeight / 2 - box.top;

      // Placed once, then moved along with the pin. When the map's size changes they're placed again, once Google
      // has finished moving the pin.
      const size = `${box.width}x${box.height}`;
      const spot = `${size} ${Math.round(x)} ${Math.round(y)}`;
      still = spot === last ? still + 1 : 0;
      last = spot;
      if (!placed || (placed.size !== size && still > 10)) {
        const [width, height] = [card.offsetWidth, card.offsetHeight];
        const { side, top, bottom } = DETAILS_EDGE;
        const missingAbove = Math.max(top + height + PIN_REACH.up - y, 0);
        const missingBelow = Math.max(y + PIN_REACH.down + height + bottom - box.height, 0);
        const above = missingAbove <= missingBelow;
        const panY = above ? -missingAbove : missingBelow;
        const insideX = clamp(x, side + TAIL_INSET, box.width - side - TAIL_INSET);
        const left = clamp(insideX - width / 2, side, box.width - side - width);
        placed = {
          left: left - insideX,
          // The sketch can't move, so there they cover the pin a little instead.
          top: (above ? -PIN_REACH.up - height : PIN_REACH.down) - (map ? 0 : panY),
          size,
        };
        card.dataset.side = above ? "above" : "below";
        card.style.setProperty("--tail", `${Math.round(clamp(insideX - left, TAIL_INSET, width - TAIL_INSET))}px`);
        if (map && (x !== insideX || panY)) map.panBy(Math.round(x - insideX), Math.round(panY));
      }
      const translate = `${Math.round(x + placed.left)}px ${Math.round(y + placed.top)}px`;
      if (card.style.translate !== translate) card.style.translate = translate;
    };
    follow();
    return () => cancelAnimationFrame(next);
  }, [pin, map]);
  return ref;
}

/** What is at the tapped pin: right by it, or on phones over the bottom of the map. Google's logo has to stay in view. */
function PinDetails({
  group,
  pin: element,
  map,
  menuContainer,
  close,
}: {
  group: PinGroup;
  pin: HTMLElement | null;
  map: LoadedMap["map"] | null;
  menuContainer: HTMLElement | null;
  close: () => void;
}) {
  const t = useT("map");
  const ref = useByPin(element, map);
  return (
    // Cut off at the map's edge, so they leave the map together with their pin.
    <div className="pointer-events-none absolute inset-0 z-10 sm:overflow-clip sm:rounded-3xl">
      <div
        ref={ref}
        role="status"
        className="group/details pointer-events-auto absolute inset-x-2 bottom-8 flex max-h-[calc(100%-2.75rem)] animate-fade-up flex-col rounded-2xl bg-card shadow-lift ring-1 ring-foreground/[0.08] sm:inset-auto sm:top-0 sm:left-0 sm:max-h-[min(20rem,calc(100%-6.5rem))] sm:w-80 sm:animate-fade-in"
      >
        <span
          aria-hidden
          className="absolute left-(--tail) hidden size-3.5 -translate-x-1/2 rotate-45 rounded-[3px] bg-card group-data-[side=above]/details:-bottom-1.5 group-data-[side=below]/details:-top-1.5 sm:block"
        />
        <div className="relative min-h-0 overflow-y-auto rounded-2xl p-3.5">
          <ul className="grid gap-4">
            {group.pins.map((pin, index) => (
              <li key={pin.id} className="grid min-w-0 gap-2.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold", pin.kind === "stop" ? "bg-primary text-primary-foreground" : pin.tone)}>
                    {pin.kind === "stop" ? pin.number : <KindIcon kind={pin.icon} className="size-4.5 text-[var(--tone-icon)]" />}
                  </span>
                  <p className="min-w-0 flex-1 font-heading text-[0.9375rem] leading-snug font-semibold [overflow-wrap:anywhere]"><bdi>{pin.label}</bdi></p>
                  <span className="-me-1.5 flex shrink-0 items-center self-start">
                    <DirectionsButton places={[{ place: { name: pin.label, lat: pin.lat, lng: pin.lng, placeId: pin.placeId } }]} menuContainer={menuContainer} />
                    {index === 0 ? (
                      <Button type="button" variant="ghost" size="icon-sm" aria-label={t("pins.close")} onClick={close}>
                        <X />
                      </Button>
                    ) : null}
                  </span>
                </div>
                {pin.times.length > 0 ? (
                  <ul className="grid divide-y divide-foreground/[0.07] rounded-xl bg-surface px-3 text-sm">
                    {pin.times.map((time) => (
                      <PinTimeRow key={`${time.title}${time.way}${time.day}${time.time}`} time={time} />
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** One time a thing is on: what and which day at the start, the hours at the end. */
function PinTimeRow({ time }: { time: PinTime }) {
  const t = useT("schedule");
  const Way = time.way === "from" ? PlaneTakeoff : PlaneLanding;
  return (
    <li className="flex min-w-0 items-center justify-between gap-3 py-2">
      <span className="grid min-w-0 gap-0.5">
        {time.title ? <span className="font-medium [overflow-wrap:anywhere]"><bdi>{time.title}</bdi></span> : null}
        <span className={cn("flex min-w-0 flex-wrap items-center gap-x-1.5", time.title && "text-muted-foreground")}>
          {time.way ? (
            <>
              <Way className="size-3.5 shrink-0 rtl:-scale-x-100" aria-hidden />
              {time.way === "from" ? t("form.departs") : t("form.arrives")}
              <span aria-hidden>·</span>
            </>
          ) : null}
          <span>{time.day}</span>
        </span>
      </span>
      {time.time ? <span className={cn("shrink-0 whitespace-nowrap tabular-nums", time.title ? "text-base font-semibold" : "text-muted-foreground")}>{time.time}</span> : null}
    </li>
  );
}

/** The pins laid out by their coordinates, for when Google Maps can't be shown. */
function Sketch({
  groups,
  missingKey,
  nameOf,
  choose,
  className,
}: {
  groups: PinGroup[];
  missingKey: boolean;
  nameOf: (pin: MapPin) => string;
  choose: (group: PinGroup, pin: HTMLElement) => void;
  className?: string;
}) {
  const t = useT("map");
  if (groups.length === 0) {
    return (
      <div
        className={cn(
          "grid h-64 place-items-center rounded-3xl bg-secondary px-4 text-center text-sm text-muted-foreground sm:h-[320px]",
          className,
        )}
      >
        {missingKey ? t("view.noKey") : t("view.addOne")}
      </div>
    );
  }

  // Faraway airports stay off the sketch, where they would squeeze everything else into a corner.
  const frame = framePoints(groups.flatMap((group) => group.pins));
  const lats = frame.map((point) => point.lat);
  const lngs = frame.map((point) => point.lng);
  const [minLat, maxLat, minLng, maxLng] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
  const latSpan = Math.max(maxLat - minLat, 0.02);
  const lngSpan = Math.max(maxLng - minLng, 0.02);
  const inFrame = ({ lat, lng }: Point) => lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng;

  return (
    <div className={cn("relative h-64 rounded-3xl bg-secondary shadow-soft ring-1 ring-foreground/[0.05] sm:h-[320px]", className)}>
      {groups.filter((group) => inFrame(group.position)).map((group) => {
        const x = ((group.position.lng - minLng) / lngSpan) * 80 + 10;
        const y = (1 - (group.position.lat - minLat) / latSpan) * 80 + 10;
        const stops = group.pins.filter((pin) => pin.kind === "stop");
        return (
          <button
            key={group.key}
            type="button"
            title={group.pins.map((pin) => pin.label).join(", ")}
            aria-label={group.pins.map(nameOf).join(", ")}
            onClick={(event) => choose(group, event.currentTarget)}
            className={cn(
              "absolute inline-flex max-w-40 -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full bg-card p-1 text-xs font-medium shadow-soft outline-none focus-visible:ring-4 focus-visible:ring-ring/40",
              stops.length > 0 && "z-[1] pe-2.5",
            )}
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <span className={cn("shrink-0", stops.length > 0 && "rounded-full bg-primary px-1.5 py-0.5 text-[0.6875rem] text-primary-foreground")}>
              <PinContent group={group} />
            </span>
            {stops.length > 0 ? <span className="truncate"><bdi>{stops.map((stop) => stop.label).join(", ")}</bdi></span> : null}
          </button>
        );
      })}
    </div>
  );
}
