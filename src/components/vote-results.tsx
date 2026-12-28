import { Check, Star, Trophy } from "lucide-react";
import { InlineAction } from "@/components/action-form";
import { Avatar } from "@/components/avatar";
import type { Translator } from "@/i18n/translate";
import { removeVote } from "@/lib/actions/plan-votes";
import { leadingPlan, tallyVotes, type Vote } from "@/lib/plan-votes";
import { cn } from "@/lib/utils";

/** How the votes stand: who each plan works for, which one leads, and everyone's comments. */
export function VoteResults({
  names,
  votes,
  planId,
  t,
}: {
  names: string[];
  votes: (Vote & { id: string })[];
  /** The plan's id on its owner's page, where any vote can be removed. */
  planId?: string;
  t: Translator<"votes">;
}) {
  if (votes.length === 0) return <p className="text-sm text-muted-foreground">{t("results.none")}</p>;
  const tallies = tallyVotes(votes, names.length);
  const leading = leadingPlan(tallies);
  const list = new Intl.ListFormat(t.locale, { type: "conjunction" });
  // The owner can remove any vote; everyone else only needs to see the ones that say something.
  // Comments first, since they need reading; the sort keeps the rest in order.
  const said = votes.filter((vote) => planId || vote.comment).sort((a, b) => Number(Boolean(b.comment)) - Number(Boolean(a.comment)));
  return (
    <div className="grid gap-4">
      <ul className="grid gap-3">
        {tallies.map((tally, index) => {
          const count = tally.works.length;
          return (
            <li key={index} className={cn("grid gap-1.5 rounded-2xl p-3", index === leading ? "bg-secondary" : "bg-surface")}>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <span className="font-medium">
                  <bdi>{names[index]}</bdi>
                </span>
                <span className="flex items-center gap-3 text-sm text-muted-foreground">
                  {tally.favorites > 0 ? (
                    <span className="inline-flex items-center gap-1">
                      <Star className="size-3.5 fill-current text-warning" aria-hidden />
                      {t("results.favorites", { count: tally.favorites })}
                    </span>
                  ) : null}
                  {t("results.works", { count, total: votes.length })}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-foreground/10" aria-hidden>
                <div className="h-full rounded-full bg-primary" style={{ width: `${(count / votes.length) * 100}%` }} />
              </div>
              {count > 0 ? (
                <p className="text-sm text-muted-foreground">
                  <bdi>{list.format(tally.works)}</bdi>
                </p>
              ) : null}
              {index === leading ? (
                <p className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  <Trophy className="size-4" aria-hidden />
                  {count === votes.length && count > 1 ? t("results.everyone") : t("results.leading")}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
      {said.length > 0 ? (
        <section aria-labelledby="vote-comments" className="grid gap-2.5">
          <h3 id="vote-comments" className="font-heading font-semibold">
            {t(planId ? "results.people" : "results.comments")}
          </h3>
          <ul className="grid gap-2.5">
            {said.map((vote) => (
              <li key={vote.id} className="flex items-start gap-3 rounded-2xl bg-surface p-3">
                <Avatar name={vote.name} userId={vote.id} size="md" />
                <div className="grid min-w-0 flex-1 gap-1.5">
                  <span className="pt-1 font-medium break-words">
                    <bdi>{vote.name}</bdi>
                  </span>
                  {vote.comment ? (
                    <p className="text-sm leading-relaxed break-words whitespace-pre-line" dir="auto">
                      {vote.comment}
                    </p>
                  ) : null}
                  {vote.works.length === 0 ? (
                    <p className="text-xs text-muted-foreground">{t("results.noneWork")}</p>
                  ) : (
                    <ul className="flex flex-wrap gap-1.5">
                      {vote.works.map((index) => (
                        <li key={index} className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                          {vote.favorite === index ? (
                            <>
                              <Star className="size-3 fill-current text-warning" aria-hidden />
                              <span className="sr-only">{t("results.favorite")}: </span>
                            </>
                          ) : (
                            <Check className="size-3 text-primary" aria-hidden />
                          )}
                          <bdi>{names[index]}</bdi>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                {planId ? (
                  <div className="-my-1 sm:my-0">
                    <InlineAction iconOnly action={removeVote.bind(null, planId, vote.id)} label={t("results.remove")} confirmMessage={t("results.removeConfirm", { name: vote.name })} />
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
