import { Crown } from "lucide-react";
import { InlineAction } from "@/components/action-form";
import { PageHeader } from "@/components/page-header";
import { PlayCheckout } from "@/components/play-checkout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getT } from "@/i18n/server";
import { clearTestUse, setTestPremium } from "@/lib/actions/premium";
import { formatDateLong } from "@/lib/dates";
import { monthlyUse, resetText } from "@/lib/monthly-use";
import { playSettings, premiumOnSale } from "@/lib/play-store";
import { MONTHLY_LIMITS, testSwitchOn, USE_KINDS } from "@/lib/premium";
import { requireUser } from "@/lib/trip-access";

export const generateMetadata = async () => ({ title: (await getT("premium"))("title") });

/** What Premium adds, and how much of this month's allowances the person has used. */
export default async function PremiumPage() {
  const user = await requireUser();
  const t = await getT("premium");
  const { membership, uses } = await monthlyUse(user.id);
  const { premium, until, renews, play } = membership;
  const store = playSettings();
  // What someone has to sort out in Google Play, which a second purchase wouldn't.
  const problem = play === "grace" || play === "hold" || play === "paused" || play === "pending" ? play : null;
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6">
      <PageHeader title={t("title")} description={t("intro")} icon={<Crown />} />

      <Card>
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center gap-2">
            {t("month.title")}
            <Badge variant={premium ? "default" : "secondary"}>{premium ? t("premium") : t("free")}</Badge>
          </CardTitle>
          <CardDescription>
            {t("month.resets", { date: resetText(t.locale) })} {until ? t(renews ? "member.renews" : "month.ends", { date: formatDateLong(until, t.locale) }) : null}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-4">
            {uses.map(({ kind, used, limit }) => (
              <li key={kind} className="grid gap-1.5">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-medium">{t(`uses.${kind}`)}</span>
                  <span className="shrink-0 text-muted-foreground tabular-nums">{t("month.used", { used, limit })}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-secondary" aria-hidden>
                  <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (used / limit) * 100)}%` }} />
                </div>
              </li>
            ))}
          </ul>
          {play && store ? (
            <div className="mt-5 grid gap-2 border-t pt-4 text-sm">
              {problem ? <p role="status">{t(`member.${problem}`)}</p> : null}
              <a
                href={`https://play.google.com/store/account/subscriptions?sku=${encodeURIComponent(store.productId)}&package=${encodeURIComponent(store.packageName)}`}
                target="_blank"
                rel="noreferrer"
                className="w-fit underline"
              >
                {t("member.manage")}
              </a>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("compare.title")}</CardTitle>
          <CardDescription>{t("compare.hint")}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th scope="col" className="py-2 pe-3 text-start font-medium">{t("compare.each")}</th>
                <th scope="col" className="px-2 py-2 text-center font-medium">{t("free")}</th>
                <th scope="col" className="ps-2 py-2 text-center font-medium">{t("premium")}</th>
              </tr>
            </thead>
            <tbody>
              {USE_KINDS.map((kind) => (
                <tr key={kind} className="border-b">
                  <th scope="row" className="py-3 pe-3 text-start font-medium">{t(`uses.${kind}`)}</th>
                  <td className="px-2 py-3 text-center tabular-nums">{MONTHLY_LIMITS.free[kind]}</td>
                  <td className="ps-2 py-3 text-center font-semibold tabular-nums">{MONTHLY_LIMITS.premium[kind]}</td>
                </tr>
              ))}
              <tr>
                <th scope="row" className="py-3 pe-3 text-start font-medium">{t("compare.rest")}</th>
                <td className="px-2 py-3 text-center">{t("compare.included")}</td>
                <td className="ps-2 py-3 text-center">{t("compare.included")}</td>
              </tr>
            </tbody>
          </table>
          <p className="text-sm text-muted-foreground">{t("compare.places")}</p>
          {premium || problem ? null : premiumOnSale() ? (
            <PlayCheckout productId={store!.productId} />
          ) : (
            <p className="rounded-2xl bg-secondary/60 p-3 text-sm">{t("notForSale")}</p>
          )}
        </CardContent>
      </Card>

      {testSwitchOn() ? (
        // In English only: it's for whoever runs the trial copy.
        <Card>
          <CardHeader>
            <CardTitle>Test switch</CardTitle>
            <CardDescription>Only on this trial site. It changes your own account and nobody pays.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <InlineAction action={setTestPremium.bind(null, !premium)} label={premium ? "Turn Premium off" : "Turn Premium on"} variant="default" />
            <InlineAction action={clearTestUse} label="Clear this month's use" variant="outline" />
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
