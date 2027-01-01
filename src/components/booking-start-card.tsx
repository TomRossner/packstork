"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";
import { ImportSteps, type BookingContext } from "@/components/booking-import";
import { AnyDocumentButton } from "@/components/file-sorter";
import { FormDialog } from "@/components/form-dialog";
import { Storbert } from "@/components/storbert";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";

/** On a trip without flights or stays: a way to add them from their confirmations. */
export function BookingStartCard({ show, ...context }: BookingContext & { show: boolean }) {
  const t = useT("bookingImport");
  const [open, setOpen] = useState(false);
  // The first booking saved hides the card, but the dialog stays until the others are in too.
  if (!show && !open) return null;
  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] sm:flex-row sm:items-center lg:col-span-6">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Storbert face className="size-14 shrink-0" />
        <div className="grid min-w-0 gap-0.5">
          <h2 className="font-heading text-base font-semibold tracking-tight">{t("start.title")}</h2>
          <p className="text-sm text-pretty text-muted-foreground">{t("start.body")}</p>
        </div>
      </div>
      <div className="grid gap-2">
        <Button type="button" onClick={() => setOpen(true)}>
          <Sparkles />
          {t("start.open")}
        </Button>
        <AnyDocumentButton tripId={context.tripId} variant="outline" />
      </div>
      <FormDialog title={t("start.open")} open={open} onOpenChange={setOpen}>
        <ImportSteps {...context} />
      </FormDialog>
    </section>
  );
}
