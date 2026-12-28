"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { FormDialog } from "@/components/form-dialog";
import { Storbert, StorbertIcon } from "@/components/storbert";
import { AskAssistantForm, AssistantPoller } from "@/components/trip-assistant";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import type { StorbertSection } from "@/lib/storbert-sections";
import { cn } from "@/lib/utils";

const OPEN = "storbert:open";
const SEEN = "storbert:seen";

/** Remembers in this browser which answer was last opened, so its dot goes for whoever has read it. */
function useSeen(key: string, answer: string | null) {
  const seen = useSyncExternalStore(
    (changed) => {
      window.addEventListener(SEEN, changed);
      return () => window.removeEventListener(SEEN, changed);
    },
    () => {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return answer;
      }
    },
    () => answer,
  );
  const markSeen = () => {
    if (!answer) return;
    try {
      window.localStorage.setItem(key, answer);
    } catch {
      // Storage is off: no dot is shown then either.
    }
    window.dispatchEvent(new Event(SEEN));
  };
  return [seen === answer, markSeen] as const;
}

/** Storbert's button beside a section's title, and the panel it opens. `children` are the section's last answers. */
export function StorbertPanel({
  tripId,
  section,
  working,
  answer,
  children,
}: {
  tripId: string;
  section: StorbertSection;
  /** An answer is being written. */
  working: boolean;
  /** The newest answer waiting for someone to decide, by its id. */
  answer: string | null;
  children: React.ReactNode;
}) {
  const t = useT("storbert");
  const tNav = useT("nav");
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  // The button in an empty section opens the same panel, with a first question written.
  useEffect(() => {
    const show = (event: Event) => {
      setQuestion((event as CustomEvent<string>).detail);
      setOpen(true);
    };
    window.addEventListener(OPEN, show);
    return () => window.removeEventListener(OPEN, show);
  }, []);
  const [seen, markSeen] = useSeen(`storbert-seen:${tripId}:${section}`, answer);
  // Also when it arrives while the panel is open.
  useEffect(() => {
    if (open && !seen) markSeen();
  });
  const ready = answer !== null && !seen;
  const status = working ? t("panel.working") : ready ? t("panel.ready") : null;
  return (
    <>
      {working ? <AssistantPoller every={open ? 2000 : 6000} /> : null}
      <button
        type="button"
        aria-haspopup="dialog"
        title={status ?? t("panel.title")}
        onClick={() => {
          setQuestion("");
          setOpen(true);
        }}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-secondary py-1 ps-1 pe-3.5 text-sm sm:pe-3 font-medium text-secondary-foreground ring-1 ring-primary/15 transition-[box-shadow,transform] duration-200 ease-[var(--ease-spring)] outline-none",
          "hover:ring-primary/40 focus-visible:ring-4 focus-visible:ring-ring/40 active:scale-95",
        )}
      >
        <span className="relative">
          {working ? <Storbert face mood="thinking" className="size-9 rounded-full sm:size-7" /> : <StorbertIcon className="size-9 rounded-full sm:size-7" />}
          {ready ? <span className="absolute -end-0.5 -top-0.5 size-3 rounded-full bg-primary ring-2 ring-card" aria-hidden /> : null}
        </span>
        <span className="whitespace-nowrap">{tNav("assistant")}</span>
        {status ? <span className="sr-only">{status}</span> : null}
      </button>
      <FormDialog
        wide
        open={open}
        onOpenChange={setOpen}
        title={`${tNav("assistant")} · ${tNav(section)}`}
        description={t(`sections.${section}.hint`)}
      >
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
          <AskAssistantForm
            tripId={tripId}
            section={section}
            initialText={question}
            examples={[t(`sections.${section}.ask1`), t(`sections.${section}.ask2`), t(`sections.${section}.ask3`)]}
          />
          {children}
          <Link href={`/trips/${tripId}/assistant`} className="w-fit text-sm text-primary hover:underline">
            {t("panel.all")}
          </Link>
        </div>
      </FormDialog>
    </>
  );
}

/** For an empty section: opens its Storbert panel with the section's first question written. */
export function AskStorbertButton({ section }: { section: StorbertSection }) {
  const t = useT("storbert");
  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => window.dispatchEvent(new CustomEvent(OPEN, { detail: t(`sections.${section}.ask1`) }))}
    >
      <Storbert face className="size-6" />
      {t("empty.button")}
    </Button>
  );
}
