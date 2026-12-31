import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { IconTile } from "@/components/icon-tile";
import { PaymentsFill } from "@/components/icons/filled";
import { getT } from "@/i18n/server";
import { openAcrossTrips } from "@/lib/settle-up";
import { cn, formatMoney } from "@/lib/utils";

const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;

/** What's still open between the viewer and everyone else, all trips together. Gone once they're even everywhere. */
export async function AcrossTrips({ userId }: { userId: string }) {
  const { totals, entries } = await openAcrossTrips(userId);
  if (entries.length === 0) return null;
  const t = await getT("households");
  const names = new Intl.ListFormat(t.locale, { type: "conjunction" });
  const money = ({ amount, currency }: { amount: number; currency: string }) => formatMoney(Math.abs(amount), currency, t.locale);
  const stand = (total: { amount: number; currency: string }) => (
    <span key={total.currency} className={cn("font-medium", total.amount > 0 ? "text-success" : "text-destructive")}>
      {t(total.amount > 0 ? "across.getBack" : "across.owe", { amount: money(total) })}
    </span>
  );
  return (
    <details className="group/across rounded-3xl bg-card shadow-soft ring-1 ring-foreground/[0.05]">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-3xl p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-5 [&::-webkit-details-marker]:hidden">
        <IconTile tone="tone-orange" size="sm">
          <PaymentsFill />
        </IconTile>
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="font-heading text-base font-semibold tracking-tight">{t("across.title")}</span>
          <span className="flex flex-wrap gap-x-3 text-sm">{totals.length > 0 ? totals.map(stand) : <span className="text-muted-foreground">{t("across.even")}</span>}</span>
        </span>
        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open/across:rotate-180" aria-hidden />
      </summary>
      <div className="grid gap-3 px-4 pb-4 sm:px-5 sm:pb-5">
        <ul className="grid gap-2">
          {entries.map((entry) => (
            <li key={entry.people.map((person) => person.id).join(" ")} className="grid gap-2.5 rounded-2xl bg-surface p-3.5 text-sm">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <span className="flex shrink-0 -space-x-2 rtl:space-x-reverse" aria-hidden>
                  {entry.people.map((person) => (
                    <Avatar key={person.id} name={person.name} userId={person.id} imageKey={person.imageKey} size="md" />
                  ))}
                </span>
                <bdi className="min-w-0 flex-1 font-medium [overflow-wrap:anywhere]">{names.format(entry.people.map((person) => firstName(person.name)))}</bdi>
                <span className="flex flex-wrap gap-x-3">{entry.totals.length > 0 ? entry.totals.map(stand) : <span className="text-muted-foreground">{t("across.even")}</span>}</span>
              </div>
              <ul className="flex flex-wrap gap-2">
                {entry.trips.map((trip) => (
                  <li key={trip.id} className="min-w-0 max-w-full">
                    <Link
                      href={`/trips/${trip.id}/money`}
                      className="inline-flex max-w-full flex-wrap items-center gap-x-2 rounded-2xl bg-card px-3 py-1.5 text-xs ring-1 ring-foreground/[0.06] outline-none hover:shadow-soft focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <bdi className="min-w-0 [overflow-wrap:anywhere]">{trip.name}</bdi>
                      <bdi dir="ltr" className={cn("font-semibold tabular-nums", trip.amount > 0 ? "text-success" : "text-destructive")}>
                        {trip.amount > 0 ? "+" : "−"}
                        {money(trip)}
                      </bdi>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="text-xs text-pretty text-muted-foreground">{t("across.hint")}</p>
      </div>
    </details>
  );
}
