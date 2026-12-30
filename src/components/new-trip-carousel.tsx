"use client";

import { NotebookPen } from "lucide-react";
import { StorbertIcon } from "@/components/storbert";
import { useT } from "@/i18n/client";
import { useCarousel } from "@/lib/use-carousel";
import { cn } from "@/lib/utils";

/**
 * The two ways to start a trip, one at a time: let Storbert plan it, or fill it in yourself. Both forms
 * stay on the page, so switching between them keeps what was typed.
 */
export function NewTripCarousel({ planner, manual }: { planner: React.ReactNode; manual: React.ReactNode }) {
  const t = useT("planner");
  const ways = [
    { icon: StorbertIcon, title: t("entry.title"), short: t("entry.titleShort"), slide: planner },
    { icon: NotebookPen, title: t("entry.manual"), short: t("entry.manualShort"), slide: manual },
  ];
  const { current, go, onKeyDown, swipe, slideClass } = useCarousel(ways.length, "way-tab");

  return (
    <section aria-roledescription="carousel" aria-label={t("entry.choose")} className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div
        onKeyDown={onKeyDown}
        role="tablist"
        aria-label={t("entry.choose")}
        className="grid grid-cols-2 gap-1 rounded-full bg-secondary p-1 ring-1 ring-foreground/[0.04]"
      >
        {ways.map(({ icon: Icon, title, short }, index) => (
          <button
            key={index}
            type="button"
            role="tab"
            id={`way-tab-${index}`}
            aria-selected={index === current}
            aria-controls={`way-slide-${index}`}
            tabIndex={index === current ? 0 : -1}
            onClick={() => go(index)}
            className={cn(
              "flex h-11 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-1.5 text-sm font-medium whitespace-nowrap transition-[background-color,color,box-shadow] duration-200 outline-none focus-visible:ring-4 focus-visible:ring-ring/30 sm:gap-2 sm:px-4",
              index === current ? "bg-card text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className={cn("shrink-0", Icon === StorbertIcon ? "size-7" : "size-4", index === current && "text-primary")} />
            {/* The full wording needs two lines on phones. */}
            <span className="sm:hidden">{short}</span>
            <span className="max-sm:hidden">{title}</span>
          </button>
        ))}
      </div>

      {/* The clip leaves room at the sides for the cards' shadows. */}
      <div className="-mx-4 touch-pan-y overflow-x-clip px-4" {...swipe}>
        {ways.map(({ slide }, index) => (
          <div
            key={index}
            id={`way-slide-${index}`}
            role="tabpanel"
            aria-labelledby={`way-tab-${index}`}
            hidden={index !== current}
            className={slideClass}
          >
            {slide}
          </div>
        ))}
      </div>
    </section>
  );
}
