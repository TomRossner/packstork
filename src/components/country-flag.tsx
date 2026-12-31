import * as Flags from "country-flag-icons/react/3x2";
import { cn } from "@/lib/utils";

const flags = Flags as Record<string, (typeof Flags)[keyof typeof Flags]>;

// A faint dark line inside the edge, never around it, so white flags like Japan's still show on a white card.
const EDGE = "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-black/10 after:ring-inset";

export function CountryFlag({ code, className }: { code: string; className?: string }) {
  const Flag = flags[code];
  if (!Flag) return null;
  return (
    <span aria-hidden className={cn("relative block h-4 w-6 shrink-0 overflow-hidden rounded-[2px]", EDGE, className)}>
      {/* Drawn a little larger than its frame: many flags have a white base that would show through as a thin
          line where the drawing ends. */}
      <Flag preserveAspectRatio="xMidYMid slice" className="size-full scale-106" />
    </span>
  );
}

// While the row is hovered, the flags pull apart and tilt alternately.
const MOTION = "transition-[margin,rotate] duration-200 ease-out";
const TILT = ["group-hover/flags:-rotate-6", "group-hover/flags:rotate-6"];
const SIZES = {
  default: { overlap: "-ms-2", spread: "-ms-2 group-hover/flags:ms-1.5", flag: "h-6 w-9", badge: "h-6 min-w-9 text-xs" },
  // The row under a trip's name.
  sm: { overlap: "-ms-1.5", spread: "-ms-1.5 group-hover/flags:ms-1", flag: "h-5 w-7.5", badge: "h-5 min-w-7.5 text-[0.6875rem] leading-none" },
};
type FlagSize = keyof typeof SIZES;

function StackedFlag({ code, index, zIndex, size }: { code: string; index: number; zIndex: number; size: FlagSize }) {
  return (
    <span
      className={cn(
        "relative flex",
        MOTION,
        TILT[index % 2],
        index > 0 && SIZES[size].spread,
      )}
      style={{ zIndex }}
    >
      <CountryFlag code={code} className={cn("rounded-[3px]", SIZES[size].flag)} />
    </span>
  );
}

/**
 * A straight, overlapping row of flags. Only the first `max` show; the rest collapse into a "+N" badge.
 * Hovering the row spreads the flags out, tilts them, and shows the collapsed ones.
 */
export function FlagStack({
  codes,
  label,
  max = 4,
  size = "default",
}: {
  codes: string[];
  label: string;
  max?: number;
  size?: FlagSize;
}) {
  if (codes.length === 0) return null;
  // A "+1" badge takes the same room as the flag it would hide.
  const shown = codes.length > max ? codes.slice(0, max - 1) : codes;
  const hidden = codes.slice(shown.length);
  return (
    <span role="img" aria-label={label} title={label} className="group/flags inline-flex h-lh shrink-0 items-center">
      {shown.map((code, index) => (
        <StackedFlag key={code} code={code} index={index} zIndex={codes.length - index} size={size} />
      ))}
      {hidden.length > 0 ? (
        <>
          <span
            className={cn(
              "relative flex group-hover/flags:hidden",
              SIZES[size].overlap,
            )}
            style={{ zIndex: hidden.length }}
          >
            <span
              dir="ltr"
              className={cn(
                "relative flex items-center justify-center rounded-[3px] bg-muted px-1 font-medium text-muted-foreground",
                EDGE,
                SIZES[size].badge,
              )}
            >
              +{hidden.length}
            </span>
          </span>
          {hidden.map((code, index) => (
            <span key={code} className="hidden group-hover/flags:flex">
              <StackedFlag code={code} index={shown.length + index} zIndex={hidden.length - index} size={size} />
            </span>
          ))}
        </>
      ) : null}
    </span>
  );
}
