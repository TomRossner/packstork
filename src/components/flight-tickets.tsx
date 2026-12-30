"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ChevronLeft, ChevronRight, ExternalLink, ScanLine, X } from "lucide-react";
import { useEffect, useState } from "react";
import { StoredImage } from "@/components/stored-image";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

export type FlightTicket = { id: string; title: string; src: string; pdf: boolean; /** Whose it is, or null for the viewer's own. */ owner: string | null };

/** Keeps the screen on while a ticket is open, so it doesn't go dark in the queue. Browsers without it are fine. */
function useScreenOn(on: boolean) {
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let done = false;
    const keep = () => {
      if (document.visibilityState !== "visible") return;
      navigator.wakeLock.request("screen").then(
        (held) => {
          if (done) void held.release();
          else lock = held;
        },
        () => {},
      );
    };
    keep();
    // Leaving the app lets the screen go; coming back takes it again.
    document.addEventListener("visibilitychange", keep);
    return () => {
      done = true;
      document.removeEventListener("visibilitychange", keep);
      void lock?.release();
    };
  }, [on]);
}

/** A flight's tickets as large buttons. A picture opens full screen on white for scanning; a PDF opens in the browser's own viewer. */
export function FlightTickets({ tickets }: { tickets: FlightTicket[] }) {
  const t = useT("today");
  const tCommon = useT("common");
  const pictures = tickets.filter((ticket) => !ticket.pdf);
  const [openId, setOpenId] = useState<string | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const at = pictures.findIndex((ticket) => ticket.id === openId);
  const shown = at < 0 ? null : pictures[at];
  useScreenOn(shown !== null);
  const show = (id: string | null) => {
    setZoomed(false);
    setOpenId(id);
  };
  if (tickets.length === 0) return null;

  const buttonClass =
    "flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-2xl bg-primary px-4 py-3 text-start text-primary-foreground transition-transform outline-none active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-ring/40";
  const roundClass = "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-neutral-100 text-neutral-900 outline-none focus-visible:ring-4 focus-visible:ring-neutral-400 disabled:invisible";
  const label = (ticket: FlightTicket) => (
    <span className="grid min-w-0 flex-1">
      <span className="truncate font-semibold">{ticket.owner ? <bdi>{ticket.owner}</bdi> : t("yourTicket")}</span>
      {/* relative, so the hidden words after a long title are cut off with it instead of widening the page */}
      <span className="relative truncate text-sm opacity-85">
        {ticket.pdf ? "PDF · " : null}
        <bdi>{ticket.title}</bdi>
        {ticket.pdf ? <span className="sr-only"> ({t("newTab")})</span> : null}
      </span>
    </span>
  );

  return (
    <>
      <ul className="grid gap-2 sm:grid-cols-2">
        {tickets.map((ticket) => (
          <li key={ticket.id} className="min-w-0">
            {ticket.pdf ? (
              <a href={ticket.src} target="_blank" rel="noopener noreferrer" className={buttonClass}>
                <ScanLine className="size-6 shrink-0" aria-hidden />
                {label(ticket)}
                <ExternalLink className="size-4 shrink-0" aria-hidden />
              </a>
            ) : (
              <button type="button" aria-haspopup="dialog" onClick={() => show(ticket.id)} className={buttonClass}>
                <ScanLine className="size-6 shrink-0" aria-hidden />
                {label(ticket)}
              </button>
            )}
          </li>
        ))}
      </ul>
      <Dialog.Root open={shown !== null} onOpenChange={(open) => (open ? undefined : show(null))}>
        <Dialog.Portal>
          {/* White in dark mode too: scanners need the contrast. */}
          <Dialog.Popup className="fixed inset-0 z-50 flex flex-col bg-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-neutral-900 outline-none">
            <div className="flex items-center gap-3 p-3">
              <div className="min-w-0 flex-1 ps-1">
                <Dialog.Title className="truncate font-heading text-lg font-semibold">{shown?.owner ? <bdi>{shown.owner}</bdi> : t("yourTicket")}</Dialog.Title>
                <Dialog.Description className="truncate text-sm text-neutral-600">
                  <bdi>{shown?.title}</bdi>
                </Dialog.Description>
              </div>
              <Dialog.Close className={roundClass} aria-label={tCommon("close")}>
                <X className="size-5" />
              </Dialog.Close>
            </div>
            <div className="min-h-0 flex-1 overflow-auto">
              {shown ? (
                <button
                  type="button"
                  aria-label={t("zoom")}
                  onClick={() => setZoomed(!zoomed)}
                  className={cn("block outline-none", zoomed ? "w-[220%] cursor-zoom-out" : "size-full cursor-zoom-in px-3")}
                >
                  <StoredImage src={shown.src} alt={shown.title} className={zoomed ? "w-full" : "size-full object-contain"} />
                </button>
              ) : null}
            </div>
            <div className="flex items-center justify-between gap-3 p-3">
              {pictures.length > 1 ? (
                <button type="button" aria-label={t("previousTicket")} disabled={at <= 0} onClick={() => show(pictures[at - 1].id)} className={roundClass}>
                  <ChevronLeft className="size-5 rtl:rotate-180" />
                </button>
              ) : null}
              <p className="flex-1 text-center text-sm text-balance text-neutral-600">{t("brightness")}</p>
              {pictures.length > 1 ? (
                <button type="button" aria-label={t("nextTicket")} disabled={at >= pictures.length - 1} onClick={() => show(pictures[at + 1].id)} className={roundClass}>
                  <ChevronRight className="size-5 rtl:rotate-180" />
                </button>
              ) : null}
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
