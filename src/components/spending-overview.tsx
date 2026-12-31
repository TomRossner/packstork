import { Download } from "lucide-react";
import { ExpenseCategoryIcon } from "@/components/expense-category";
import { IconTile } from "@/components/icon-tile";
import { CardsFill } from "@/components/icons/filled";
import { Money } from "@/components/money-view";
import { SectionHeading } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { getT } from "@/i18n/server";
import { EXPENSE_CATEGORY_LABELS, expenseGroupFor } from "@/lib/expense-categories";
import { cn } from "@/lib/utils";

/** Categories shown before the rest are folded away. */
const SHOWN = 6;

type Row = { category: string; amount: number; budget: number | null };

/** What was spent against the budget plan, and on what, with everything as an Excel file. */
export async function SpendingOverview({
  tripId,
  spent,
  budget,
  missingRates,
  rows,
}: {
  tripId: string;
  spent: number;
  /** The whole budget plan in the trip's currency, or 0 without one. */
  budget: number;
  /** Currencies in the plan that couldn't be converted, so they aren't in `budget`. */
  missingRates: string[];
  rows: Row[];
}) {
  const t = await getT("money");
  const left = budget - spent;
  const most = Math.max(...rows.map((row) => Math.max(row.amount, row.budget ?? 0)), 0);
  const list = (part: Row[]) => (
    <ul className="grid gap-3">
      {part.map((row) => (
        <CategoryRow key={row.category} row={row} most={most} />
      ))}
    </ul>
  );
  return (
    <section className="grid gap-4 rounded-3xl bg-card p-4 shadow-soft ring-1 ring-foreground/[0.05] sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <IconTile tone="tone-sky">
            <CardsFill />
          </IconTile>
          <SectionHeading title={t("overview.title")} description={budget > 0 ? t("overview.hint") : t("overview.noBudget")} />
        </div>
        <a href={`/api/trips/${tripId}/export`} download className={cn(buttonVariants({ variant: "outline" }), "w-full shrink-0 sm:w-auto")}>
          <Download data-icon="inline-start" />
          {t("overview.export")}
        </a>
      </div>
      {budget > 0 ? (
        <div className="grid gap-2 rounded-2xl bg-surface p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="text-sm">
              {t.rich("overview.spentOf", {
                spent: (
                  <span className="font-heading text-lg font-semibold tabular-nums">
                    <Money amount={spent} />
                  </span>
                ),
                budget: <Money amount={budget} />,
              })}
            </p>
            <p className={cn("text-sm font-medium", left < -0.009 ? "text-destructive" : "text-muted-foreground")}>
              {left < -0.009
                ? t.rich("overview.over", { amount: <Money amount={-left} /> })
                : t.rich("overview.left", { amount: <Money amount={left} /> })}
            </p>
          </div>
          <Bar share={spent / budget} over={left < -0.009} />
          {missingRates.length > 0 ? <p className="text-xs text-muted-foreground">{t("overview.missingRates", { currencies: missingRates.join(", ") })}</p> : null}
        </div>
      ) : null}
      {rows.length > 0 ? (
        <>
          {list(rows.slice(0, SHOWN))}
          {rows.length > SHOWN ? (
            <details className="group grid gap-3">
              <summary className="w-fit cursor-pointer text-sm font-medium text-primary group-open:mb-3">{t("overview.more", { count: rows.length - SHOWN })}</summary>
              {list(rows.slice(SHOWN))}
            </details>
          ) : null}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">{t("overview.empty")}</p>
      )}
    </section>
  );
}

async function CategoryRow({ row, most }: { row: Row; most: number }) {
  const t = await getT("money");
  const tLabels = await getT("labels");
  const over = row.budget != null && row.amount - row.budget > 0.009;
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5">
      <IconTile tone={expenseGroupFor(row.category)?.className ?? "tone-slate"} size="sm" className="row-span-2">
        <ExpenseCategoryIcon category={row.category} />
      </IconTile>
      <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
        <span className="font-medium">
          {tLabels.dynamic(`expenseCategories.${row.category}`, undefined, EXPENSE_CATEGORY_LABELS[row.category as keyof typeof EXPENSE_CATEGORY_LABELS] ?? row.category)}
        </span>
        <span className="tabular-nums">
          {row.budget != null ? (
            <span className={cn(over && "text-destructive")}>
              {t.rich("overview.ofBudget", { spent: <Money amount={row.amount} />, budget: <Money amount={row.budget} /> })}
            </span>
          ) : (
            <Money amount={row.amount} />
          )}
        </span>
      </span>
      <Bar share={most > 0 ? row.amount / most : 0} over={over} budget={row.budget != null && most > 0 ? row.budget / most : undefined} />
    </li>
  );
}

/** How much of the whole was spent. A mark shows where the budget is, when there is one on the same scale. */
function Bar({ share, over, budget }: { share: number; over: boolean; budget?: number }) {
  return (
    <span className="relative block h-2 rounded-full bg-foreground/10" aria-hidden>
      <span className={cn("block h-full rounded-full", over ? "bg-destructive" : "bg-primary")} style={{ width: `${Math.min(100, Math.max(share > 0 ? 1 : 0, share * 100))}%` }} />
      {budget != null ? (
        <span className="absolute inset-y-[-3px] w-0.5 rounded-full bg-foreground/60" style={{ insetInlineStart: `calc(${Math.min(100, budget * 100)}% - 2px)` }} />
      ) : null}
    </span>
  );
}
