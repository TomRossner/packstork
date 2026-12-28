import { Star, Trophy } from "lucide-react";
import { InlineAction } from "@/components/action-form";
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
  const said = votes.filter((vote) => planId || vote.comment);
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
        <ul className="grid gap-2">
          {said.map((vote) => (
            <li key={vote.id} className="flex items-start justify-between gap-3 text-sm">
              <div className="grid min-w-0 gap-0.5">
                <span className="font-medium">
                  <bdi>{vote.name}</bdi>
                  {vote.works.length === 0 ? <span className="font-normal text-muted-foreground"> · {t("results.noneWork")}</span> : null}
                </span>
                {vote.comment ? (
                  <p className="break-words whitespace-pre-line text-muted-foreground" dir="auto">
                    {vote.comment}
                  </p>
                ) : null}
              </div>
              {planId ? <InlineAction action={removeVote.bind(null, planId, vote.id)} label={t("results.remove")} confirmMessage={t("results.removeConfirm", { name: vote.name })} /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
