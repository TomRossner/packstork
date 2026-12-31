"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Check, ChevronDown, Search } from "lucide-react";
import { useMemo } from "react";
import { useLocale, useT } from "@/i18n/client";
import { currencyName } from "@/lib/account-details";
import { CURRENCIES, CURRENCY_SYMBOLS, isCurrency } from "@/lib/currencies";
import { cn } from "@/lib/utils";

function CurrencyRow({ code, name }: { code: string; name?: string }) {
  const symbol = isCurrency(code) ? CURRENCY_SYMBOLS[code] : undefined;
  return (
    <span className={cn("flex min-w-0 items-center", name ? "gap-3" : "gap-2")}>
      {/* A column of symbols in the list; in the field it starts where other fields' text does. */}
      {symbol || name ? (
        <span className={cn("shrink-0 font-medium [font-family:system-ui,sans-serif]", name && "w-10 text-center")}>{symbol}</span>
      ) : null}
      <span className="w-9 shrink-0 text-start font-medium tracking-wide">{code}</span>
      {name ? <span className="truncate text-muted-foreground">{name}</span> : null}
    </span>
  );
}

/**
 * A button that opens the list of currencies with a search box on top. `children` is the button
 * (a Combobox.Trigger). `nameOf` can say something else than the currency's name, or nothing.
 */
export function CurrencyCombobox({
  children,
  nameOf,
  align = "start",
  ...root
}: {
  children: React.ReactNode;
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  nameOf?: (code: string) => string | undefined;
  align?: "start" | "end";
}) {
  const t = useT("ui");
  const locale = useLocale();
  const { onValueChange, ...props } = root;
  // What a search looks through: the code, and the name in the reader's language and in English.
  const searchText = useMemo(
    () => new Map(CURRENCIES.map((code) => [code as string, `${code} ${currencyName(code, locale)} ${currencyName(code)}`.toLowerCase()])),
    [locale],
  );
  return (
    <Combobox.Root<string>
      {...props}
      items={CURRENCIES}
      autoHighlight
      filter={(code: string, query: string) => (searchText.get(code) ?? "").includes(query.trim().toLowerCase())}
      onValueChange={(value: string | null) => {
        if (value) onValueChange?.(value);
      }}
    >
      {children}
      <Combobox.Portal>
        <Combobox.Positioner className="z-50 outline-none" sideOffset={6} align={align}>
          <Combobox.Popup
            aria-label={t("currency")}
            className="menu-popup flex max-h-[min(var(--available-height),20rem)] w-72 max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden"
          >
            <div className="relative shrink-0 pb-1">
              <Search className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Combobox.Input
                aria-label={t("currencySearch")}
                placeholder={t("currencySearch")}
                autoComplete="off"
                className="h-10 w-full rounded-lg bg-secondary/60 ps-9 pe-3 text-base outline-none placeholder:text-muted-foreground sm:h-9 sm:text-sm"
              />
            </div>
            <div className="min-h-0 overflow-y-auto overscroll-contain">
              <Combobox.Empty>
                <p className="px-3 py-2 text-sm text-muted-foreground">{t("currencyNone")}</p>
              </Combobox.Empty>
              <Combobox.List>
                {(code: string) => (
                  <Combobox.Item
                    key={code}
                    value={code}
                    className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-base outline-none data-highlighted:bg-accent data-selected:bg-muted sm:gap-2 sm:px-2 sm:py-1.5 sm:text-sm"
                  >
                    <CurrencyRow code={code} name={nameOf?.(code) ?? currencyName(code, locale)} />
                    <Combobox.ItemIndicator className="ms-auto text-foreground">
                      <Check className="size-4" />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </div>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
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
  return (
    <CurrencyCombobox name={name} defaultValue={defaultValue} onValueChange={onValueChange}>
      <Combobox.Trigger
        className={cn(
          // The same box as Input and Select, which it sits beside.
          "flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-input bg-card px-3.5 text-base shadow-[inset_0_1px_2px_var(--shadow-color-1)] transition-[border-color,box-shadow] duration-200 outline-none sm:h-10 sm:px-3 sm:text-sm dark:bg-input/40",
          "hover:border-[color-mix(in_oklch,var(--primary),var(--input)_75%)] focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15",
          "data-popup-open:border-primary data-popup-open:ring-4 data-popup-open:ring-primary/15",
        )}
      >
        <Combobox.Value>{(value: string | null) => (value ? <CurrencyRow code={value} /> : t("currency"))}</Combobox.Value>
        <Combobox.Icon className="text-muted-foreground">
          <ChevronDown className="size-4" />
        </Combobox.Icon>
      </Combobox.Trigger>
    </CurrencyCombobox>
  );
}
