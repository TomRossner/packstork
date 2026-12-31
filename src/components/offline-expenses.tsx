"use client";

import { CircleCheck, TriangleAlert, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLocale, useT } from "@/i18n/client";
import { readOfflineExpenses, removeOfflineExpense, type OfflineExpense } from "@/lib/offline-cache";
import { formatMoney } from "@/lib/utils";

type Failed = { expense: OfflineExpense; error: string };

/** Sends what is waiting, one by one. Whatever the server can't take comes back with the reason. */
async function sendAll(userId: string) {
  let sent = 0;
  const failed: Failed[] = [];
  for (const expense of await readOfflineExpenses(userId)) {
    const response = await fetch("/api/offline/expenses", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(expense),
    });
    if (response.ok) {
      await removeOfflineExpense(userId, expense.id);
      sent += 1;
    } else if (response.status === 422) {
      failed.push({ expense, error: ((await response.json()) as { error: string }).error });
    } else break;
  }
  return { sent, failed };
}

/** Sends the expenses added on the offline page once the app is open with a connection, and says how that went. */
export function OfflineExpenses({ userId }: { userId: string }) {
  const t = useT("offlineExpenses");
  const locale = useLocale();
  const router = useRouter();
  const [sent, setSent] = useState(0);
  const [failed, setFailed] = useState<Failed[]>([]);

  useEffect(() => {
    let busy = false;
    const run = async () => {
      if (busy) return;
      busy = true;
      try {
        // One tab at a time, so the list isn't changed from two sides.
        const result = navigator.locks ? await navigator.locks.request("offline-expenses", () => sendAll(userId)) : await sendAll(userId);
        setFailed(result.failed);
        if (result.sent > 0) {
          setSent((count) => count + result.sent);
          router.refresh();
        }
      } catch {
        // Still no connection. The next page or the "online" event tries again.
      } finally {
        busy = false;
      }
    };
    const onOnline = () => void run();
    onOnline();
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [userId, router]);

  if (sent === 0 && failed.length === 0) return null;
  return (
    <div className="mb-4 grid gap-2" role="status">
      {sent > 0 ? (
        <div className="tone-green flex items-center gap-2.5 rounded-2xl py-2 ps-4 pe-2 text-sm font-medium">
          <CircleCheck className="size-4 shrink-0 text-[var(--tone-icon)]" aria-hidden />
          <p className="min-w-0 flex-1">{t("sent", { count: sent })}</p>
          <Button type="button" size="icon-sm" variant="ghost" aria-label={t("dismiss")} onClick={() => setSent(0)}>
            <X />
          </Button>
        </div>
      ) : null}
      {failed.map(({ expense, error }) => (
        <div key={expense.id} className="tone-amber flex items-start gap-2.5 rounded-2xl py-2 ps-4 pe-2 text-sm">
          <TriangleAlert className="mt-1.5 size-4 shrink-0 text-[var(--tone-icon)]" aria-hidden />
          <div className="min-w-0 flex-1 py-1 [overflow-wrap:anywhere]">
            <p className="font-medium">
              {t.rich("failed", { title: <bdi>{expense.title}</bdi>, amount: <bdi>{formatMoney(Number(expense.amount), expense.currency, locale)}</bdi> })}
            </p>
            <p>{error}</p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="shrink-0"
            onClick={() => {
              void removeOfflineExpense(userId, expense.id);
              setFailed((current) => current.filter((one) => one.expense.id !== expense.id));
            }}
          >
            {t("discard")}
          </Button>
        </div>
      ))}
    </div>
  );
}
