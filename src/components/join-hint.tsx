import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { InlineAction } from "@/components/action-form";
import { LuggageFill, UpcomingFill, WalletFill } from "@/components/icons/filled";
import { IconTile } from "@/components/icon-tile";
import { getT } from "@/i18n/server";
import { closeJoinHint } from "@/lib/actions/trips";

const steps = [
  { id: "schedule", icon: UpcomingFill, tone: "tone-sky" },
  { id: "packing", icon: LuggageFill, tone: "tone-violet" },
  { id: "money", icon: WalletFill, tone: "tone-emerald" },
] as const;

/** Where to start, for someone whose first trip is one they were invited to: they never see the Trips page's welcome card. */
export async function JoinHint({ tripId, tripName }: { tripId: string; tripName: string }) {
  const t = await getT("joinHint");
  return (
    <section aria-labelledby="join-hint" className="grid min-w-0 gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] lg:col-span-6">
      <div className="grid min-w-0 gap-0.5">
        <h2 id="join-hint" className="font-heading text-lg font-semibold tracking-tight [overflow-wrap:anywhere]">
          {t("title", { trip: tripName })}
        </h2>
        <p className="text-sm text-muted-foreground">{t("intro")}</p>
      </div>
      <ul className="grid gap-2 lg:grid-cols-3">
        {steps.map(({ id, icon: Icon, tone }) => (
          <li key={id} className="min-w-0">
            <Link
              href={`/trips/${tripId}/${id}`}
              className="flex h-full items-center gap-3 rounded-2xl bg-surface p-3 outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <IconTile tone={tone}>
                <Icon />
              </IconTile>
              <span className="grid min-w-0 flex-1">
                <span className="font-medium">{t(`${id}Title`)}</span>
                <span className="text-sm text-pretty text-muted-foreground">{t(`${id}Body`)}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <div>
        <InlineAction action={closeJoinHint.bind(null, tripId)} label={t("close")} variant="outline" fullWidthOnMobile />
      </div>
    </section>
  );
}
