import Link from "next/link";
import { getT } from "@/i18n/server";
import { monthlyUse, resetText } from "@/lib/monthly-use";
import { cn } from "@/lib/utils";

/** How many plans or questions someone has left this month, above the form that uses them. */
export async function UseLeft({ userId, kind, className }: { userId: string; kind: "places" | "questions"; className?: string }) {
  const t = await getT("premium");
  const left = (await monthlyUse(userId)).uses.find((use) => use.kind === kind)!.left;
  return (
    <p className={cn("text-sm text-muted-foreground", className)}>
      {left > 0 ? t(`left.${kind}`, { count: left }) : t(`errors.${kind}`, { date: resetText(t.locale) })}{" "}
      <Link href="/premium" className="text-foreground underline">
        {t("seeLimits")}
      </Link>
    </p>
  );
}
