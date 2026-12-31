"use client";

import { ViewTransition } from "react";
import { usePathname } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { SeasonArt } from "@/components/season-art";
import type { Season } from "@/lib/season";
import { cn } from "@/lib/utils";

/**
 * The trip's banner, in its season's colors. Tall with artwork on the trip's home page, slim on its
 * other sections so the content comes first.
 */
export function TripHero({
  tripId,
  season,
  name,
  dates,
  timing,
  live,
  flags,
  travelers,
  search,
  action,
}: {
  tripId: string;
  season: Season;
  name: string;
  dates: string;
  timing: string;
  live: boolean;
  flags: React.ReactNode;
  travelers: { id: string; name: string; imageKey: string | null }[];
  /** Finds anything on the trip, on every page. */
  search: React.ReactNode;
  action?: React.ReactNode;
}) {
  const pathname = usePathname();
  const home = pathname === `/trips/${tripId}`;
  const shown = travelers.slice(0, 5);
  const pill = cn("inline-flex items-center gap-1.5 rounded-full", home ? "px-3 py-1.5 text-sm" : "px-2.5 py-1 text-xs sm:px-3 sm:py-1.5 sm:text-sm");

  return (
    // Only when it morphs from the trip's card. Without default="none" it also replays on every refresh of the
    // page, such as while Storbert is answering, and is drawn over an open dialog.
    <ViewTransition name={`trip-cover-${tripId}`} share="auto" default="none">
      <section
        className={cn(
          "atmo-hero relative isolate overflow-hidden rounded-[1.75rem] shadow-soft ring-1 ring-foreground/[0.04]",
          home ? "min-h-56 sm:min-h-64" : "min-h-0",
        )}
      >
        <SeasonArt
          season={season}
          className={cn(
            "absolute inset-0 -z-10 h-full w-full",
            home
              ? "opacity-100"
              : "opacity-50 [mask-image:linear-gradient(to_left,black,transparent_80%)] rtl:[mask-image:linear-gradient(to_right,black,transparent_80%)]",
          )}
          sun={home}
        />
        {/* Keeps the title readable over any scenery: the sky color fades in behind the text. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,var(--atmo-from)_0%,color-mix(in_oklch,var(--atmo-from)_50%,transparent)_35%,transparent_60%)]"
        />
        <div className={cn("relative flex flex-col sm:gap-3 sm:p-7", home ? "min-h-56 justify-between gap-3 p-5 sm:min-h-64" : "gap-1.5 px-4 py-3")}>
          {/* Phones: the flags and buttons share the top row, and the name and the search button the one below.
              Wider: all buttons sit beside the flags and the name. Other sections on phones: one line for everything. */}
          <div className={cn("items-start gap-x-3 gap-y-2 sm:grid sm:grid-cols-[minmax(0,1fr)_auto_auto]", home ? "grid grid-cols-[minmax(0,1fr)_auto_auto]" : "flex max-sm:items-center")}>
            {flags ? <div className="col-start-1 row-start-1 flex">{flags}</div> : null}
            {/* Edit and Share live on the trip home; the other sections keep a slim banner. */}
            {home && action ? <div className="col-span-2 col-start-2 row-start-1 flex items-center gap-2 sm:col-span-1 sm:row-span-2">{action}</div> : null}
            <h1
              className={cn(
                "col-span-2 col-start-1 min-w-0 font-heading font-semibold tracking-tight text-balance break-words [text-shadow:0_1px_2px_var(--atmo-from),0_0_18px_var(--atmo-from)] sm:col-span-1 sm:col-start-1",
                home ? "text-3xl sm:text-4xl" : "text-lg leading-tight sm:text-3xl",
              )}
            >
              <bdi>{name}</bdi>
            </h1>
            <div className="col-start-3 flex max-sm:ms-auto sm:row-span-2 sm:row-start-1">{search}</div>
          </div>
          <div className={cn("flex flex-wrap items-center", home ? "gap-2" : "gap-1.5 sm:gap-2")}>
            <span className={cn(pill, "glass font-medium text-foreground shadow-[0_1px_2px_var(--shadow-color-1)]")}>
              <CalendarDays className="size-4 text-atmo-tint" aria-hidden />
              {dates}
            </span>
            <span
              className={cn(
                pill,
                "font-semibold",
                live ? "bg-cta text-cta-foreground shadow-[0_6px_16px_-8px_var(--cta)]" : "glass text-foreground",
              )}
            >
              {live ? (
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-cta-foreground/70" />
                  <span className="relative inline-flex size-2 rounded-full bg-cta-foreground" />
                </span>
              ) : null}
              {timing}
            </span>
            {home && shown.length > 0 ? (
              <span className="ms-auto flex -space-x-2 rtl:space-x-reverse">
                {shown.map((traveler) => (
                  <Avatar
                    key={traveler.id}
                    name={traveler.name}
                    userId={traveler.id}
                    imageKey={traveler.imageKey}
                    size="md"
                    className="size-9 ring-2 ring-card"
                  />
                ))}
                {travelers.length > shown.length ? (
                  <span className="grid size-9 place-items-center rounded-full bg-card text-xs font-semibold ring-2 ring-card">
                    +{travelers.length - shown.length}
                  </span>
                ) : null}
              </span>
            ) : null}
          </div>
        </div>
      </section>
    </ViewTransition>
  );
}
