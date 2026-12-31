import { ExternalLink, Replace, Trash2 } from "lucide-react";
import { BedFill, CarFill, ChecklistFill, LuggageFill, PinFill, TicketFill, WalletFill } from "@/components/icons/filled";
import { Plane } from "@/components/icons/planes";
import { Storbert, type StorbertMood } from "@/components/storbert";
import { DismissButton, FollowUpButton, ProposalChanges } from "@/components/trip-assistant";
import type { AssistantRequest } from "@/generated/prisma/client";
import type { Locale } from "@/i18n/config";
import type { Translator } from "@/i18n/translate";
import { SavedOperation } from "@/lib/assistant";
import type { AssistantProgress } from "@/lib/assistant-agent";
import { isolateName } from "@/lib/bidi";
import { formatDateLong, formatDateRange, formatDateTimeRange, parseDate, parseDateTime } from "@/lib/dates";
import { runIsStale } from "@/lib/planner";
import { storbertSection } from "@/lib/storbert-sections";
import { cn, formatMoney } from "@/lib/utils";

const OP_LOOK: Record<SavedOperation["op"], { icon: typeof Plane; tone: string }> = {
  addStay: { icon: BedFill, tone: "tone-violet" },
  addFlight: { icon: Plane, tone: "tone-sky" },
  addTransport: { icon: CarFill, tone: "tone-amber" },
  addActivity: { icon: TicketFill, tone: "tone-emerald" },
  addTask: { icon: ChecklistFill, tone: "tone-fuchsia" },
  addBudgetRow: { icon: WalletFill, tone: "tone-lime" },
  addDestination: { icon: PinFill, tone: "tone-teal" },
  addPackingItem: { icon: LuggageFill, tone: "tone-amber" },
  removeItem: { icon: Trash2, tone: "tone-rose" },
};

type RequestWithRun = AssistantRequest & {
  run: { progress: unknown; startedAt: Date } | null;
  user: { name: string | null };
};

/** One question to Storbert with his progress, answer and suggested changes. `inSection` leaves out where it was asked. */
export function AssistantRequestCard({
  request,
  t,
  tNav,
  inSection = false,
  follows,
  canFollow = false,
}: {
  request: RequestWithRun;
  t: Translator<"assistant">;
  tNav: Translator<"nav">;
  inSection?: boolean;
  /** The question it follows up on. */
  follows?: string;
  /** Whether a follow-up can be asked here: there's a question box on the page. */
  canFollow?: boolean;
}) {
  const locale = t.locale;
  const section = inSection ? null : storbertSection(request.section);
  const operations = SavedOperation.array().safeParse(request.operations);
  const ops = operations.success ? operations.data : [];
  const stale = request.status === "RUNNING" && runIsStale(request.run?.startedAt ?? request.createdAt);
  return (
    <article className={cn("grid gap-3 rounded-xl border bg-card p-4 shadow-xs", request.status === "DISCARDED" && "opacity-60")}>
      <header className="grid gap-0.5">
        {follows ? <p className="truncate text-xs text-muted-foreground">{t("follow.about", { question: follows })}</p> : null}
        <p className="font-medium">{request.request}</p>
        <p className="text-xs text-muted-foreground">
          {[request.user.name, formatDateLong(request.createdAt, locale), section ? tNav(section) : null].filter(Boolean).join(" · ")}
        </p>
      </header>
      {request.status === "RUNNING" && !stale ? (
        <p className="flex items-center gap-3 text-sm text-muted-foreground" aria-live="polite">
          <Storbert face mood={progressMood(request.run?.progress as AssistantProgress | null)} className="size-14" />
          {progressText(request.run?.progress as AssistantProgress | null, t)}
        </p>
      ) : null}
      {request.status === "FAILED" || stale ? <p className="text-sm text-muted-foreground">{t(stale ? "status.stale" : "status.failed")}</p> : null}
      {request.summary ? <p className="text-sm whitespace-pre-line">{plainText(request.summary)}</p> : null}
      {request.status === "DISCARDED" ? <p className="text-xs text-muted-foreground">{t("status.discarded")}</p> : null}
      {(request.status === "READY" || request.status === "APPLIED") && ops.length > 0 ? (
        <ProposalChanges
          requestId={request.id}
          applied={request.applied}
          items={ops.map((op, index) => (
            <OperationView key={index} op={op} t={t} locale={locale} />
          ))}
          removes={ops.map((op) => op.target?.name ?? null)}
        />
      ) : null}
      {request.status === "READY" && ops.length === 0 ? (
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">{t("actions.adviceOnly")}</p>
          <DismissButton requestId={request.id} />
        </div>
      ) : null}
      {canFollow && (request.status === "READY" || request.status === "APPLIED") ? <FollowUpButton request={{ id: request.id, question: request.request }} /> : null}
    </article>
  );
}

/** The answer without markdown marks the model may still add: **bold**, __bold__, # headings. */
const plainText = (text: string) => text.replace(/\*\*|__/g, "").replace(/^#+\s*/gm, "");

function progressMood(progress: AssistantProgress | null): StorbertMood {
  if (progress?.stage === "writing") return "found";
  return progress?.stage === "searching" ? "searching" : "thinking";
}

function progressText(progress: AssistantProgress | null, t: Translator<"assistant">) {
  if (progress?.stage === "writing") return t("status.writing");
  const query = progress?.searches.at(-1);
  if (progress?.stage === "searching" && query) return t("status.searching", { query });
  return t("status.thinking");
}

function OperationView({ op, t, locale }: { op: SavedOperation; t: Translator<"assistant">; locale: Locale }) {
  const look = OP_LOOK[op.op];
  const Icon = look.icon;
  const price = "price" in op && op.price ? formatMoney(op.price.amount, op.price.currency, locale) : null;
  const url = "url" in op ? op.url : undefined;
  let title = "";
  let detail: string | null = null;
  switch (op.op) {
    case "addStay":
      title = op.place ? `${op.name}, ${op.place}` : op.name;
      detail = formatDateTimeRange(parseDateTime(op.checkIn)!, parseDateTime(op.checkOut)!, locale);
      break;
    case "addFlight":
      title = `${op.airline} ${op.flightNumber} · ${op.fromAirport} → ${op.toAirport}`;
      detail = formatDateTimeRange(parseDateTime(op.departAt)!, parseDateTime(op.arriveAt)!, locale);
      break;
    case "addTransport":
      title = [op.operator, op.toName ? `${op.fromName} → ${op.toName}` : op.fromName].filter(Boolean).join(" · ");
      detail = formatDateTimeRange(parseDateTime(op.departAt)!, parseDateTime(op.arriveAt)!, locale);
      break;
    case "addActivity":
      title = `${op.title} · ${op.destination}`;
      detail = op.date ? [formatDateLong(parseDate(op.date)!, locale), op.time].filter(Boolean).join(", ") : t("ops.noDay");
      break;
    case "addTask":
      title = op.title;
      detail = [op.daysBefore < 0 ? t("ops.dueOnDay", { day: 1 - op.daysBefore }) : op.daysBefore === 0 ? t("ops.dueFirstDay") : t("ops.due", { count: op.daysBefore }), op.forEveryone ? t("ops.forEveryone") : null].filter(Boolean).join(" · ");
      break;
    case "addBudgetRow":
      title = op.label;
      detail = formatMoney(op.amount, op.currency, locale);
      break;
    case "addDestination":
      title = `${op.name}, ${op.country}`;
      detail = formatDateRange(parseDate(op.startDate)!, parseDate(op.endDate)!, locale);
      break;
    case "addPackingItem":
      title = op.name;
      detail = op.quantity > 1 ? t("ops.quantity", { count: op.quantity }) : null;
      break;
    case "removeItem":
      title = op.target?.name ?? "";
      break;
  }
  const why = "why" in op ? op.why : op.op === "addTask" || op.op === "addBudgetRow" ? op.note : undefined;
  return (
    <span className="flex gap-3">
      <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:text-[var(--tone-icon)]", look.tone)} aria-hidden>
        <Icon className="size-4" />
      </span>
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-medium">
            {op.op === "removeItem" ? <span className="text-destructive">{t("ops.removeItem")}: </span> : <span className="sr-only">{t(`ops.${op.op}`)}: </span>}
            {title}
          </span>
          {price ? <span className="text-sm tabular-nums">{price}</span> : null}
        </span>
        {detail ? <span className="text-xs text-muted-foreground">{detail}</span> : null}
        {op.target && op.op !== "removeItem" ? (
          <span className="flex items-center gap-1.5 text-xs font-medium text-destructive">
            <Replace className="size-3 shrink-0" aria-hidden />
            {t("ops.replaces", { item: isolateName(op.target.name) })}
          </span>
        ) : null}
        {why ? <span className="text-sm text-muted-foreground">{why}</span> : null}
        {url ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-1 text-xs text-primary hover:underline">
            {t("ops.open")} <ExternalLink className="size-3" aria-hidden />
          </a>
        ) : null}
      </span>
    </span>
  );
}
