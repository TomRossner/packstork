"use client";

import { CalendarPlus, Check, ExternalLink, Gavel, Plus, Trophy, Vote, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { startTransition, useEffect, useOptimistic, useRef, useState } from "react";
import { ActionForm, InlineAction } from "@/components/action-form";
import { Avatar } from "@/components/avatar";
import { CommentsFold, type Thread } from "@/components/comments";
import { Field, FieldGroup, Select } from "@/components/fields";
import { FormDialog } from "@/components/form-dialog";
import { PlanIconTile } from "@/components/plan-details";
import { ScheduleFields, StayFields } from "@/components/plan-form";
import { linkLabel } from "@/components/stay-links";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";
import { addPollOption, createPoll, decidePoll, deletePoll, removePollOption, reopenPoll, setPollVote } from "@/lib/actions/polls";
import { createScheduleItem, createStay } from "@/lib/actions/schedule";
import { isolateName } from "@/lib/bidi";
import type { PollView } from "@/lib/poll-views";
import { leadingOptions, POLL_KINDS, POLL_LIMITS, type PollKind } from "@/lib/trip-polls";
import { cn } from "@/lib/utils";

/** What a picked option becomes on the schedule, and the icon a vote shows. */
const PLAN_KIND: Record<PollKind, "DINNER" | "MEETUP" | "STAY" | "OTHER"> = { FOOD: "DINNER", ACTIVITY: "MEETUP", STAY: "STAY", OTHER: "OTHER" };

/** What the "add to the trip" form needs to offer. */
export type PlanSetup = { currency: string; destinations: { id: string; name: string }[]; tripDays: string[] };

function OptionInputs({ index, autoFocus, onRemove }: { index: number; autoFocus?: boolean; onRemove?: () => void }) {
  const t = useT("polls");
  const [more, setMore] = useState(false);
  const label = t("form.option", { number: index + 1 });
  return (
    <div className="grid gap-2 rounded-2xl bg-surface p-3">
      <div className="flex items-center gap-1.5">
        <Input name="optionTitle" maxLength={POLL_LIMITS.title} aria-label={label} placeholder={label} autoComplete="off" autoFocus={autoFocus} />
        {onRemove ? (
          <Button type="button" variant="ghost" size="icon-sm" className="shrink-0" aria-label={t("form.removeOption", { number: index + 1 })} onClick={onRemove}>
            <X />
          </Button>
        ) : null}
      </div>
      {/* Always sent, so the lists of titles, notes and links stay lined up. */}
      <div className={cn("grid gap-2 sm:grid-cols-2", !more && "hidden")}>
        <Input name="optionNote" maxLength={POLL_LIMITS.note} aria-label={`${label}: ${t("form.note")}`} placeholder={t("form.note")} autoComplete="off" />
        <Input name="optionLink" inputMode="url" maxLength={POLL_LIMITS.link} spellCheck={false} autoComplete="off" aria-label={`${label}: ${t("form.link")}`} placeholder={t("form.link")} />
      </div>
      {more ? null : (
        <button type="button" className="w-fit cursor-pointer rounded-full px-1 text-xs font-medium text-primary outline-none hover:underline focus-visible:ring-4 focus-visible:ring-ring/30" onClick={() => setMore(true)}>
          {t("form.more")}
        </button>
      )}
    </div>
  );
}

export function NewPollButton({ tripId }: { tripId: string }) {
  const t = useT("polls");
  const [rows, setRows] = useState([0, 1]);
  const [next, setNext] = useState(2);
  return (
    <FormDialog title={t("form.title")} description={t("form.description")} icon={<Vote />} triggerIcon={<Plus />} triggerLabel={t("form.trigger")} triggerVariant="cta" triggerClassName="w-full sm:w-fit" wide>
      <ActionForm
        action={createPoll.bind(null, tripId)}
        submitLabel={t("form.submit")}
        submitIcon={<Vote />}
        onSaved={() => {
          setRows([next, next + 1]);
          setNext(next + 2);
        }}
      >
        <Field label={t("form.question")}>
          <Input name="question" maxLength={POLL_LIMITS.question} placeholder={t("form.questionPlaceholder")} autoComplete="off" required />
        </Field>
        <Field label={t("form.kind")}>
          <Select name="kind" defaultValue="FOOD">
            {POLL_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {t(`kinds.${kind}`)}
              </option>
            ))}
          </Select>
        </Field>
        <FieldGroup label={t("form.options")}>
          <div className="grid gap-2">
            {rows.map((row, index) => (
              <OptionInputs key={row} index={index} autoFocus={index > 1 && index === rows.length - 1} onRemove={rows.length > POLL_LIMITS.minOptions ? () => setRows(rows.filter((other) => other !== row)) : undefined} />
            ))}
            {rows.length < POLL_LIMITS.maxOptions ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-fit"
                onClick={() => {
                  setRows([...rows, next]);
                  setNext(next + 1);
                }}
              >
                <Plus />
                {t("form.addOption")}
              </Button>
            ) : null}
          </div>
        </FieldGroup>
      </ActionForm>
    </FormDialog>
  );
}

type Viewer = { id: string; name: string; imageKey: string | null };

export function PollCard({ tripId, poll, viewer, thread, setup }: { tripId: string; poll: PollView; viewer: Viewer; thread: Thread; setup: PlanSetup }) {
  const t = useT("polls");
  const tCommon = useT("common");
  const card = useRef<HTMLElement>(null);
  const asked = useSearchParams().get("poll") === poll.id;
  useEffect(() => {
    if (asked) card.current?.scrollIntoView({ block: "start" });
  }, [asked]);
  const [error, setError] = useState<string | null>(null);
  // Your own tick shows at once, in the numbers and faces too.
  const [options, applyVote] = useOptimistic(poll.options, (current, vote: { optionId: string; on: boolean }) =>
    current.map((option) =>
      option.id === vote.optionId
        ? { ...option, voters: [...option.voters.filter((voter) => voter.id !== viewer.id), ...(vote.on ? [viewer] : [])] }
        : option,
    ),
  );
  const leaders = leadingOptions(options.map((option) => ({ id: option.id, votes: option.voters.length })));
  const answered = new Set(options.flatMap((option) => option.voters.map((voter) => voter.id))).size;
  const winner = poll.options.find((option) => option.id === poll.winnerId);

  function vote(optionId: string, on: boolean) {
    setError(null);
    startTransition(async () => {
      applyVote({ optionId, on });
      const result = await setPollVote(tripId, poll.id, optionId, on);
      if (result.error) setError(result.error);
    });
  }

  return (
    <article ref={card} data-found={`poll-${poll.id}`} className="grid scroll-mt-32 content-start gap-4 rounded-3xl bg-card p-4 shadow-soft ring-1 ring-foreground/[0.05] sm:p-5">
      <header className="flex items-start gap-3">
        <PlanIconTile kind={PLAN_KIND[poll.kind]} />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h3 className="font-heading text-lg leading-tight font-semibold tracking-tight [overflow-wrap:anywhere]">
            <bdi>{poll.question}</bdi>
          </h3>
          <p className="text-sm text-muted-foreground">
            {poll.askedBy ? `${t("card.askedBy", { name: poll.askedBy })} · ` : ""}
            {t("card.answered", { count: answered, total: poll.total })}
          </p>
        </div>
        {poll.closed ? <Badge variant="done">{t("card.decided")}</Badge> : null}
        {poll.canManage ? (
          <InlineAction action={deletePoll.bind(null, tripId, poll.id)} label={t("card.delete", { question: poll.question })} confirmMessage={t("card.confirmDelete")} iconOnly />
        ) : null}
      </header>

      {poll.closed ? null : <p className="text-sm text-muted-foreground">{t("card.hint")}</p>}
      <ul className="grid gap-2">
        {options.map((option) => {
          const mine = option.voters.some((voter) => voter.id === viewer.id);
          const won = option.id === poll.winnerId;
          const leading = !poll.closed && leaders.includes(option.id);
          const removable = poll.canManage && !poll.closed && options.length > POLL_LIMITS.minOptions;
          const content = (
            <>
              <span
                className={cn(
                  "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ring-1 transition-colors",
                  won || mine ? "bg-primary text-primary-foreground ring-primary" : "bg-card ring-foreground/25",
                )}
                aria-hidden
              >
                {won ? <Trophy className="size-3.5" /> : mine ? <Check className="size-4" /> : null}
              </span>
              <span className="grid min-w-0 flex-1 gap-0.5 text-start">
                <span className="font-medium [overflow-wrap:anywhere]">
                  <bdi>{option.title}</bdi>
                </span>
                {option.note ? (
                  <span dir="auto" className="text-start text-sm [overflow-wrap:anywhere] text-muted-foreground">
                    {option.note}
                  </span>
                ) : null}
              </span>
              <span className="shrink-0 text-end text-sm">
                <span className="font-semibold tabular-nums">{t("card.votes", { count: option.voters.length })}</span>
                {won ? <span className="block text-xs font-medium text-primary">{t("card.picked")}</span> : leading ? <span className="block text-xs text-primary">{t("card.leading")}</span> : null}
              </span>
            </>
          );
          return (
            <li key={option.id} className={cn("grid gap-2 rounded-2xl bg-surface p-3 ring-1 ring-transparent transition-shadow", (won || (mine && !poll.closed)) && "ring-primary/45", poll.closed && !won && "opacity-70")}>
              {poll.closed ? (
                <div className="flex items-start gap-3">{content}</div>
              ) : (
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={mine}
                  onClick={() => vote(option.id, !mine)}
                  className="flex w-full cursor-pointer items-start gap-3 rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-ring/30"
                >
                  {content}
                </button>
              )}
              <span className="h-1.5 overflow-hidden rounded-full bg-foreground/10" aria-hidden>
                <span className="block h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${Math.min(100, (option.voters.length / Math.max(poll.total, 1)) * 100)}%` }} />
              </span>
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1 empty:hidden">
                {option.voters.length > 0 ? (
                  <span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                    {option.voters.map((voter) => (
                      <span key={voter.id} className="inline-flex items-center gap-1">
                        <Avatar name={voter.name} userId={voter.id} imageKey={voter.imageKey} />
                        <bdi>{voter.id === viewer.id ? tCommon("you") : voter.name.trim().split(/\s+/)[0]}</bdi>
                      </span>
                    ))}
                  </span>
                ) : null}
                {option.link || removable ? (
                  <span className="ms-auto flex items-center gap-1">
                    {option.link ? (
                      <a href={option.link} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-44 items-center gap-1 text-xs font-medium text-primary hover:underline">
                        <bdi dir="ltr" className="truncate">
                          {linkLabel(option.link)}
                        </bdi>
                        <ExternalLink className="size-3 shrink-0" aria-hidden />
                      </a>
                    ) : null}
                    {removable ? (
                      <InlineAction action={removePollOption.bind(null, tripId, poll.id, option.id)} label={t("card.removeOption", { name: option.title })} confirmMessage={t("card.confirmRemoveOption", { name: option.title })} iconOnly />
                    ) : null}
                  </span>
                ) : null}
              </span>
            </li>
          );
        })}
      </ul>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2 empty:hidden">
        {poll.closed && winner ? <AddPicked tripId={tripId} kind={poll.kind} option={winner} setup={setup} /> : null}
        {poll.closed && poll.canManage ? (
          // Not a form dialog: nothing is lost, the ticks are still there.
          <InlineAction action={reopenPoll.bind(null, tripId, poll.id)} label={t("card.reopen")} variant="outline" />
        ) : null}
        {!poll.closed && options.length < POLL_LIMITS.maxOptions ? (
          <FormDialog title={t("suggest.title")} description={poll.question} icon={<Plus />} triggerLabel={t("suggest.trigger")} triggerVariant="outline" triggerSize="sm">
            <ActionForm action={addPollOption.bind(null, tripId, poll.id)} submitLabel={t("suggest.submit")}>
              <Field label={t("form.name")}>
                <Input name="optionTitle" maxLength={POLL_LIMITS.title} autoComplete="off" required />
              </Field>
              <Field label={t("form.note")}>
                <Input name="optionNote" maxLength={POLL_LIMITS.note} placeholder={t("form.notePlaceholder")} autoComplete="off" />
              </Field>
              <Field label={t("form.link")}>
                <Input name="optionLink" inputMode="url" maxLength={POLL_LIMITS.link} spellCheck={false} autoComplete="off" />
              </Field>
            </ActionForm>
          </FormDialog>
        ) : null}
        {!poll.closed && poll.canManage ? (
          <FormDialog title={t("decide.title")} description={t("decide.description")} icon={<Gavel />} triggerLabel={t("decide.trigger")} triggerVariant="secondary" triggerSize="sm">
            <ActionForm action={decidePoll.bind(null, tripId, poll.id)} submitLabel={t("decide.submit")} submitIcon={<Trophy />}>
              <Field label={t("decide.option")}>
                {/* Starts on the option in the lead. */}
                <Select name="optionId" defaultValue={leaders[0] ?? options[0]?.id}>
                  {options.map((option) => (
                    <option key={option.id} value={option.id}>
                      {isolateName(option.title)} ({t("card.votes", { count: option.voters.length })})
                    </option>
                  ))}
                </Select>
              </Field>
            </ActionForm>
          </FormDialog>
        ) : null}
      </div>
      <CommentsFold thread={thread} className="border-t border-foreground/[0.06] pt-3" />
    </article>
  );
}

/** The picked option as a plan or a stay, with what's known filled in. */
function AddPicked({ tripId, kind, option, setup }: { tripId: string; kind: PollKind; option: PollView["options"][number]; setup: PlanSetup }) {
  const t = useT("polls");
  if (kind === "STAY") {
    return (
      <FormDialog title={t("add.stayTitle")} icon={<CalendarPlus />} triggerLabel={t("add.stay")} triggerSize="sm" wide>
        <ActionForm action={createStay.bind(null, tripId)} submitLabel={t("add.stay")}>
          <StayFields destinations={setup.destinations} currency={setup.currency} name={option.title} notes={option.note ?? ""} links={option.link ? [option.link] : []} showCost />
        </ActionForm>
      </FormDialog>
    );
  }
  return (
    <FormDialog title={t("add.planTitle")} icon={<CalendarPlus />} triggerLabel={t("add.plan")} triggerSize="sm" wide>
      <ActionForm action={createScheduleItem.bind(null, tripId)} submitLabel={t("add.plan")}>
        <input type="hidden" name="kind" value={PLAN_KIND[kind]} />
        <ScheduleFields
          kind={PLAN_KIND[kind]}
          tripDays={setup.tripDays}
          title={option.title}
          // A restaurant or a sight is a place to look up; "Friday or Saturday?" isn't.
          place={kind === "OTHER" ? "" : option.title}
          notes={[option.note, option.link].filter(Boolean).join("\n")}
        />
      </ActionForm>
    </FormDialog>
  );
}
