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
  // Fewer faces on phones, so they fit beside the dates. A "+1" takes the same room as the face it would hide.
  const shownOnPhones = travelers.length > 3 ? 2 : 3;
  const pill = "inline-flex items-center whitespace-nowrap gap-1.5 rounded-full px-2.5 py-1 text-xs sm:px-3 sm:py-1.5 sm:text-sm";
  const more = "place-items-center rounded-full bg-card text-xs font-semibold ring-2 ring-card";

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
          {/* The flags and all the buttons share the top row, with the name below. Other sections on phones: one line for everything. */}
          <div className={cn("items-center gap-x-3 gap-y-2 sm:grid sm:grid-cols-[minmax(0,1fr)_auto]", home ? "grid grid-cols-[minmax(0,1fr)_auto]" : "flex")}>
            {flags ? <div className="col-start-1 row-start-1 flex">{flags}</div> : null}
            {/* Edit, Copy and Share live on the trip home; the other sections keep a slim banner. */}
            <div className={cn("col-start-2 row-start-1 flex items-center gap-1.5 sm:gap-2", !home && "order-last ms-auto")}>
              {home ? action : null}
              {search}
            </div>
            <h1
              className={cn(
                "min-w-0 font-heading font-semibold tracking-tight text-balance break-words [text-shadow:0_1px_2px_var(--atmo-from),0_0_18px_var(--atmo-from)]",
                // Without flags, the name takes their place beside the buttons where there's room.
                flags ? "col-span-2 row-start-2" : "max-sm:col-span-2 max-sm:row-start-2 sm:col-start-1 sm:row-start-1",
                home ? "text-3xl sm:text-4xl" : "text-lg leading-tight sm:text-3xl",
              )}
            >
              <bdi>{name}</bdi>
            </h1>
          </div>
          {/* The dates and days left wrap among themselves, so the travelers always share a line with them. */}
          <div className="flex items-end gap-2 sm:items-center">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 sm:gap-2">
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
            </div>
            {home && shown.length > 0 ? (
              <span className="flex shrink-0 -space-x-2 rtl:space-x-reverse">
                {shown.map((traveler, index) => (
                  <Avatar
                    key={traveler.id}
                    name={traveler.name}
                    userId={traveler.id}
                    imageKey={traveler.imageKey}
                    size="md"
                    className={cn("size-7 text-[0.6875rem] ring-2 ring-card sm:size-9 sm:text-xs", index >= shownOnPhones && "max-sm:hidden")}
                  />
                ))}
                {travelers.length > shownOnPhones ? (
                  <span dir="ltr" className={cn("grid size-7 sm:hidden", more)}>+{travelers.length - shownOnPhones}</span>
                ) : null}
                {travelers.length > shown.length ? (
                  <span dir="ltr" className={cn("hidden size-9 sm:grid", more)}>+{travelers.length - shown.length}</span>
                ) : null}
              </span>
            ) : null}
          </div>
        </div>
      </section>
    </ViewTransition>
  );
}
