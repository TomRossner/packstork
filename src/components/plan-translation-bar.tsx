"use client";

import { Languages, Loader2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLocale, useT } from "@/i18n/client";
import type { TranslationBar } from "@/lib/plan-translations";

/**
 * Says which language the plans are shown in, and switches between the translation and the original. Asks for
 * the translation when there is none yet, and shows it once it's ready.
 */
export function PlanTranslationBar({ state, from, canRetry, start }: TranslationBar & { start: () => Promise<{ ok: boolean }> }) {
  const t = useT("planner");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [refused, setRefused] = useState(false);

  const ask = useCallback(async () => {
    const result = await start().catch(() => ({ ok: false }));
    if (result.ok) router.refresh();
    else setRefused(true);
    // `start` is a new function on every render of the page, but always for the same plan.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  useEffect(() => {
    if (state !== "start" || refused) return;
    // Waits a moment, so passing through the page (or React's double run in development) asks only once.
    const timer = window.setTimeout(ask, 50);
    return () => window.clearTimeout(timer);
  }, [state, refused, ask]);

  useEffect(() => {
    if (state !== "working") return;
    const timer = window.setInterval(() => router.refresh(), 3000);
    return () => window.clearInterval(timer);
  }, [state, router]);

  const failed = refused || state === "failed";
  const working = !failed && (state === "start" || state === "working");
  const language = new Intl.DisplayNames([locale], { type: "language" }).of(from) ?? from;
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl bg-secondary/60 px-4 py-2.5 text-sm">
      <p role="status" className="flex min-w-0 flex-1 basis-56 items-center gap-2">
        {working ? <Loader2 className="size-4 shrink-0 animate-spin text-primary" aria-hidden /> : <Languages className="size-4 shrink-0 text-primary" aria-hidden />}
        {failed ? t("translation.failed") : working ? t("translation.working") : t(state === "translated" ? "translation.done" : "translation.original", { language })}
      </p>
      {state === "translated" || state === "original" ? (
        <Button
          size="sm"
          variant="outline"
          nativeButton={false}
          render={<Link href={state === "translated" ? `${pathname}?original=1` : pathname} replace scroll={false} prefetch={false} />}
        >
          {t(state === "translated" ? "translation.showOriginal" : "translation.showTranslation")}
        </Button>
      ) : failed && (canRetry || refused) ? (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setRefused(false);
            void ask();
          }}
        >
          {t("translation.retry")}
        </Button>
      ) : null}
    </div>
  );
}
