"use client";

import Link from "next/link";
import { Check, Plus, ScanLine } from "lucide-react";
import { useCallback, useState } from "react";
import { TicketFill } from "@/components/icons/filled";
import { IconTile } from "@/components/icon-tile";
import { ExpenseEntry } from "@/components/money-panel";
import { StorbertIcon } from "@/components/storbert";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

type EntryProps = React.ComponentProps<typeof ExpenseEntry>;

const tile =
  "flex min-h-14 min-w-0 cursor-pointer items-center gap-2.5 rounded-2xl bg-card p-2.5 text-start max-[359px]:gap-1.5 max-[359px]:px-2 max-[359px]:text-[13px] text-sm leading-tight font-medium shadow-soft ring-1 ring-foreground/[0.05] transition-[box-shadow,transform] duration-200 outline-none hover:shadow-lift focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98]";

/** The trip home's first row while the trip is on: what people need in a shop or at a station, one tap away. */
export function QuickActions({
  tripId,
  storbert = false,
  moneyOnly = false,
  ...expense
}: {
  tripId: string;
  /** Whether Storbert can answer here. */
  storbert?: boolean;
  /** Just the two for expenses, for a trip that is over but not settled. */
  moneyOnly?: boolean;
} & Pick<EntryProps, "currency" | "members" | "payerId" | "action" | "scanReceipt" | "canRead">) {
  const t = useT("trips");
  const tMoney = useT("money");
  const tReceipts = useT("receipts");
  const tNav = useT("nav");
  const [added, setAdded] = useState(false);
  const saved = useCallback(() => setAdded(true), []);
  // The last one takes the whole line on phones when there's an odd number.
  const odd = Boolean(expense.canRead) !== storbert;
  return (
    <section aria-label={t("quick.title")} className="grid min-w-0 gap-2 lg:col-span-6">
      <div className="grid grid-cols-2 gap-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
        <ExpenseEntry
          {...expense}
          label={tMoney("add.title")}
          description={tMoney("add.description", { currency: expense.currency })}
          submitLabel={tMoney("add.submit")}
          onSaved={saved}
        >
          {({ add, scan }) => (
            <>
              {scan ? (
                <button type="button" className={tile} onClick={scan}>
                  <IconTile tone="tone-orange" size="sm">
                    <ScanLine />
                  </IconTile>
                  <span className="min-w-0 [overflow-wrap:anywhere]">{tReceipts("scan")}</span>
                </button>
              ) : null}
              <button type="button" className={cn(tile, moneyOnly && !scan && "max-lg:col-span-2")} onClick={add}>
                <IconTile tone="tone-emerald" size="sm">
                  <Plus />
                </IconTile>
                <span className="min-w-0 [overflow-wrap:anywhere]">{tMoney("add.submit")}</span>
              </button>
            </>
          )}
        </ExpenseEntry>
        {moneyOnly ? null : (
        <Link href={`/trips/${tripId}/documents`} className={cn(tile, odd && !storbert && "max-lg:col-span-2")}>
          <IconTile tone="tone-sky" size="sm">
            <TicketFill />
          </IconTile>
          <span className="min-w-0 [overflow-wrap:anywhere]">{t("quick.documents")}</span>
        </Link>
        )}
        {storbert ? (
          <Link href={`/trips/${tripId}/assistant`} className={cn(tile, odd && "max-lg:col-span-2")}>
            <StorbertIcon className="size-9 shrink-0 rounded-xl" />
            <span className="min-w-0 [overflow-wrap:anywhere]">{tNav("assistant")}</span>
          </Link>
        ) : null}
      </div>
      {added ? (
        <p role="status" className="flex flex-wrap items-center gap-x-1.5 px-1 text-sm text-muted-foreground">
          <Check className="size-4 text-success" aria-hidden />
          {t("quick.added")}
          <Link href={`/trips/${tripId}/money`} className="font-medium text-primary hover:underline">
            {t("quick.seeMoney")}
          </Link>
        </p>
      ) : null}
    </section>
  );
}
