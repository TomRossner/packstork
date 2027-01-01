"use client";

import { useSyncExternalStore } from "react";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";

const NOTICE_COOKIE = "packstork-cookie-notice";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function isDismissed() {
  const names = document.cookie.split("; ").map((entry) => entry.split("=")[0]);
  // The old name too: this is asked before cookie-rename.tsx has moved it.
  return names.includes(NOTICE_COOKIE) || names.includes("duffle-cookie-notice");
}

function dismiss() {
  document.cookie = `${NOTICE_COOKIE}=1; path=/; max-age=31536000; samesite=lax`;
  listeners.forEach((listener) => listener());
}

export function CookieNotice() {
  const t = useT("common");
  // Hidden during server render; the browser decides once it can read document.cookie.
  const dismissed = useSyncExternalStore(subscribe, isDismissed, () => true);
  if (dismissed) return null;

  return (
    <div
      role="region"
      aria-label={t("cookies.label")}
      className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-xl flex-col gap-3 rounded-2xl bg-card p-4 text-sm shadow-xl ring-1 ring-foreground/10 sm:flex-row sm:items-center"
    >
      <Cookie className="hidden size-5 shrink-0 text-muted-foreground sm:block" aria-hidden />
      <p className="flex-1 text-muted-foreground">
        {t("cookies.text")}
      </p>
      <Button onClick={dismiss} className="w-full sm:w-auto">
        {t("gotIt")}
      </Button>
    </div>
  );
}
