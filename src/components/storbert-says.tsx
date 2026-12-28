"use client";

import { useEffect, useRef, useState } from "react";
import { Storbert, type StorbertMood } from "@/components/storbert";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

/**
 * Storbert with a speech bubble. His eye follows the pointer, and with more than one line, tapping him makes him
 * flap and say the next. With `settle`, the mood he starts in calms down to idle after a few seconds.
 */
export function StorbertSays({
  lines,
  mood = "idle",
  settle = false,
  className,
}: {
  lines: string[];
  mood?: StorbertMood;
  settle?: boolean;
  className?: string;
}) {
  const t = useT("storbert");
  const [line, setLine] = useState(0);
  const [happy, setHappy] = useState(0);
  const [settled, setSettled] = useState(false);
  const spot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!settle) return;
    const timer = window.setTimeout(() => setSettled(true), 5000);
    return () => window.clearTimeout(timer);
  }, [settle]);

  useEffect(() => {
    if (happy === 0) return;
    const timer = window.setTimeout(() => setHappy(0), 1400);
    return () => window.clearTimeout(timer);
  }, [happy]);

  useEffect(() => {
    let frame = 0;
    const look = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || frame) return;
      const { clientX, clientY } = event;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const box = spot.current?.getBoundingClientRect();
        if (!box) return;
        const x = clientX - (box.left + box.width / 3);
        const y = clientY - (box.top + box.height / 3);
        const far = Math.max(Math.hypot(x, y), 60);
        spot.current?.style.setProperty("--look-x", (x / far).toFixed(2));
        spot.current?.style.setProperty("--look-y", (y / far).toFixed(2));
      });
    };
    window.addEventListener("pointermove", look, { passive: true });
    return () => {
      window.removeEventListener("pointermove", look);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  const face = <Storbert face mood={happy > 0 ? "celebrating" : settled ? "idle" : mood} className="size-16 shadow-soft sm:size-20" />;
  return (
    <div ref={spot} className={cn("flex items-center gap-4", className)}>
      {lines.length > 1 ? (
        <button
          type="button"
          aria-label={t("more")}
          title={t("more")}
          onClick={() => {
            setLine((index) => (index + 1) % lines.length);
            setHappy((count) => count + 1);
          }}
          className="shrink-0 cursor-pointer rounded-[23%] transition-transform duration-300 ease-[var(--ease-spring)] outline-none hover:scale-105 focus-visible:ring-4 focus-visible:ring-ring/40 active:scale-95"
        >
          {face}
        </button>
      ) : (
        face
      )}
      <div className="relative min-w-0 flex-1 rounded-2xl bg-secondary px-4 py-3 text-sm text-secondary-foreground sm:text-base">
        <span className="absolute top-1/2 -start-1.5 size-3 -translate-y-1/2 rotate-45 bg-secondary" aria-hidden />
        <p key={line} aria-live="polite" className="relative animate-fade-in text-pretty">
          {lines[line % lines.length]}
        </p>
      </div>
    </div>
  );
}
