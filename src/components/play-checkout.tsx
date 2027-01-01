"use client";

import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { INTL_LOCALES } from "@/i18n/config";
import { useT } from "@/i18n/client";
import { confirmPlayPurchase } from "@/lib/actions/premium";

/* Buying Premium with Google Play, which only works in the Android app: Chrome offers getDigitalGoodsService there. */

const PLAY = "https://play.google.com/billing";

type Details = { itemId: string; price: { currency: string; value: string }; subscriptionPeriod?: string };
type PlayService = {
  getDetails: (ids: string[]) => Promise<Details[]>;
  listPurchases: () => Promise<{ itemId: string; purchaseToken: string }[]>;
};
type PlayWindow = { getDigitalGoodsService?: (method: string) => Promise<PlayService> };

export function PlayCheckout({ productId }: { productId: string }) {
  const t = useT("premium");
  const [offer, setOffer] = useState<Details | "looking" | "none">("looking");
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [buying, startBuying] = useTransition();

  useEffect(() => {
    let left = false;
    async function look(): Promise<Details | "none"> {
      const open = (window as PlayWindow).getDigitalGoodsService;
      if (!open) return "none";
      const service = await open(PLAY);
      const [details] = await service.getDetails([productId]);
      // One that was paid for but never reached the server, such as when the connection dropped, or bought on another phone.
      const owned = (await service.listPurchases()).find((purchase) => purchase.itemId === productId);
      if (owned) {
        const result = await confirmPlayPurchase(owned.purchaseToken);
        if (!left && result.error) setError(result.error);
        if (!left && result.message) setNote(result.message);
      }
      return details ?? "none";
    }
    look().then(
      (found) => left || setOffer(found),
      () => left || setOffer("none"),
    );
    return () => {
      left = true;
    };
  }, [productId]);

  const buy = () =>
    startBuying(async () => {
      setError(null);
      setNote(null);
      let response: PaymentResponse;
      try {
        // Google Play shows its own price: the total here is required but never used.
        const request = new PaymentRequest([{ supportedMethods: PLAY, data: { sku: productId } }], { total: { label: "Premium", amount: { currency: "USD", value: "0" } } });
        response = await request.show();
      } catch (problem) {
        // Closing Google's sheet isn't a problem to report.
        if (!(problem instanceof DOMException && problem.name === "AbortError")) setError(t("buy.failed"));
        return;
      }
      const token = String((response.details as { purchaseToken?: string }).purchaseToken ?? "");
      const result = await confirmPlayPurchase(token).catch(() => ({ error: t("buy.unconfirmed"), message: undefined }));
      await response.complete(result.error ? "fail" : "success");
      if (result.error) setError(result.error);
      if (result.message) setNote(result.message);
    });

  if (offer === "looking") return <p className="rounded-2xl bg-secondary/60 p-3 text-sm">{t("buy.looking")}</p>;
  if (offer === "none") return <p className="rounded-2xl bg-secondary/60 p-3 text-sm">{t("buy.inApp")}</p>;
  const price = new Intl.NumberFormat(INTL_LOCALES[t.locale], { style: "currency", currency: offer.price.currency }).format(Number(offer.price.value));
  return (
    <div className="grid gap-3">
      <p className="text-lg font-semibold">
        {offer.subscriptionPeriod === "P1Y" ? t("buy.year", { price }) : offer.subscriptionPeriod === "P1M" ? t("buy.month", { price }) : price}
      </p>
      <Button size="lg" onClick={buy} disabled={buying}>
        {buying ? t("buy.buying") : t("buy.button")}
      </Button>
      <p className="text-xs text-pretty text-muted-foreground">
        {t("buy.renews")}{" "}
        <a href="/terms" className="underline">
          {t("buy.terms")}
        </a>
      </p>
      {error ? <p role="alert" className="rounded-2xl bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">{error}</p> : null}
      {note ? <p role="status" className="rounded-2xl bg-secondary/60 p-3 text-sm">{note}</p> : null}
    </div>
  );
}
