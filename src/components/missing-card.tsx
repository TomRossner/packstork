import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ChecklistFill } from "@/components/icons/filled";
import { HomeCard } from "@/components/home-card";
import { getT } from "@/i18n/server";
import { loadMissing } from "@/lib/missing";
import { plannerConfigured } from "@/lib/planner-agent";

/** What the trip still needs, on its home page: the same list as on Ask Storbert, plus the reader's own passport. */
export async function MissingCard({ tripId, trip, userId }: { tripId: string; trip: { countries: string[]; endDate: Date }; userId: string }) {
  const [t, tNav, rows] = await Promise.all([getT("assistant"), getT("nav"), loadMissing(tripId, trip, userId)]);
  if (rows.length === 0) return null;
  return (
    <HomeCard
      icon={<ChecklistFill />}
      tone="tone-amber"
      title={t("missing.title")}
      href={plannerConfigured() ? `/trips/${tripId}/assistant` : undefined}
      linkLabel={tNav("assistant")}
      className="lg:col-span-6"
    >
      <ul className="grid gap-2 lg:grid-cols-2">
        {rows.map((row) => (
          <li key={row.text} className="min-w-0">
            <Link
              href={row.href}
              className="flex h-full items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3 text-sm outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="min-w-0 [overflow-wrap:anywhere]">{row.text}</span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </HomeCard>
  );
}
