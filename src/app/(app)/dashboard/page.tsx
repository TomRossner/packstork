import type { Metadata } from "next";
import Link from "next/link";
import { CircleAlert, CircleCheck, Flag, ListChecks, MessageCircleQuestion, UserPlus, Users } from "lucide-react";
import { Plane } from "@/components/icons/planes";
import { InlineAction } from "@/components/action-form";
import { PageHeader } from "@/components/page-header";
import { StatTile } from "@/components/stat-tile";
import { UsageChart } from "@/components/usage-chart";
import { requireAdmin } from "@/lib/admin";
import { setReportFixed } from "@/lib/actions/dashboard";
import { usageStats } from "@/lib/usage-stats";
import { PERIODS, periodOf } from "@/lib/usage-periods";
import { cn } from "@/lib/utils";

/*
 * The private page for whoever runs the app (ADMIN_EMAILS). In English only, since travelers never see it.
 * What it may show is described on the Privacy page: counts, errors and problem reports, never who did what.
 */

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

const NAMES: Record<string, string> = {
  trips: "Trips list", newTrip: "New trip", planner: "Planner", plan: "Plans to compare", closet: "Closet", documents: "Documents",
  profile: "Profile", guide: "How it works", trip: "Trip home", all: "Ask Storbert page", todos: "To-dos", refine: "Plan changes", translate: "Plan translations",
  assistant: "Ask Storbert", policy: "Insurance policies", booking: "Booking confirmations", unknown: "Not recorded",
};
/** "trip:schedule" → "Schedule", "roadTrip" → "Road trip". */
function nameOf(key: string) {
  const plain = key.replace(/^trip:/, "");
  // The trip's own documents and Ask Storbert page share a name with something else.
  if (key === "trip:documents") return "Trip documents";
  if (NAMES[plain]) return NAMES[plain];
  const words = plain.replace(/([A-Z])/g, " $1").replace(/[-_]/g, " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const number = new Intl.NumberFormat("en");
const dollars = new Intl.NumberFormat("en", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 3 });
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

function Panel({ title, note, id, children, className }: { title: string; note?: string; id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("grid min-w-0 content-start gap-3 rounded-2xl bg-card p-4 shadow-soft ring-1 ring-foreground/[0.05] sm:p-5", className)}>
      <div className="grid gap-0.5">
        <h2 className="font-heading font-semibold">{title}</h2>
        {note ? <p className="text-xs text-pretty text-muted-foreground">{note}</p> : null}
      </div>
      {children}
    </section>
  );
}

const Nothing = () => <p className="text-sm text-muted-foreground">Nothing yet.</p>;

/** Counts as bars, longest first or in the order given. */
function Bars({ rows }: { rows: { name: string; count: number; detail?: string }[] }) {
  const top = Math.max(...rows.map((row) => row.count), 1);
  if (rows.every((row) => row.count === 0)) return <Nothing />;
  return (
    <ul className="grid gap-2.5 text-sm">
      {rows.map((row) => (
        <li key={row.name} className="grid gap-1" title={row.detail}>
          <span className="flex justify-between gap-3">
            <span className="min-w-0 truncate">{row.name}</span>
            <span className="font-medium tabular-nums">{number.format(row.count)}</span>
          </span>
          <span className="h-2" aria-hidden>
            <span className="block h-full min-w-px rounded-e-[4px] bg-primary" style={{ width: `${(row.count / top) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  if (rows.length === 0) return <Nothing />;
  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:-mx-5 sm:px-5">
      <table className="w-full text-sm whitespace-nowrap tabular-nums">
        <thead className="text-xs text-muted-foreground">
          <tr>
            {head.map((cell, index) => (
              <th key={cell} scope="col" className={cn("pb-2 font-normal", index === 0 ? "text-start" : "ps-4 text-end")}>
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, line) => (
            <tr key={line} className="border-t">
              {row.map((cell, index) => (
                <td key={index} className={cn("py-2", index === 0 ? "text-start font-medium" : "ps-4 text-end")}>
                  {typeof cell === "number" ? number.format(cell) : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Choice({ href, on, children }: { href: string; on: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={on ? "true" : undefined}
      className={cn(
        "rounded-full px-3 py-1.5 text-sm whitespace-nowrap transition-colors",
        on ? "bg-card font-medium shadow-sm" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ days?: string; me?: string }> }) {
  const [admin, query] = await Promise.all([requireAdmin(), searchParams]);
  const period = periodOf(query.days);
  const withMe = query.me !== "0";
  const timeZone = admin.timeZone ?? "UTC";
  const stats = await usageStats(period, timeZone, withMe ? null : admin.id);

  const link = (days: number, me: boolean) => `/dashboard?days=${days}${me ? "" : "&me=0"}`;
  const dayFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const labels = stats.days.map((day) => dayFormat.format(new Date(`${day}T00:00:00Z`)));
  const time = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone });
  // Usage records are kept for a year, so there's nothing to compare a whole year with.
  const was = (key: keyof typeof stats.previous) => (period.days > 91 ? undefined : `${number.format(stats.previous[key])} in the ${period.label} before`);
  const each = period.bucket === 1 ? "Each day" : "Each week, by its first day";
  const usedSearches = stats.searches.limit > 0 ? Math.min(1, stats.searches.used / stats.searches.limit) : 1;
  const people = (count: number) => `${number.format(count)} ${count === 1 ? "person" : "people"}`;

  return (
    // English in every language, so it also reads left to right in Hebrew.
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5" dir="ltr" lang="en">
      <PageHeader title="Dashboard" description="Only you can see this page. It shows counts, never who did what." />

      <nav aria-label="Period" className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-full bg-secondary p-1">
          {PERIODS.map(({ days, label }) => (
            <Choice key={days} href={link(days, withMe)} on={days === period.days}>
              {label}
            </Choice>
          ))}
        </div>
        <div className="flex rounded-full bg-secondary p-1">
          <Choice href={link(period.days, true)} on={withMe}>
            Everyone
          </Choice>
          <Choice href={link(period.days, false)} on={!withMe}>
            Without me
          </Choice>
        </div>
      </nav>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatTile icon={<Users />} label="Active people" value={number.format(stats.now.active)} hint={was("active")} />
        <StatTile icon={<UserPlus />} label="New accounts" value={number.format(stats.now.accounts)} hint={was("accounts")} />
        <StatTile icon={<Plane />} label="New trips" value={number.format(stats.now.trips)} hint={was("trips")} />
        <StatTile icon={<ListChecks />} label="Plans started" value={number.format(stats.now.plans)} hint={was("plans")} />
        <StatTile icon={<MessageCircleQuestion />} label="Questions" value={number.format(stats.now.questions)} hint={was("questions")} />
        <StatTile icon={<Flag />} label="Open reports" value={number.format(stats.openReports)} hint={stats.openReports > 0 ? <a href="#reports" className="text-primary hover:underline">Read them</a> : "Nothing waiting"} />
      </div>

      <UsageChart key={`active-${period.days}-${withMe}`} title="Active people" note={`${each}. Anyone signed in who opened a page or did something.`} unit="active" labels={labels} values={stats.active} />
      <div className="grid gap-5 lg:grid-cols-2">
        <UsageChart key={`plans-${period.days}-${withMe}`} title="Plans started" note={each} unit="plans" labels={labels} values={stats.plans} />
        <UsageChart key={`questions-${period.days}-${withMe}`} title="Questions to Storbert" note={each} unit="questions" labels={labels} values={stats.questions} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="From plan to trip" note="How often each step happened. Sharing is optional, so a trip can come without it.">
          <Bars
            rows={[
              { name: "Plans started", count: stats.funnel.started },
              { name: "Plans finished", count: stats.funnel.finished },
              { name: "Voting links made", count: stats.funnel.shared },
              { name: "Trips made from a plan", count: stats.funnel.trips },
            ]}
          />
          <p className="text-xs text-muted-foreground">
            Votes: {number.format(stats.votes.votes)}, of which {number.format(stats.votes.guests)} by people without an account. Plans voted on: {number.format(stats.votes.plans)}.
          </p>
        </Panel>
        <Panel title="Web searches this month" note="Everyone together, by calendar month (UTC). Plans use estimates once they run out.">
          <p className="font-heading text-2xl font-semibold tracking-tight">
            {number.format(stats.searches.used)} <span className="text-base font-normal text-muted-foreground">of {number.format(stats.searches.limit)}</span>
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-foreground/10" aria-hidden>
            <div className={cn("h-full rounded-full", usedSearches >= 0.9 ? "bg-destructive" : "bg-primary")} style={{ width: `${usedSearches * 100}%` }} />
          </div>
          {usedSearches >= 0.9 ? (
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <CircleAlert className="size-4 text-destructive" aria-hidden />
              {usedSearches >= 1 ? "None left until next month." : "Almost used up."}
            </p>
          ) : null}
          <p className="text-xs text-muted-foreground">
            In all: {number.format(stats.accounts)} accounts and {number.format(stats.trips)} trips.
          </p>
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="Parts of the app" note="Visits, at most one a day for each person.">
          <Bars rows={stats.sections.map((row) => ({ name: nameOf(row.name), count: row.times, detail: people(row.people) }))} />
        </Panel>
        <Panel title="What plans are for">
          <Bars rows={stats.purposes.map((row) => ({ name: nameOf(row.name), count: row.times, detail: people(row.people) }))} />
        </Panel>
        <Panel title="Where people ask Storbert">
          <Bars rows={stats.asked.map((row) => ({ name: nameOf(row.name), count: row.times, detail: people(row.people) }))} />
        </Panel>
      </div>

      <Panel title="AI runs" note="Time is the average for runs that worked. Tokens are what the AI provider charges for.">
        <Table
          head={["Kind", "Model", "Runs", "Failed", "Time", "Searches", "Tokens in", "Tokens out"]}
          rows={stats.runs.map((run) => [
            nameOf(run.kind), run.model, run.runs, run.failed, run.seconds === null ? "–" : `${number.format(run.seconds)} s`, run.searches, compact.format(run.tokensIn), compact.format(run.tokensOut),
          ])}
        />
      </Panel>

      <Panel
        title="What AI costs"
        note={`An estimate from the tokens used, at list prices, with ${dollars.format(0.008)} for each web search even while they're free. Members are counted by what they have now.`}
      >
        {stats.costs.kinds.length === 0 ? (
          <Nothing />
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            <Table
              head={["Members", "People", "In all", "Average", "Most for one"]}
              rows={stats.costs.members.map((row) => [row.premium ? "Premium" : "Free", row.people, dollars.format(row.total), dollars.format(row.average), dollars.format(row.most)])}
            />
            <Table
              head={["For", "Times", "In all", "Each"]}
              rows={stats.costs.kinds.map((row) => [
                row.kind.startsWith("read:") ? `Reading: ${nameOf(row.kind.slice(5)).toLowerCase()}` : nameOf(row.kind), row.times, dollars.format(row.cost), dollars.format(row.cost / row.times),
              ])}
            />
          </div>
        )}
        {stats.costs.unpriced.length > 0 ? (
          <p className="text-xs text-muted-foreground">Left out, without a price in src/lib/ai-cost.ts: {stats.costs.unpriced.join(", ")}.</p>
        ) : null}
      </Panel>

      <Panel title="Files read by AI" note="Failed means the AI found nothing useful. Over limit means someone reached the daily limit.">
        <Table head={["Kind", "Read", "Failed", "Over limit"]} rows={stats.files.map((file) => [nameOf(file.kind), file.read, file.failed, file.limited])} />
      </Panel>

      <Panel id="reports" title="Problem reports" note="Everything still open, and those sent in this period. To answer one, reply to its email." className="scroll-mt-24">
        {stats.reports.length === 0 ? (
          <Nothing />
        ) : (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
            {stats.reports.map((report) => (
              <li key={report.id} className="grid gap-2 rounded-2xl bg-surface p-3 sm:flex sm:items-start sm:justify-between sm:gap-4">
                <div className="grid min-w-0 gap-1">
                  <p className="text-sm [overflow-wrap:anywhere] whitespace-pre-line" dir="auto">
                    {report.message}
                  </p>
                  <p className="flex flex-wrap items-center gap-x-2 text-xs [overflow-wrap:anywhere] text-muted-foreground">
                    {report.fixedAt ? (
                      <span className="inline-flex items-center gap-1 font-medium text-foreground">
                        <CircleCheck className="size-3.5 text-success" aria-hidden />
                        Fixed
                      </span>
                    ) : null}
                    {[time.format(report.createdAt), report.route, report.locale, report.release ? `release ${report.release}` : null, report.digest ? `code ${report.digest}` : null, report.userId ? null : "not signed in"].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <InlineAction fullWidthOnMobile variant="outline" action={setReportFixed.bind(null, report.id, !report.fixedAt)} label={report.fixedAt ? "Open again" : "Mark as fixed"} />
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Errors" note="Each kind once, newest first. The count is since it first happened.">
        {stats.errors.length === 0 ? (
          <Nothing />
        ) : (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
            {stats.errors.map((error) => (
              <li key={error.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1 rounded-2xl bg-surface p-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 text-sm font-medium [overflow-wrap:anywhere]">{error.message}</p>
                  <span className="shrink-0 text-sm tabular-nums">{number.format(error.count)}×</span>
                </div>
                <p className="text-xs [overflow-wrap:anywhere] text-muted-foreground">
                  {[error.source, error.route, `last ${time.format(error.lastSeenAt)}`, error.release ? `release ${error.release}` : null, error.digest ? `code ${error.digest}` : null].filter(Boolean).join(" · ")}
                </p>
                {error.stack ? (
                  <details className="min-w-0 text-xs">
                    <summary className="w-fit cursor-pointer text-muted-foreground hover:text-foreground">Where it happened</summary>
                    <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-card p-3 leading-relaxed">{error.stack}</pre>
                  </details>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
