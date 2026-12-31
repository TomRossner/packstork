"use client";

import { useState } from "react";
import { CurrencyPicker } from "@/components/currency-picker";
import { Field } from "@/components/fields";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";

/** The optional amount of a cost. */
export function CostAmountField({ amount }: { amount?: string }) {
  const t = useT("ui");
  return (
    <Field label={t("costOptional")}>
      <Input name="amount" type="number" min="0" step="0.01" placeholder="0.00" defaultValue={amount || undefined} />
    </Field>
  );
}

/**
 * An optional exchange rate into the trip's currency. Its placeholder spells the conversion out for the chosen
 * currency ("1 EUR = ? USD"); left empty, the rate of the expense's day is used.
 */
export function RateField({ currency, baseCurrency, defaultRate }: { currency: string; baseCurrency: string; defaultRate?: string }) {
  const t = useT("ui");
  const same = currency === baseCurrency;
  return (
    <Field label={t("rateOptional")}>
      <Input
        name="manualRate"
        type="number"
        min="0"
        step="any"
        inputMode="decimal"
        defaultValue={defaultRate}
        disabled={same}
        placeholder={same ? t("rateNotNeeded") : t("ratePlaceholder", { currency, base: baseCurrency })}
        title={same ? t("rateSame", { base: baseCurrency }) : t("rateHint", { base: baseCurrency, currency })}
      />
    </Field>
  );
}

/** The currency of an amount and its exchange rate. */
export function CurrencyRateFields({
  name = "currency",
  defaultValue,
  baseCurrency,
  defaultRate,
}: {
  name?: string;
  defaultValue: string;
  /** The trip's currency, which amounts are converted into. */
  baseCurrency: string;
  defaultRate?: string;
}) {
  const t = useT("ui");
  const [currency, setCurrency] = useState(defaultValue);

  return (
    <>
      <Field label={t("currency")}>
        <CurrencyPicker name={name} defaultValue={defaultValue} onValueChange={setCurrency} />
      </Field>
      <RateField currency={currency} baseCurrency={baseCurrency} defaultRate={defaultRate} />
    </>
  );
}
