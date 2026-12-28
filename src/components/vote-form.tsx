"use client";

import { useState } from "react";
import { Star, ThumbsUp, Vote as VoteIcon } from "lucide-react";
import { ActionForm, InlineAction } from "@/components/action-form";
import { Field } from "@/components/fields";
import { Approx, type PlanSlideLabel } from "@/components/plan-carousel";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { removeOwnVote, saveVote } from "@/lib/actions/plan-votes";
import { planNames, VOTE_LIMITS, type Vote } from "@/lib/plan-votes";
import { cn } from "@/lib/utils";

/** What someone thinks of each plan: which ones work, the one they like best, and a comment. */
export function VoteForm({ token, round, labels, mine, accountName }: { token: string; round: string; labels: PlanSlideLabel[]; mine: Vote | null; accountName: string | null }) {
  const t = useT("votes");
  const [works, setWorks] = useState(() => new Set(mine?.works));
  const [favorite, setFavorite] = useState<number | null>(mine?.favorite ?? null);

  const names = planNames(labels);

  const toggleWorks = (index: number) => {
    const next = new Set(works);
    if (next.delete(index)) {
      if (favorite === index) setFavorite(null);
    } else next.add(index);
    setWorks(next);
  };
  const toggleFavorite = (index: number) => {
    setFavorite(favorite === index ? null : index);
    // The one you like best works for you.
    if (favorite !== index) setWorks(new Set(works).add(index));
  };

  return (
    <div className="grid gap-3">
      <ActionForm action={saveVote.bind(null, token, round)} submitLabel={mine ? t("form.update") : t("form.send")} submitIcon={<VoteIcon />} submitVariant="cta" className="grid gap-4">
        <ul className="grid gap-2">
          {labels.map((label, index) => {
            const name = names[index];
            return (
              <li key={index} className="grid gap-2 rounded-2xl bg-surface p-3 sm:flex sm:items-center sm:justify-between sm:gap-4">
                <span className="grid min-w-0">
                  <span className="font-medium">
                    <bdi>{name}</bdi>
                  </span>
                  <span className="truncate text-sm text-muted-foreground">
                    {label.total ? (
                      <span className="tabular-nums">
                        <Approx show={label.approx} />
                        {label.total} ·{" "}
                      </span>
                    ) : null}
                    <bdi>{label.title}</bdi>
                  </span>
                </span>
                <span className="flex shrink-0 flex-wrap gap-2">
                  <Toggle on={works.has(index)} onClick={() => toggleWorks(index)} label={`${t("form.works")}: ${name}`}>
                    <ThumbsUp className={cn("size-4", works.has(index) && "fill-current")} aria-hidden />
                    {t("form.works")}
                  </Toggle>
                  <Toggle on={favorite === index} onClick={() => toggleFavorite(index)} label={`${t("form.favorite")}: ${name}`}>
                    <Star className={cn("size-4", favorite === index && "fill-current")} aria-hidden />
                    {t("form.favorite")}
                  </Toggle>
                </span>
              </li>
            );
          })}
        </ul>
        {[...works].map((index) => (
          <input key={index} type="hidden" name="works" value={index} />
        ))}
        <input type="hidden" name="favorite" value={favorite ?? ""} />
        {accountName ? (
          <p className="text-sm text-muted-foreground">{t("form.votingAs", { name: accountName })}</p>
        ) : (
          <Field label={t("form.name")}>
            <Input name="name" autoComplete="given-name" maxLength={VOTE_LIMITS.name} defaultValue={mine?.name} required />
          </Field>
        )}
        <Field label={t("form.comment")}>
          <Textarea name="comment" rows={2} maxLength={VOTE_LIMITS.comment} defaultValue={mine?.comment ?? ""} placeholder={t("form.commentPlaceholder")} />
        </Field>
        <p className="text-xs text-muted-foreground">{t("form.seen")}</p>
      </ActionForm>
      {mine ? (
        <div className="justify-self-center">
          <InlineAction action={removeOwnVote.bind(null, token)} label={t("form.remove")} confirmMessage={t("form.removeConfirm")} />
        </div>
      ) : null}
    </div>
  );
}

function Toggle({ on, onClick, label, children }: { on: boolean; onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-sm font-medium ring-1 transition-colors duration-200 outline-none focus-visible:ring-4 focus-visible:ring-ring/30",
        on ? "bg-primary text-primary-foreground ring-primary" : "bg-card text-foreground/80 ring-foreground/15 hover:bg-secondary/60",
      )}
    >
      {children}
    </button>
  );
}
