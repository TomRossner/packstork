import { ViewTransition } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { FlagStack } from "@/components/country-flag";
import { IconTile } from "@/components/icon-tile";
import { KindIcon } from "@/components/kind-icon";
import { ProgressRing } from "@/components/progress-ring";
import { SeasonArt } from "@/components/season-art";
import { getT } from "@/i18n/server";
import { countryList } from "@/lib/account-details";
import { planColor } from "@/lib/constants";
import { dateKey, formatDateRange, formatTime } from "@/lib/dates";
import { foundHref, type FoundKind } from "@/lib/found";
import { loadMissing } from "@/lib/missing";
import { loadNextUp, nextUpDay } from "@/lib/next-up";
import { prisma } from "@/lib/prisma";
import { tripSeason } from "@/lib/season";
import { loadTaskViews } from "@/lib/task-views";
import { timingLabel } from "@/lib/timing-label";
import { isOn, isOver, loadToday } from "@/lib/today";
import type { TripTiming } from "@/lib/trip-timing";
import { cn } from "@/lib/utils";
import { wallClockNow } from "@/lib/wall-clock";

const DAY = 86_400_000;
/** Packing shows once the trip is this close. */
const PACK_DAYS = 14;
const PLANS = 3;
const TO_DO = 4;

type Trip = Parameters<typeof tripSeason>[0] & {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  countries: string[];
  coverNote: string | null;
  members: { user: { id: string; name: string; imageKey: string | null } }[];
  _count: { members: number };
};

type PlanRow = { id: string; found: { kind: FoundKind; id: string }; kind: string; tone: string; title: string; where: string | null; day: string | null; time: string | null; now: boolean };

/** The trip that's on, or the next one coming up: how long until it starts, what's next, what's still to do and the packing. */
export async function NextTripCard({ trip, timing, userId, className }: { trip: Trip; timing: TripTiming; userId: string; className?: string }) {
  const [t, tToday, tTodos] = await Promise.all([getT("trips"), getT("today"), getT("todos")]);
  const locale = t.locale;
  const base = `/trips/${trip.id}`;
  const live = timing.state === "now";
  const packingTime = timing.state === "upcoming" && timing.daysUntil <= PACK_DAYS;

  const [plans, missing, tasks, bags] = await Promise.all([
    loadPlans(),
    loadMissing(trip.id, trip, userId),
    loadTaskViews(trip.id, userId, locale).then((views) => views.tasks.filter((task) => task.canTick && !task.done)),
    packingTime ? prisma.luggage.findMany({ where: { tripId: trip.id, userId }, select: { items: { select: { packed: true } } } }) : null,
  ]);

  /** Today's plans that aren't over while the trip is on; before it, and once today is done, the next ones coming. */
  async function loadPlans(): Promise<{ title: string; empty: string; rows: PlanRow[] }> {
    let from: Date;
    let today: Date;
    if (live) {
      const { now, todayKey, list } = await loadToday(trip.id, userId, { ownRides: true });
      const left = list.filter((item) => !isOver(item, now));
      if (left.length > 0) {
        return {
          title: tToday("title"),
          empty: "",
          rows: left.slice(0, PLANS).map((item) => ({
            ...item,
            tone: item.tone ?? planColor(item.kind) ?? "tone-teal",
            day: null,
            time: item.allDay ? tToday("allDay") : isOn(item, now) ? tToday("now") : formatTime(item.at),
            now: isOn(item, now),
          })),
        };
      }
      today = new Date(`${todayKey}T00:00:00Z`);
      from = new Date(today.getTime() + DAY);
    } else {
      const me = await prisma.user.findUnique({ where: { id: userId }, select: { timeZone: true } });
      from = wallClockNow(me?.timeZone);
      today = new Date(`${dateKey(from)}T00:00:00Z`);
    }
    const next = await loadNextUp(trip.id, userId, { from, take: PLANS, ownRides: true });
    return {
      title: t("home.nextUp"),
      empty: t(live ? "home.nextUpToday" : "home.nextUpEmpty"),
      rows: next.map((item) => ({ ...item, day: nextUpDay(item.at, today, t), time: item.allDay ? null : formatTime(item.at), now: false })),
    };
  }

  // To-dos keep two of the lines when there's a lot missing.
  const missingShown = missing.slice(0, TO_DO - Math.min(tasks.length, 2));
  const tasksShown = tasks.slice(0, TO_DO - missingShown.length);
  const more = missing.length + tasks.length - missingShown.length - tasksShown.length;
  const packing = bags?.flatMap((bag) => bag.items) ?? [];
  const packed = packing.filter((item) => item.packed).length;

  return (
    <section
      aria-labelledby="next-trip"
      className={cn("flex min-w-0 animate-fade-up flex-col overflow-hidden rounded-[1.75rem] bg-card shadow-soft ring-1 ring-foreground/[0.05]", className)}
    >
      <Link href={base} className="group rounded-t-[1.75rem] outline-none focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:ring-inset">
        <ViewTransition name={`trip-cover-${trip.id}`} share="auto" default="none">
          <div data-season={tripSeason(trip)} className="atmo-hero relative isolate flex h-44 flex-col items-start justify-between overflow-hidden p-4 sm:h-52 sm:p-5">
            <SeasonArt
              season={tripSeason(trip)}
              animated={false}
              className="absolute inset-0 -z-10 h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
            />
            {trip.countries.length > 0 ? <FlagStack codes={trip.countries} label={countryList(trip.countries, locale)} /> : <span />}
            <p
              className={cn(
                "inline-flex items-center gap-2.5 rounded-2xl px-4 py-2 font-heading text-2xl font-semibold tracking-tight sm:text-3xl",
                live ? "bg-cta text-cta-foreground" : "glass text-foreground",
              )}
            >
              {live ? <span className="size-2.5 animate-pulse rounded-full bg-cta-foreground" aria-hidden /> : null}
              {timingLabel(t, timing)}
            </p>
          </div>
        </ViewTransition>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 pt-4 sm:px-5">
          <div className="grid min-w-0 gap-0.5">
            <h2 id="next-trip" className="font-heading text-2xl leading-snug font-semibold tracking-tight [overflow-wrap:anywhere] group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
              <bdi>{trip.name}</bdi>
            </h2>
            <p className="text-sm text-muted-foreground">{formatDateRange(trip.startDate, trip.endDate, locale)}</p>
            {trip.coverNote ? <p className="mt-1 line-clamp-2 text-sm text-pretty text-foreground/75"><bdi>{trip.coverNote}</bdi></p> : null}
          </div>
          <div className="flex items-center gap-2">
            <span className="flex -space-x-1.5 rtl:space-x-reverse">
              {trip.members.map(({ user }) => (
                <Avatar key={user.id} name={user.name} userId={user.id} imageKey={user.imageKey} size="sm" className="size-8 ring-2 ring-card" />
              ))}
            </span>
            <span className="text-xs text-muted-foreground">{t("list.travelersShort", { count: trip._count.members })}</span>
          </div>
        </div>
      </Link>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-5 p-4 sm:grid-cols-2 sm:p-5">
        <Column title={plans.title}>
          {plans.rows.length === 0 ? (
            <Row href={`${base}/schedule`}>
              <span className="text-muted-foreground">{plans.empty}</span>
            </Row>
          ) : (
            plans.rows.map((item) => (
              <Row key={item.id} href={foundHref(trip.id, item.found.kind, item.found.id)}>
                <span className="flex min-w-0 items-center gap-3">
                  <IconTile tone={item.tone} size="sm">
                    <KindIcon kind={item.kind} />
                  </IconTile>
                  <span className="grid min-w-0 flex-1">
                    <span className="truncate font-medium"><bdi>{item.title}</bdi></span>
                    <span className="truncate text-muted-foreground">
                      <span className={cn("tabular-nums", item.now && "font-medium text-primary")}>{[item.day, item.time].filter(Boolean).join(" · ")}</span>
                      {item.where ? <> · <bdi>{item.where}</bdi></> : null}
                    </span>
                  </span>
                </span>
              </Row>
            ))
          )}
        </Column>
        <Column title={t("list.stillToDo")}>
          {missingShown.length + tasksShown.length === 0 ? <li className="rounded-2xl bg-surface px-3.5 py-3 text-sm text-muted-foreground">{tTodos("home.allDone")}</li> : null}
          {missingShown.map((row) => (
            <Row key={row.text} href={row.href}>
              {row.text}
            </Row>
          ))}
          {tasksShown.map((task) => (
            <Row key={task.id} href={foundHref(trip.id, "task", task.id)}>
              <bdi className="font-medium">{task.title}</bdi>
              {task.dueLabel ? (
                <span className={cn("block text-xs", task.status === "overdue" ? "text-destructive" : task.status === "today" ? "font-semibold text-primary" : "text-muted-foreground")}>
                  {task.status === "today" ? tTodos("status.today") : tTodos(task.status === "overdue" ? "status.overdue" : "status.upcoming", { date: task.dueLabel })}
                </span>
              ) : null}
            </Row>
          ))}
          {more > 0 ? (
            <li className="px-1 text-sm">
              <Link href={base} className="font-medium text-primary underline-offset-4 hover:underline">
                {tTodos("home.more", { count: more })}
              </Link>
            </li>
          ) : null}
        </Column>
        {bags ? (
          <ul className="sm:col-span-2">
            <Row href={`${base}/packing`}>
              <span className="flex items-center gap-3">
                <ProgressRing value={packing.length > 0 ? packed / packing.length : 0} size={40} stroke={5} />
                <span className="grid">
                  <span className="font-medium">{t("home.packing")}</span>
                  <span className="text-muted-foreground">{packing.length > 0 ? t("home.packed", { done: packed, total: packing.length }) : t("home.startPacking")}</span>
                </span>
              </span>
            </Row>
          </ul>
        ) : null}
      </div>
    </section>
  );
}

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid min-w-0 content-start gap-2.5">
      <h3 className="font-heading text-base font-semibold tracking-tight">{title}</h3>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-2">{children}</ul>
    </div>
  );
}

/** One line that opens the page it's about. */
function Row({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li className="min-w-0">
      <Link
        href={href}
        className="flex h-full items-center justify-between gap-3 rounded-2xl bg-surface px-3.5 py-2.5 text-sm outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{children}</span>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden />
      </Link>
    </li>
  );
}
