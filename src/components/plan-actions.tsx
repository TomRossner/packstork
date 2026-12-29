"use client";

import { Loader2, RotateCcw } from "lucide-react";
import { PlaneTakeoff } from "@/components/icons/planes";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Storbert } from "@/components/storbert";
import { DeleteDialog } from "@/components/delete-dialog";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { createTripFromPlan, retryPlan } from "@/lib/actions/planner";

/** Reloads the plan page every few seconds while the planner is still working. */
export function PlanPoller() {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setInterval(() => router.refresh(), 2000);
    return () => window.clearInterval(timer);
  }, [router]);
  return null;
}

export function CreateTripFromPlanButton({ planId, index }: { planId: string; index: number }) {
  const t = useT("planner");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="grid gap-1.5">
      <Button
        variant="cta"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setError(null);
            // On success the action redirects to the new trip.
            const result = await createTripFromPlan(planId, index);
            if (result && "error" in result) setError(result.error);
          })
        }
      >
        {pending ? <Loader2 className="animate-spin" /> : <PlaneTakeoff />}
        {pending ? t("plan.creating") : t("plan.create")}
      </Button>
      {pending ? <Storbert face mood="celebrating" className="size-16 animate-fade-in justify-self-center" /> : null}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function RetryPlanButton({ planId, confirmMessage }: { planId: string; /** Asked first, when planning again would clear votes. */ confirmMessage?: string }) {
  const t = useT("planner");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const retry = () =>
    startTransition(async () => {
      setError(null);
      const result = await retryPlan(planId);
      if ("error" in result) setError(result.error ?? null);
      else router.refresh();
    });
  return (
    <div className="grid justify-items-start gap-1.5">
      <Button variant="outline" size="sm" disabled={pending} onClick={() => (confirmMessage ? setAsking(true) : retry())}>
        {pending ? <Loader2 className="animate-spin" /> : <RotateCcw />}
        {pending ? t("plan.retrying") : t("plan.retry")}
      </Button>
      {confirmMessage ? (
        <DeleteDialog
          open={asking}
          onOpenChange={setAsking}
          message={confirmMessage}
          confirmLabel={t("plan.retry")}
          onConfirm={() => {
            setAsking(false);
            retry();
          }}
        />
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
