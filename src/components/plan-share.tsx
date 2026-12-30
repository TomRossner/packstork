"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Link2, RefreshCw } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { letVotersJoin, sharePlan, stopSharingPlan } from "@/lib/actions/plan-votes";

type Result = { error?: string; ok?: boolean };

/** Runs an action and keeps what went wrong, for a button. */
function useAction() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const run = (action: () => Promise<Result>) =>
    startTransition(async () => {
      setError((await action()).error ?? null);
    });
  return { run, pending, error: error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null };
}

/** The link to the voting page, with its buttons, or the button that makes one. */
export function PlanShareLink({ planId, url }: { planId: string; url: string | null }) {
  const t = useT("votes");
  const tCommon = useT("common");
  const [copied, setCopied] = useState(false);
  const { run, pending, error } = useAction();

  if (!url) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] justify-items-start gap-3">
        <p className="text-xs text-pretty text-muted-foreground">{t("link.seen")}</p>
        <Button type="button" className="h-auto min-h-11 w-full py-2 whitespace-normal sm:min-h-10 sm:w-fit" disabled={pending} onClick={() => run(() => sharePlan(planId))}>
          <Link2 />
          {t("link.turnOn")}
        </Button>
        {error}
      </div>
    );
  }
  return (
    <div className="grid gap-3">
      <input
        readOnly
        value={url}
        dir="ltr"
        aria-label={t("link.title")}
        className="h-9 w-full min-w-0 rounded-lg border border-input bg-background px-2 text-sm"
        onFocus={(event) => event.currentTarget.select()}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          className="flex-1 sm:flex-none"
          onClick={() => {
            void navigator.clipboard.writeText(url).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            });
          }}
        >
          {copied ? <Check /> : <Copy />}
          {copied ? tCommon("copied") : t("link.copy")}
        </Button>
        <Button
          nativeButton={false}
          variant="outline"
          className="flex-1 sm:flex-none"
          render={<a href={`https://wa.me/?text=${encodeURIComponent(t("link.message", { url }))}`} target="_blank" rel="noreferrer" />}
        >
          <img src="/whatsapp.png" alt="" className="size-5 rounded-full" />
          WhatsApp
        </Button>
        <Button type="button" variant="ghost" className="w-full sm:w-auto" disabled={pending} onClick={() => run(() => sharePlan(planId))}>
          <RefreshCw />
          {t("link.reset")}
        </Button>
        <Button type="button" variant="ghost" className="w-full sm:w-auto" disabled={pending} onClick={() => run(() => stopSharingPlan(planId))}>
          {t("link.turnOff")}
        </Button>
      </div>
      <p className="text-xs text-pretty text-muted-foreground">
        {t("link.seen")} {t("link.resetHint")}
      </p>
      {error}
    </div>
  );
}

/** Asks a new trip's owner whether the people who voted may join it. */
export function LetVotersJoin({
  planId,
  allowed,
  url,
  askAgain = false,
}: {
  planId: string;
  allowed: boolean | null;
  /** The voting page, to send to the people who voted. */
  url?: string | null;
  /** Offer it even after "Not now", as the plan's own page does. */
  askAgain?: boolean;
}) {
  const t = useT("votes");
  const router = useRouter();
  const { run, pending, error } = useAction();
  const allow = async () => {
    const result = await letVotersJoin(planId, true);
    // From the trip, go where the link is, since guests only hear about it if it's sent again.
    if (!result.error && !askAgain) router.push(`/trips/plan/${planId}`);
    return result;
  };
  if (allowed) {
    return (
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="flex items-center gap-2">
          <Check className="size-4 text-primary" aria-hidden />
          {t("invite.on")}
        </span>
        {url ? <CopyButton value={url} label={t("link.copy")} /> : null}
        <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => run(() => letVotersJoin(planId, false))}>
          {t("invite.stop")}
        </Button>
        {error}
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" size="sm" disabled={pending} onClick={() => run(allow)}>
        {t("invite.allow")}
      </Button>
      {askAgain ? null : (
        <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => run(() => letVotersJoin(planId, false))}>
          {t("invite.notNow")}
        </Button>
      )}
      {error}
    </div>
  );
}
