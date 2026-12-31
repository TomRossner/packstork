"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, MessageCircleReply, Send, X } from "lucide-react";
import { Storbert } from "@/components/storbert";
import { Button } from "@/components/ui/button";
import { useLocale, useT } from "@/i18n/client";
import { applyAssistantChanges, askAssistant, discardAssistantRequest } from "@/lib/actions/assistant";
import { isolateName } from "@/lib/bidi";
import type { StorbertSection } from "@/lib/storbert-sections";

/** Refreshes the page while an answer is being written, `every` so many milliseconds. */
export function AssistantPoller({ every = 2000 }: { every?: number }) {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setInterval(() => router.refresh(), every);
    return () => window.clearInterval(timer);
  }, [router, every]);
  return null;
}

/** The question box, with examples to start from. `section` is the trip section it's asked from, when it's in one. */
export function AskAssistantForm({
  tripId,
  section,
  examples,
  disabled = false,
  initialText = "",
}: {
  tripId: string;
  section?: StorbertSection;
  examples: string[];
  disabled?: boolean;
  initialText?: string;
}) {
  const t = useT("assistant");
  const [text, setText] = useState(initialText);
  const [follows, setFollows] = useState<Followed | null>(null);
  const [state, action, pending] = useActionState(async (previous: unknown, formData: FormData) => {
    const result = await askAssistant(tripId, previous, formData);
    if ("ok" in result) {
      setText("");
      setFollows(null);
    }
    return result;
  }, null);
  const box = useRef<HTMLTextAreaElement>(null);
  // "Ask Storbert to fill these" fills the box from the What's missing card.
  useEffect(() => {
    const fill = (event: Event) => {
      setText((event as CustomEvent<string>).detail);
      box.current?.focus();
    };
    const follow = (event: Event) => {
      setFollows((event as CustomEvent<Followed>).detail);
      box.current?.focus();
    };
    window.addEventListener("assistant:prefill", fill);
    window.addEventListener("assistant:follow", follow);
    return () => {
      window.removeEventListener("assistant:prefill", fill);
      window.removeEventListener("assistant:follow", follow);
    };
  }, []);
  return (
    <form action={action} className="grid gap-3">
      {section ? <input type="hidden" name="section" value={section} /> : null}
      <label htmlFor="assistant-request" className="text-sm font-medium">
        {t("ask.label")}
      </label>
      {follows ? (
        <p className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-1.5 text-xs text-secondary-foreground">
          <input type="hidden" name="follows" value={follows.id} />
          <MessageCircleReply className="size-3.5 shrink-0" aria-hidden />
          <span className="min-w-0 flex-1 truncate">{t("follow.about", { question: follows.question })}</span>
          <button
            type="button"
            onClick={() => setFollows(null)}
            aria-label={t("follow.cancel")}
            title={t("follow.cancel")}
            className="-me-1.5 grid size-6 shrink-0 cursor-pointer place-items-center rounded-full outline-none hover:bg-card focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        </p>
      ) : null}
      <textarea
        ref={box}
        id="assistant-request"
        name="request"
        rows={3}
        maxLength={600}
        required
        disabled={disabled}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) event.currentTarget.form?.requestSubmit();
        }}
        placeholder={follows ? t("follow.placeholder") : section ? examples[0] : t("ask.placeholder")}
        className="w-full resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50"
      />
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">{t("ask.examples")}</span>
        {examples.map((example) => (
          <button
            key={example}
            type="button"
            disabled={disabled}
            onClick={() => {
              setText(example);
              box.current?.focus();
            }}
            className="rounded-full border px-2.5 py-1 text-start text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            {example}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">{t("ask.privacy")}</p>
        <Button type="submit" variant="cta" disabled={disabled || pending || text.trim().length < 3}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />}
          {pending ? t("ask.sending") : t("ask.submit")}
        </Button>
      </div>
      {state && "error" in state ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}

type Followed = { id: string; question: string };

/** Asks the next question about an answer, in the question box on the same page or panel. */
export function FollowUpButton({ request }: { request: Followed }) {
  const t = useT("assistant");
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="w-fit"
      onClick={() => {
        window.dispatchEvent(new CustomEvent("assistant:follow", { detail: request }));
        document.getElementById("assistant-request")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }}
    >
      <MessageCircleReply aria-hidden />
      {t("follow.button")}
    </Button>
  );
}

/** Fills the question box with a request, for "Ask Storbert to fill these". */
export function PrefillButton({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => {
        window.dispatchEvent(new CustomEvent("assistant:prefill", { detail: text }));
        document.getElementById("assistant-request")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }}
    >
      {children}
    </Button>
  );
}

/**
 * The tick boxes of a proposal's changes and its two buttons. The changes are rendered by the page
 * (`items`, in order); already added ones show as added and can't be ticked. `removes` names what each change
 * takes out of the trip, if anything, so the buttons can say it before anyone agrees.
 */
export function ProposalChanges({
  requestId,
  items,
  applied,
  removes,
}: {
  requestId: string;
  items: React.ReactNode[];
  applied: number[];
  removes: (string | null)[];
}) {
  const t = useT("assistant");
  const locale = useLocale();
  const open = items.map((_, index) => index).filter((index) => !applied.includes(index));
  const [ticked, setChosen] = useState<number[]>(open);
  // Changes added since the boxes were ticked drop out of the choice.
  const chosen = ticked.filter((index) => open.includes(index));
  const leaving = chosen.flatMap((index) => (removes[index] ? [isolateName(removes[index])] : []));
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const tStorbert = useT("storbert");
  const router = useRouter();
  const run = (work: () => Promise<{ error?: string } | { ok: true }>, adding = false) =>
    startTransition(async () => {
      setError(null);
      setAdded(false);
      const result = await work();
      if ("error" in result && result.error) setError(result.error);
      else {
        setAdded(adding);
        router.refresh();
      }
    });
  // Storbert celebrates for a moment, not for as long as the page stays open.
  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 6000);
    return () => window.clearTimeout(timer);
  }, [added]);

  return (
    <div className="grid gap-3">
      <ul className="grid gap-2">
        {items.map((item, index) => {
          const done = applied.includes(index);
          const id = `${requestId}-${index}`;
          return (
            <li key={id} className="flex gap-3 rounded-lg border p-3">
              {done ? (
                <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-sm bg-primary text-primary-foreground" aria-label={t("ops.added")}>
                  <Check className="size-3" aria-hidden />
                </span>
              ) : (
                <input
                  id={id}
                  type="checkbox"
                  className="mt-0.5 size-4 shrink-0 accent-primary"
                  checked={chosen.includes(index)}
                  onChange={(event) => setChosen((list) => (event.target.checked ? [...list, index] : list.filter((value) => value !== index)))}
                />
              )}
              <label htmlFor={done ? undefined : id} className="min-w-0 flex-1">
                {item}
              </label>
            </li>
          );
        })}
      </ul>
      {leaving.length > 0 ? (
        <p className="text-sm font-medium text-destructive">
          {t("actions.removes", { items: new Intl.ListFormat(locale, { type: "conjunction" }).format(leaving) })}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        {open.length > 0 ? (
          <Button variant="cta" disabled={pending || chosen.length === 0} onClick={() => run(() => applyAssistantChanges(requestId, chosen), true)}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {t("actions.add", { count: chosen.length })}
          </Button>
        ) : null}
        {open.length > 0 ? (
          <Button variant="ghost" disabled={pending} onClick={() => run(() => discardAssistantRequest(requestId))}>
            {t("actions.dismiss")}
          </Button>
        ) : null}
      </div>
      <div role="status">
        {added ? (
          <p className="flex animate-fade-in items-center gap-3 text-sm font-medium">
            <Storbert face mood="celebrating" className="size-14" />
            {tStorbert("added")}
          </p>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Dismiss for an answer with no changes to add. */
export function DismissButton({ requestId }: { requestId: string }) {
  const t = useT("assistant");
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await discardAssistantRequest(requestId);
          router.refresh();
        })
      }
    >
      {t("actions.dismiss")}
    </Button>
  );
}
