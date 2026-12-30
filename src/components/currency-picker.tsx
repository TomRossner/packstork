"use client";

import { Select } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { useLocale, useT } from "@/i18n/client";
import { currencyName } from "@/lib/account-details";
import { CURRENCIES, CURRENCY_SYMBOLS } from "@/lib/constants";
import { cn } from "@/lib/utils";

type CurrencyCode = (typeof CURRENCIES)[number];

function isCurrency(value: string): value is CurrencyCode {
  return (CURRENCIES as readonly string[]).includes(value);
}

function CurrencyRow({ code, showName = false }: { code: string; showName?: boolean }) {
  const symbol = isCurrency(code) ? CURRENCY_SYMBOLS[code] : "";
  const locale = useLocale();
  const name = currencyName(code, locale);

  return (
    <span className={cn("flex min-w-0 items-center", showName ? "gap-3" : "gap-2")}>
      {/* A column of symbols in the list; in the field it starts where other fields' text does. */}
      <span className={cn("shrink-0 font-medium [font-family:system-ui,sans-serif]", showName && "w-10 text-center")}>{symbol}</span>
      <span className="w-8 shrink-0 font-medium tracking-wide">{code}</span>
      {showName ? <span className="truncate text-muted-foreground">{name}</span> : null}
    </span>
  );
}

export function CurrencyPicker({
  name = "currency",
  defaultValue = "USD",
  onValueChange,
}: {
  name?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}) {
  const t = useT("ui");
  const locale = useLocale();
  return (
    <Select.Root
      name={name}
      defaultValue={defaultValue}
      onValueChange={(value: string | null) => {
        if (value) onValueChange?.(value);
      }}
    >
      <Select.Trigger
        className={cn(
          // The same box as Input and Select, which it sits beside.
          "flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-input bg-card px-3.5 text-base shadow-[inset_0_1px_2px_var(--shadow-color-1)] transition-[border-color,box-shadow] duration-200 outline-none sm:h-10 sm:px-3 sm:text-sm dark:bg-input/40",
          "hover:border-[color-mix(in_oklch,var(--primary),var(--input)_75%)] focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15",
          "data-popup-open:border-primary data-popup-open:ring-4 data-popup-open:ring-primary/15",
        )}
      >
        <Select.Value>{(value: string | null) => (value ? <CurrencyRow code={value} /> : t("currency"))}</Select.Value>
        <Select.Icon className="text-muted-foreground">
          <ChevronDown className="size-4" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner className="z-50 outline-none" sideOffset={6} alignItemWithTrigger={false}>
          <Select.Popup className="menu-popup max-h-80 w-72 max-w-[calc(100vw-1.5rem)] overflow-y-auto">
            <Select.List>
              {CURRENCIES.map((code) => (
                <Select.Item
                  key={code}
                  value={code}
                  label={`${code} ${currencyName(code, locale)}`}
                  className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-base sm:gap-2 sm:px-2 sm:py-1.5 sm:text-sm outline-none data-highlighted:bg-accent data-selected:bg-muted"
                >
                  <CurrencyRow code={code} showName />
                  <Select.ItemIndicator className="ms-auto text-foreground">
                    <Check className="size-4" />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
