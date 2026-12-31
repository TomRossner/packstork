"use client";

import { useOptimistic, useTransition } from "react";
import { useT } from "@/i18n/client";
import { setTemperatureUnit } from "@/lib/actions/weather";
import { cn } from "@/lib/utils";

/** °C or °F, for every temperature this person sees. Kept with their account. */
export function TemperatureUnit({ fahrenheit }: { fahrenheit: boolean }) {
  const t = useT("weather");
  const [shown, setShown] = useOptimistic(fahrenheit);
  const [, startTransition] = useTransition();
  return (
    <div role="radiogroup" aria-label={t("unit")} className="grid grid-cols-2 gap-1 rounded-full bg-secondary/70 p-1">
      {[false, true].map((value) => (
        <button
          key={String(value)}
          type="button"
          role="radio"
          aria-checked={shown === value}
          onClick={() =>
            startTransition(async () => {
              setShown(value);
              await setTemperatureUnit(value);
            })
          }
          className={cn(
            "h-8 rounded-full px-3 text-sm font-medium outline-none transition-all duration-200 focus-visible:ring-3 focus-visible:ring-ring/50",
            shown === value ? "bg-card text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <span dir="ltr">{value ? "°F" : "°C"}</span>
        </button>
      ))}
    </div>
  );
}
