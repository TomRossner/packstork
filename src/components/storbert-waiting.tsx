"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Storbert } from "@/components/storbert";
import { useT } from "@/i18n/client";

/** How long a page may take before Storbert shows up, and when to give up waiting for one that never opens. */
const SHOW_AFTER = 500;
const GIVE_UP_AFTER = 15_000;

/**
 * Storbert, searching, while a page someone opened takes a while. The page they were on stays until the new one is
 * ready. A loading.tsx would blank it and hold even quick pages back, so there is none.
 */
export function StorbertWaiting() {
  const t = useT("storbert");
  const pathname = usePathname();
  // The page that was left: once the address differs from it, the wait is over.
  const [leaving, setLeaving] = useState<string | null>(null);

  useEffect(() => {
    let show: number | undefined;
    let hide: number | undefined;
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const to = new URL(link.href, location.href);
      if (to.origin !== location.origin || to.pathname === location.pathname || to.pathname.startsWith("/api/")) return;
      const from = location.pathname;
      window.clearTimeout(show);
      window.clearTimeout(hide);
      show = window.setTimeout(() => location.pathname === from && setLeaving(from), SHOW_AFTER);
      hide = window.setTimeout(() => setLeaving(null), GIVE_UP_AFTER);
    };
    // Before the link's own handler, which cancels the browser's navigation.
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  const waiting = leaving !== null && leaving === pathname;
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 grid justify-items-center sm:bottom-8">
      {waiting ? (
        <p className="flex animate-fade-in items-center gap-3 rounded-3xl bg-card py-2 ps-2 pe-5 text-sm font-medium shadow-lift ring-1 ring-foreground/[0.06]">
          <Storbert face mood="searching" className="size-14" />
          {t("loading")}
        </p>
      ) : null}
    </div>
  );
}
