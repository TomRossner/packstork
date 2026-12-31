"use client";

import { ChevronDown, MessageCircle, SendHorizontal } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";
import { InlineAction } from "@/components/action-form";
import { Avatar } from "@/components/avatar";
import { LinkedText } from "@/components/linked-text";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useLocale, useT } from "@/i18n/client";
import { addComment, deleteComment } from "@/lib/actions/comments";
import { COMMENT_MAX, type CommentKey } from "@/lib/comment-targets";
import { SHOW_PARAM } from "@/lib/found";
import { timeAgo } from "@/lib/time-ago";
import type { CommentView } from "@/lib/trip-comments";
import { useKeptForm } from "@/lib/use-kept-form";
import { cn } from "@/lib/utils";

/** Everything needed to show the comments on one thing. */
export type Thread = { tripId: string; target: CommentKey; comments: CommentView[] };

/**
 * Whether the address asks for this thread, as the link in a notice does, or with `orShown` for the thing itself, as a
 * search result does, and a way to take that back out of the
 * address, so closing the thread doesn't open it again and the same notice works twice.
 */
export function useAskedFor(target: CommentKey | undefined, orShown = false) {
  const params = useSearchParams();
  const asked = target !== undefined && (params.get("comments") === target || (orShown && params.get(SHOW_PARAM) === target));
  const clear = () => {
    if (asked) window.history.replaceState(null, "", window.location.pathname);
  };
  return [asked, clear] as const;
}

/** The comments on a plan or a vote, oldest first, and a box to add one. */
export function CommentThread({ tripId, target, comments, className }: Thread & { className?: string }) {
  const t = useT("comments");
  const tCommon = useT("common");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState(addComment.bind(null, tripId, target), null);
  const [formRef, onSubmit] = useKeptForm(formAction, state);

  return (
    <div className={cn("grid gap-3", className)}>
      {comments.length > 0 ? (
        <ul className="grid gap-3">
          {comments.map((comment) => (
            <li key={comment.id} className="flex items-start gap-2.5">
              <Avatar name={comment.author.name} userId={comment.author.id} imageKey={comment.author.imageKey} size="md" />
              <div className="grid min-w-0 flex-1 gap-0.5 rounded-2xl bg-surface px-3.5 py-2.5 text-sm">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <bdi className="font-medium">{comment.author.name}</bdi>
                  {/* Counted from the moment it's drawn, so the server and the browser can differ by a minute. */}
                  <time dateTime={comment.createdAt} className="text-xs text-muted-foreground" suppressHydrationWarning>
                    {timeAgo(comment.createdAt, locale, t("justNow"))}
                  </time>
                </p>
                <p dir="auto" className="text-start [overflow-wrap:anywhere] whitespace-pre-line">
                  <LinkedText>{comment.body}</LinkedText>
                </p>
              </div>
              {comment.canDelete ? (
                <InlineAction
                  action={deleteComment.bind(null, tripId, comment.id)}
                  label={t("delete", { name: comment.author.name })}
                  confirmMessage={t("confirmDelete")}
                  iconOnly
                />
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      <form ref={formRef} action={formAction} onSubmit={onSubmit} className="flex items-end gap-2">
        <Textarea name="body" rows={1} maxLength={COMMENT_MAX} required aria-label={t("add")} placeholder={t("placeholder")} className="min-h-11 flex-1 sm:min-h-10" />
        <Button type="submit" size="icon-lg" disabled={pending} aria-label={pending ? tCommon("saving") : t("send")} title={t("send")} className="shrink-0">
          <SendHorizontal className="rtl:-scale-x-100" />
        </Button>
      </form>
      {state && "error" in state && state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}

/** The comments under their own heading, inside a plan's details. */
export function CommentSection({ thread }: { thread: Thread }) {
  const t = useT("comments");
  return (
    <section className="mt-5 grid gap-3 border-t border-foreground/[0.07] pt-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <MessageCircle className="size-4 text-muted-foreground" aria-hidden />
        {thread.comments.length > 0 ? t("count", { count: thread.comments.length }) : t("title")}
      </h3>
      <CommentThread {...thread} />
    </section>
  );
}

/**
 * The comments folded behind their number, for cards that show everything at once. `action` is a button at the other end
 * of the same line: give it `grow`, so it fills a line of its own where the two don't fit side by side.
 */
export function CommentsFold({ thread, action, className }: { thread: Thread; action?: React.ReactNode; className?: string }) {
  const t = useT("comments");
  const [asked, clear] = useAskedFor(thread.target);
  const [opened, setOpened] = useState(false);
  const open = opened || asked;
  return (
    <div
      className={cn("grid gap-3", className)}
      // A notice about these comments brings them into view.
      ref={(element) => {
        if (asked) element?.scrollIntoView({ block: "center" });
      }}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {/* Takes nearly all the spare room, which keeps the action at its own size beside it. */}
        <div className="flex grow-[999]">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => {
              clear();
              setOpened(!open);
            }}
            className="inline-flex min-h-9 w-fit cursor-pointer items-center gap-2 rounded-full text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/30"
          >
            <MessageCircle className="size-4" aria-hidden />
            {thread.comments.length > 0 ? t("count", { count: thread.comments.length }) : t("add")}
            <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} aria-hidden />
          </button>
        </div>
        {action}
      </div>
      {open ? <CommentThread {...thread} /> : null}
    </div>
  );
}

/** How many comments a schedule card has. The card itself opens them. */
export function CommentCount({ count, className }: { count: number; className?: string }) {
  const t = useT("comments");
  if (count === 0) return null;
  return (
    <span className={cn("inline-flex items-center gap-1 px-1.5 text-xs font-medium text-muted-foreground tabular-nums", className)} title={t("count", { count })}>
      <MessageCircle className="size-3.5" aria-hidden />
      <span aria-hidden>{count}</span>
      <span className="sr-only">{t("count", { count })}</span>
    </span>
  );
}
