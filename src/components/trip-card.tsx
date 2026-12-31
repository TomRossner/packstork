import { ViewTransition } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { FlagStack } from "@/components/country-flag";
import { SeasonArt } from "@/components/season-art";
import { Badge } from "@/components/ui/badge";
import type { Season } from "@/lib/season";
import { cn } from "@/lib/utils";

/** A trip on the Trips page: a seasonal cover with its name, dates, countdown and travelers. */
export function TripCard({
  id,
  name,
  season,
  dates,
  timing,
  live,
  flags,
  flagsLabel,
  note,
  travelers,
  travelerCount,
  index,
}: {
  id: string;
  name: string;
  season: Season;
  dates: string;
  timing: string;
  live: boolean;
  flags: string[];
  flagsLabel: string;
  note?: string | null;
  travelers: { id: string; name: string; imageKey: string | null }[];
  travelerCount: string;
  index: number;
}) {
  return (
    <Link
      href={`/trips/${id}`}
      style={{ "--i": index } as React.CSSProperties}
      className="group lift stagger flex animate-fade-up flex-col overflow-hidden rounded-[1.75rem] bg-card shadow-soft ring-1 ring-foreground/[0.05] outline-none focus-visible:ring-4 focus-visible:ring-ring/30"
    >
      <ViewTransition name={`trip-cover-${id}`} share="auto" default="none">
        <div data-season={season} className="atmo-hero relative isolate h-36 overflow-hidden">
          <SeasonArt
            season={season}
            animated={false}
            className="absolute inset-0 -z-10 h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="flex items-start justify-between gap-2 p-4">
            {flags.length > 0 ? <FlagStack codes={flags} label={flagsLabel} size="sm" /> : <span />}
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                live ? "bg-cta text-cta-foreground" : "glass text-foreground",
              )}
            >
              {live ? <span className="size-1.5 animate-pulse rounded-full bg-cta-foreground" aria-hidden /> : null}
              {timing}
            </span>
          </div>
        </div>
      </ViewTransition>
      <div className="flex flex-1 flex-col gap-2 p-4 pt-3.5">
        <h3 className="font-heading text-lg leading-snug font-semibold tracking-tight break-words"><bdi>{name}</bdi></h3>
        <p className="text-sm text-muted-foreground">{dates}</p>
        {note ? <p className="line-clamp-2 text-sm text-pretty text-foreground/75"><bdi>{note}</bdi></p> : null}
        <div className="mt-auto flex items-center gap-2 pt-2">
          <span className="flex -space-x-1.5 rtl:space-x-reverse">
            {travelers.map((traveler) => (
              <Avatar
                key={traveler.id}
                name={traveler.name}
                userId={traveler.id}
                imageKey={traveler.imageKey}
                size="sm"
                className="size-7 ring-2 ring-card"
              />
            ))}
          </span>
          <span className="text-xs text-muted-foreground">{travelerCount}</span>
        </div>
      </div>
    </Link>
  );
}

/** A trip in one line, with its season's scene fading in behind it: on the profile, and for past trips on the Trips page. */
export function TripRow({
  id,
  name,
  role,
  season,
  dates,
  flags,
  flagsLabel,
  morph = false,
  className,
  style,
}: {
  id: string;
  name: string;
  /** What the viewer is on this trip, such as "Admin". */
  role: string;
  season: Season;
  dates: string;
  flags: string[];
  flagsLabel: string;
  /** Lets the scene grow into the trip's banner when it's opened. For one list per page. */
  morph?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  // The scene is on the end side, fading out towards the text.
  const scene = (
    <span
      data-season={season}
      aria-hidden
      className="atmo-hero pointer-events-none absolute inset-y-0 end-0 -z-10 w-3/5 [mask-image:linear-gradient(to_left,black_25%,transparent)] sm:w-2/5 rtl:[mask-image:linear-gradient(to_right,black_25%,transparent)]"
    >
      <SeasonArt
        season={season}
        animated={false}
        sun={false}
        className="absolute inset-0 h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
      />
    </span>
  );
  return (
    <Link
      href={`/trips/${id}`}
      style={style}
      className={cn(
        "group relative isolate flex h-full items-center gap-3 overflow-hidden rounded-2xl bg-surface px-3.5 py-3 text-sm outline-none transition-colors hover:bg-secondary focus-visible:ring-4 focus-visible:ring-ring/30",
        className,
      )}
    >
      {morph ? (
        <ViewTransition name={`trip-cover-${id}`} share="auto" default="none">
          {scene}
        </ViewTransition>
      ) : (
        scene
      )}
      {/* Everything to read sits on the start side, clear of the scene. */}
      <span className="grid min-w-0 flex-1 justify-items-start gap-1">
        {/* The role goes with the name, so it's in the same place however long the dates are. */}
        <span className="flex max-w-full items-start gap-2">
          <span className="min-w-0 font-heading leading-6 font-semibold [overflow-wrap:anywhere]"><bdi>{name}</bdi></span>
          <Badge variant="secondary" className="shrink-0">{role}</Badge>
        </span>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {flags.length > 0 ? <FlagStack codes={flags} label={flagsLabel} size="sm" /> : null}
          <span className="whitespace-nowrap text-sm text-muted-foreground">{dates}</span>
        </span>
      </span>
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-card/85 text-muted-foreground shadow-soft transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
        <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
      </span>
    </Link>
  );
}
