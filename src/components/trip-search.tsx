"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useDeferredValue, useMemo, useRef, useState } from "react";
import { tripSection } from "@/components/trip-nav";
import { Button, buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { searchEntries } from "@/lib/text-search";
import type { TripSearchEntry } from "@/lib/trip-search";
import { BANNER_BUTTON } from "@/lib/banner-button";
import { cn } from "@/lib/utils";

const SHOWN = 30;

/** The search button in the trip's banner, and the box it opens: one place to find anything on the trip. */
export function TripSearch({ tripId, className }: { tripId: string; className?: string }) {
  const t = useT("search");
  const tCommon = useT("common");
  const tNav = useT("nav");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [entries, setEntries] = useState<TripSearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typed = useDeferredValue(query);
  const results = useMemo(() => (entries ? searchEntries(entries, typed) : []), [entries, typed]);
  const shown = results.slice(0, SHOWN);

  // Fetched each time it opens, so it has what others just added. What was there stays until then.
  const load = useCallback(async () => {
    setFailed(false);
    try {
      const response = await fetch(`/api/trips/${tripId}/search`);
      if (!response.ok) throw new Error(String(response.status));
      setEntries(((await response.json()) as { entries: TripSearchEntry[] }).entries);
    } catch {
      setFailed(true);
    }
  }, [tripId]);

  const links = () => [...(listRef.current?.querySelectorAll<HTMLAnchorElement>("a") ?? [])];

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) void load();
      }}
    >
      <Dialog.Trigger render={<Button type="button" variant="outline" size="sm" className={cn(BANNER_BUTTON, className)} />}>
        <Search />
        <span className="sr-only sm:not-sr-only">{t("open")}</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="dialog-backdrop" />
        <Dialog.Viewport className="dialog-viewport">
          <Dialog.Popup
            // One height, so the box stays put while results come and go, and above a phone's keyboard.
            className="dialog-popup flex h-[calc(100dvh-2.5rem)] max-w-xl flex-col gap-3 overflow-hidden sm:h-[min(36rem,calc(100dvh-2rem))]"
            initialFocus={inputRef}
          >
            <div className="flex items-center justify-between gap-3">
              <Dialog.Title className="font-heading text-lg font-semibold">{t("title")}</Dialog.Title>
              <Dialog.Close className={buttonVariants({ variant: "ghost", size: "icon-sm" })} aria-label={tCommon("close")}>
                <X />
              </Dialog.Close>
            </div>
            <form
              role="search"
              className="relative"
              onSubmit={(event) => {
                event.preventDefault();
                // Straight from the field: what's shown can be a letter behind.
                const first = entries && searchEntries(entries, query)[0];
                if (!first) return;
                setOpen(false);
                router.push(first.entry.href);
              }}
            >
              <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <input
                ref={inputRef}
                type="search"
                enterKeyHint="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onFocus={(event) => event.currentTarget.select()}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowDown") return;
                  event.preventDefault();
                  links()[0]?.focus();
                }}
                aria-label={t("title")}
                placeholder={t("placeholder")}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                className="h-12 w-full min-w-0 rounded-2xl border border-input bg-card ps-10 pe-11 text-base outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 dark:bg-input/40 [&::-webkit-search-cancel-button]:hidden"
              />
              {query ? (
                <button
                  type="button"
                  aria-label={t("clear")}
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  className="absolute end-1.5 top-1/2 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <X className="size-4" />
                </button>
              ) : null}
            </form>
            <p role="status" className="sr-only">
              {entries && typed.trim() ? t("count", { count: results.length }) : ""}
            </p>
            <div className="-mx-2 min-h-0 flex-1 overflow-y-auto overscroll-contain px-2">
              {!entries ? (
                failed ? (
                  <div className="grid justify-items-start gap-3 py-2 text-sm">
                    <p role="alert">{t("failed")}</p>
                    <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
                      {tCommon("tryAgain")}
                    </Button>
                  </div>
                ) : (
                  <p className="py-2 text-sm text-muted-foreground">{t("loading")}</p>
                )
              ) : !typed.trim() ? (
                <p className="py-2 text-sm text-pretty text-muted-foreground">{t("hint")}</p>
              ) : results.length === 0 ? (
                <p className="py-2 text-sm [overflow-wrap:anywhere] text-muted-foreground">{t("noMatch", { query: typed.trim() })}</p>
              ) : (
                <>
                  <ul
                    ref={listRef}
                    className="grid grid-cols-[minmax(0,1fr)] gap-0.5"
                    onKeyDown={(event) => {
                      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                      const all = links();
                      const at = all.indexOf(document.activeElement as HTMLAnchorElement);
                      if (at < 0) return;
                      event.preventDefault();
                      if (event.key === "ArrowUp" && at === 0) inputRef.current?.focus();
                      else all[at + (event.key === "ArrowDown" ? 1 : -1)]?.focus();
                    }}
                  >
                    {shown.map(({ entry, hit }) => {
                      const section = tripSection(entry.page);
                      const Icon = section.filled;
                      return (
                        <li key={entry.key}>
                          <Link
                            href={entry.href}
                            prefetch={false}
                            onClick={() => setOpen(false)}
                            className="flex items-start gap-3 rounded-2xl px-2 py-2.5 outline-none hover:bg-secondary/70 focus-visible:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", section.tone)}>
                              <Icon className="size-[1.1rem]" aria-hidden />
                            </span>
                            <span className="grid min-w-0 flex-1 gap-0.5">
                              <span className="line-clamp-2 font-medium [overflow-wrap:anywhere]">
                                <bdi>{entry.title}</bdi>
                              </span>
                              <span className="line-clamp-2 text-xs [overflow-wrap:anywhere] text-muted-foreground">
                                {tNav(section.label)}
                                {entry.detail ? (
                                  <>
                                    {" · "}
                                    <bdi>{entry.detail}</bdi>
                                  </>
                                ) : null}
                              </span>
                              {hit ? (
                                <span className="line-clamp-2 text-xs [overflow-wrap:anywhere]">
                                  <span className="text-muted-foreground">{hit.label}:</span> <bdi className="font-medium">{hit.text}</bdi>
                                </span>
                              ) : null}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  {results.length > SHOWN ? <p className="px-2 py-3 text-xs text-muted-foreground">{t("more", { count: SHOWN })}</p> : null}
                </>
              )}
            </div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
