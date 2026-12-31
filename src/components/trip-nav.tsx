"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  BedDouble,
  CalendarDays,
  CloudSun,
  FileText,
  House,
  ListChecks,
  Luggage,
  Map,
  Grip,
  ShieldCheck,
  Siren,
  Vote,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  BedFill,
  CalendarFill,
  ChecklistFill,
  DocumentFill,
  HomeFill,
  InsuranceFill,
  LuggageFill,
  MapFill,
  PartlyCloudyFill,
  SirenFill,
  VoteFill,
  WalletFill,
} from "@/components/icons/filled";
import { StorbertIcon } from "@/components/storbert";
import { useT } from "@/i18n/client";
import type { Messages } from "@/i18n/messages/en";
import { cn } from "@/lib/utils";

type NavKey = keyof Messages["nav"];
type Icon = LucideIcon | typeof StorbertIcon;
type Section = { href: string; label: NavKey; icon: Icon; /** For the section you're in, and on colored tiles. */ filled: Icon; tone: string };

/** Storbert comes before the groups, so he is easy to find. */
const storbertSection: Section = { href: "/assistant", label: "assistant", icon: StorbertIcon, filled: StorbertIcon, tone: "tone-cyan" };

const groups: { label: NavKey; sections: Section[] }[] = [
  {
    label: "groupPlan",
    sections: [
      { href: "", label: "overview", icon: House, filled: HomeFill, tone: "tone-emerald" },
      { href: "/schedule", label: "schedule", icon: CalendarDays, filled: CalendarFill, tone: "tone-indigo" },
      { href: "/map", label: "map", icon: Map, filled: MapFill, tone: "tone-teal" },
      { href: "/stays", label: "stays", icon: BedDouble, filled: BedFill, tone: "tone-violet" },
      { href: "/votes", label: "votes", icon: Vote, filled: VoteFill, tone: "tone-green" },
    ],
  },
  {
    label: "groupEssentials",
    sections: [
      { href: "/weather", label: "weather", icon: CloudSun, filled: PartlyCloudyFill, tone: "tone-sky" },
      { href: "/packing", label: "packing", icon: Luggage, filled: LuggageFill, tone: "tone-amber" },
      { href: "/todos", label: "todos", icon: ListChecks, filled: ChecklistFill, tone: "tone-fuchsia" },
    ],
  },
  { label: "groupMoney", sections: [{ href: "/money", label: "money", icon: Wallet, filled: WalletFill, tone: "tone-lime" }] },
  {
    label: "groupPaperwork",
    sections: [
      { href: "/documents", label: "tripDocuments", icon: FileText, filled: DocumentFill, tone: "tone-orange" },
      { href: "/insurance", label: "insurance", icon: ShieldCheck, filled: InsuranceFill, tone: "tone-rose" },
      { href: "/emergency", label: "emergency", icon: Siren, filled: SirenFill, tone: "tone-red" },
    ],
  },
];

const allSections = [storbertSection, ...groups.flatMap((group) => group.sections)];
/** How the menu shows a section: its icon, color and name. */
export const tripSection = (page: string) => allSections.find((section) => section.href === `/${page}`) ?? allSections[1];
/** What the phone bar shows directly, in order, with Storbert in the middle; the rest sit behind "More". */
const primary = ["", "/schedule", "/assistant", "/money"];

function useActive(tripId: string) {
  const pathname = usePathname();
  return (section: Section) => {
    const href = `/trips/${tripId}${section.href}`;
    return section.href === "" ? pathname === href : pathname.startsWith(href);
  };
}

/** A section's own color, fading in behind its icon or name while the pointer is on the link. */
function HoverColor({ tone, className }: { tone: string; className: string }) {
  return (
    <span
      aria-hidden
      className={cn("absolute inset-0 opacity-0 transition-[opacity,transform] duration-300 ease-[var(--ease-spring)] group-hover:opacity-100", tone, className)}
    />
  );
}

/** Grouped section links down the side of a trip, on large screens. */
export function TripSidebar({ tripId }: { tripId: string }) {
  const t = useT("nav");
  const isActive = useActive(tripId);
  return (
    <nav aria-label={t("tripSections")} className="sticky top-24 hidden self-start lg:block">
      <div className="grid gap-5 rounded-3xl bg-card p-3 shadow-soft ring-1 ring-foreground/[0.05]">
        <Link
          href={`/trips/${tripId}${storbertSection.href}`}
          aria-current={isActive(storbertSection) ? "page" : undefined}
          className={cn(
            "group flex items-center gap-3 rounded-2xl p-2 ring-1 transition-[background-color,box-shadow] duration-200",
            isActive(storbertSection) ? "bg-secondary ring-primary/25" : "bg-surface ring-foreground/[0.05] hover:ring-primary/35",
          )}
        >
          <StorbertIcon className={cn("size-11 transition-transform duration-300 ease-[var(--ease-spring)]", !isActive(storbertSection) && "group-hover:-rotate-6")} />
          <span className="grid min-w-0">
            <span className="text-sm font-semibold">{t("assistant")}</span>
            <span className="text-xs text-muted-foreground">{t("assistantHint")}</span>
          </span>
        </Link>
        {groups.map((group) => (
          <div key={group.label} className="grid gap-0.5">
            <p className="px-3 pb-1 text-[0.7rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              {t(group.label)}
            </p>
            {group.sections.map((section) => {
              const active = isActive(section);
              const Icon = active ? section.filled : section.icon;
              return (
                <Link
                  key={section.href}
                  href={`/trips/${tripId}${section.href}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex items-center gap-3 rounded-2xl px-2 py-1.5 text-sm font-medium transition-colors duration-200",
                    active ? "bg-secondary text-foreground" : "text-foreground/70 hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "relative grid size-8 place-items-center rounded-xl",
                      section.tone,
                      !active && "bg-transparent [&_svg]:text-muted-foreground group-hover:[&_svg]:text-[var(--tone-icon)]",
                    )}
                  >
                    {active ? null : <HoverColor tone={section.tone} className="scale-50 rounded-xl group-hover:scale-100" />}
                    <Icon className="relative size-[1.05rem] transition-colors duration-200" aria-hidden />
                  </span>
                  <span className={cn("transition-transform duration-300 ease-[var(--ease-out-soft)]", !active && "group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5")}>{t(section.label)}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}

/** A row of section pills on tablets. */
export function TripTabs({ tripId }: { tripId: string }) {
  const t = useT("nav");
  const isActive = useActive(tripId);
  const pathname = usePathname();
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Keep the active pill in view.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const active = scroller?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!scroller || !active) return;
    const row = scroller.getBoundingClientRect();
    const tab = active.getBoundingClientRect();
    scroller.scrollBy({ left: tab.left + tab.width / 2 - (row.left + row.width / 2), behavior: "smooth" });
  }, [pathname]);

  return (
    <nav aria-label={t("tripSections")} className="sticky top-16 z-30 bg-card -mx-4 hidden border-b border-foreground/[0.05] px-4 py-2 sm:block lg:hidden">
      {/* Faded edges show the row scrolls; the padding keeps the first and last pills clear of the fade. */}
      <div
        ref={scrollerRef}
        className="scrollbar-none -mx-4 flex gap-1.5 overflow-x-auto px-6 [mask-image:linear-gradient(to_right,transparent,black_1.5rem,black_calc(100%-1.5rem),transparent)]"
      >
        {allSections.map((section) => {
          const active = isActive(section);
          const Icon = active ? section.filled : section.icon;
          return (
            <Link
              key={section.href}
              href={`/trips/${tripId}${section.href}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-200",
                active ? "bg-secondary text-foreground" : "text-foreground/65 hover:text-foreground",
              )}
            >
              {active ? null : <HoverColor tone={section.tone} className="rounded-full" />}
              <Icon className={cn("relative", section === storbertSection ? "size-6" : "size-4", active ? "text-primary" : "")} aria-hidden />
              <span className="relative">{t(section.label)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** The bottom bar on phones: the four most-used sections, and "More" for the rest. */
export function TripBottomBar({ tripId }: { tripId: string }) {
  const t = useT("nav");
  const isActive = useActive(tripId);
  const [open, setOpen] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }
  const shown = primary.flatMap((href) => allSections.filter((section) => section.href === href));
  const rest = allSections.filter((section) => !primary.includes(section.href));
  const moreActive = rest.some(isActive);

  const tab = (active: boolean) =>
    cn(
      "relative flex flex-col items-center gap-1 pt-2.5 pb-2 text-center text-[0.72rem] font-medium transition-colors",
      active ? "text-primary" : "text-muted-foreground",
    );
  const pill = (active: boolean) =>
    cn(
      "grid h-8 w-14 place-items-center rounded-full transition-[background-color,transform] duration-300 ease-[var(--ease-spring)]",
      active ? "scale-100 bg-secondary" : "scale-90",
    );

  return (
    <>
      <nav
        aria-label={t("tripSections")}
        className="fixed inset-x-0 bottom-0 bg-card z-40 border-t border-foreground/[0.06] pb-[env(safe-area-inset-bottom)] sm:hidden"
      >
        <div className="grid grid-cols-5">
          {shown.map((section) => {
            const active = isActive(section);
            const Icon = active ? section.filled : section.icon;
            return (
              <Link
                key={section.href}
                href={`/trips/${tripId}${section.href}`}
                aria-current={active ? "page" : undefined}
                aria-label={section === storbertSection ? t(section.label) : undefined}
                className={tab(active)}
              >
                {section === storbertSection ? (
                  // Taller than the bar's other icons, so he looks out over its edge.
                  <span className="relative h-8 w-14">
                    <StorbertIcon
                      className={cn(
                        "absolute bottom-0 left-1/2 size-11 -translate-x-1/2 shadow-soft ring-4 ring-card transition-transform duration-300 ease-[var(--ease-spring)]",
                        active && "scale-110",
                      )}
                    />
                  </span>
                ) : (
                  <span className={pill(active)}>
                    <Icon className="size-[1.35rem]" strokeWidth={active ? 2.2 : 1.8} aria-hidden />
                  </span>
                )}
                {/* "Ask Storbert" is too long for a fifth of a phone in most languages; his name is the same in all. */}
                {section === storbertSection ? "Storbert" : t(section.label)}
              </Link>
            );
          })}
          <button type="button" className={tab(moreActive)} onClick={() => setOpen(true)} aria-haspopup="dialog">
            <span className={pill(moreActive)}>
              <Grip className="size-[1.35rem]" strokeWidth={moreActive ? 2.2 : 1.8} aria-hidden />
            </span>
            {t("more")}
          </button>
        </div>
      </nav>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="dialog-backdrop" />
          <Dialog.Viewport className="dialog-viewport">
            <Dialog.Popup
              className="dialog-popup"
              ref={popupRef}
              // Keyboard users start on the first item; a tap focuses the sheet itself, so no ring shows.
              initialFocus={(type) => (type === "keyboard" ? true : popupRef.current)}
            >
              <Dialog.Title className="mb-4 font-heading text-lg font-semibold">{t("tripSections")}</Dialog.Title>
              <div className="grid grid-cols-3 gap-2.5">
                {allSections.map((section, index) => {
                  const active = isActive(section);
                  const Icon = section.filled;
                  return (
                    <Link
                      key={section.href}
                      href={`/trips/${tripId}${section.href}`}
                      aria-current={active ? "page" : undefined}
                      style={{ "--i": index } as React.CSSProperties}
                      className={cn(
                        "stagger flex animate-fade-up flex-col items-center gap-2 rounded-2xl p-3 text-center text-sm font-medium transition-colors",
                        active ? "bg-secondary ring-1 ring-primary/20" : "bg-surface hover:bg-secondary/70",
                      )}
                      onClick={() => setOpen(false)}
                    >
                      {section === storbertSection ? (
                        <StorbertIcon className="size-11" />
                      ) : (
                        <span className={cn("grid size-11 place-items-center rounded-2xl", section.tone)}>
                          <Icon className="size-5" aria-hidden />
                        </span>
                      )}
                      {t(section.label)}
                    </Link>
                  );
                })}
              </div>
              <Link
                href="/trips"
                className="mt-4 flex items-center justify-center rounded-full py-3 text-sm font-medium text-muted-foreground hover:bg-secondary"
              >
                {t("allTrips")}
              </Link>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
