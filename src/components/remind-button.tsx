"use client";

import { BellRing } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { remindToPay } from "@/lib/actions/households";

/** Nudges someone who owes the viewer, once a day. `reminded` says when that last happened. */
export function RemindButton({ tripId, debtor, reminded }: { tripId: string; debtor: { id: string; name: string }; reminded: string | null }) {
  const t = useT("households");
  const tCommon = useT("common");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (reminded) {
    return (
      <span role="status" className="text-xs text-muted-foreground">
        {reminded}
      </span>
    );
  }
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="shrink-0 rounded-full bg-card"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(null);
            try {
              // The page comes back with when they were reminded, in place of this button.
              const result = await remindToPay(tripId, debtor.id);
              if (result.error) setError(result.error);
            } catch {
              setError(tCommon("error.generic"));
            }
          })
        }
      >
        <BellRing />
        {t("remind.button", { name: debtor.name })}
      </Button>
      {error ? (
        <span role="alert" className="basis-full text-end text-xs text-destructive">
          {error}
        </span>
      ) : null}
    </>
  );
}
