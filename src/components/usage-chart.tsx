"use client";

import { useState } from "react";
import { niceMax } from "@/lib/usage-periods";
import { cn } from "@/lib/utils";

/** One count over time as columns. Hover, tap or use the arrow keys to read one; the table below holds them all. */
export function UsageChart({ title, note, unit, labels, values }: { title: string; note: string; unit: string; labels: string[]; values: number[] }) {
  const [active, setActive] = useState<number | null>(null);
  const top = niceMax(Math.max(...values));
  const last = values.length - 1;
  const share = active === null ? 0 : (active + 0.5) / values.length;
  const quiet = values.every((value) => value === 0);
  return (
    <figure className="grid min-w-0 content-start gap-4 rounded-2xl bg-card p-4 shadow-soft ring-1 ring-foreground/[0.05] sm:p-5">
      <figcaption className="grid gap-0.5">
        <span className="font-heading font-semibold">{title}</span>
        <span className="text-xs text-muted-foreground">{note}</span>
      </figcaption>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-1.5 text-xs text-muted-foreground tabular-nums">
        <div className="flex h-36 flex-col justify-between text-end leading-none" aria-hidden>
          <span className="-translate-y-1/2">{top}</span>
          <span>{top / 2}</span>
          <span className="translate-y-1/2">0</span>
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label={title}
          aria-orientation="horizontal"
          aria-readonly
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={active ?? last}
          aria-valuetext={`${labels[active ?? last]}: ${values[active ?? last]} ${unit}`}
          className="relative h-36 rounded-sm outline-none focus-visible:ring-4 focus-visible:ring-ring/30"
          onKeyDown={(event) => {
            const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
            if (event.key === "Home") setActive(0);
            else if (event.key === "End") setActive(last);
            else if (step) setActive((index) => Math.min(last, Math.max(0, (index ?? last) + (index === null ? 0 : step))));
            else return;
            event.preventDefault();
          }}
          onBlur={() => setActive(null)}
          onPointerLeave={(event) => event.pointerType === "mouse" && setActive(null)}
        >
          {["top-0", "top-1/2", "bottom-0"].map((place) => (
            <div key={place} className={cn("absolute inset-x-0 h-px bg-border", place)} aria-hidden />
          ))}
          <div className="absolute inset-0 flex">
            {values.map((value, index) => (
              <div
                key={index}
                className="flex h-full min-w-0 flex-1 items-end justify-center px-px"
                onPointerEnter={() => setActive(index)}
                onPointerDown={() => setActive(index)}
              >
                <div
                  className={cn("w-full max-w-6 rounded-t-[4px] bg-primary transition-opacity", active !== null && active !== index && "opacity-40")}
                  style={{ height: value === 0 ? 0 : `max(2px, ${(value / top) * 100}%)` }}
                />
              </div>
            ))}
          </div>
          {quiet ? <p className="absolute inset-0 grid place-items-center text-sm">Nothing yet</p> : null}
          {active !== null ? (
            <div
              className="pointer-events-none absolute bottom-full z-10 mb-1 rounded-lg bg-foreground px-2.5 py-1.5 whitespace-nowrap text-background shadow-soft"
              style={{ left: `${share * 100}%`, transform: `translateX(-${share * 100}%)` }}
              aria-hidden
            >
              <span className="font-semibold">{values[active]}</span> {unit} · {labels[active]}
            </div>
          ) : null}
        </div>
        <div className="col-start-2 flex justify-between" aria-hidden>
          <span>{labels[0]}</span>
          <span>{labels[last]}</span>
        </div>
      </div>
      <details className="text-sm">
        <summary className="w-fit cursor-pointer text-xs text-muted-foreground hover:text-foreground">Show as a table</summary>
        <div className="mt-2 max-h-56 overflow-y-auto">
          <table className="w-full text-start tabular-nums">
            <tbody>
              {values.map((value, index) => (
                <tr key={index} className="border-t">
                  <th scope="row" className="py-1 text-start font-normal text-muted-foreground">
                    {labels[index]}
                  </th>
                  <td className="py-1 text-end">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
