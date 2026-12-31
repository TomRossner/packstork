"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Tabs } from "@/components/ui/tabs";
import { MONEY_TAB_COOKIE } from "@/lib/constants";
import { SHOW_PARAM } from "@/lib/found";

export type MoneyTab = "actual" | "planned";

/** The tab a search result is on. */
const tabOf = (show: string | null): MoneyTab | null => (show?.startsWith("budget-") ? "planned" : show?.startsWith("expense-") ? "actual" : null);

/** The Money page's tabs, remembering the open one in a cookie so a reload opens it again. */
export function MoneyTabs({
  defaultValue,
  className,
  children,
}: {
  defaultValue: MoneyTab;
  className?: string;
  children: React.ReactNode;
}) {
  const show = useSearchParams().get(SHOW_PARAM);
  const [tab, setTab] = useState<MoneyTab>(tabOf(show) ?? defaultValue);
  const [shown, setShown] = useState(show);
  if (show !== shown) {
    setShown(show);
    setTab(tabOf(show) ?? tab);
  }
  return (
    <Tabs
      value={tab}
      className={className}
      onValueChange={(value) => {
        setTab(value as MoneyTab);
        document.cookie = `${MONEY_TAB_COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`;
      }}
    >
      {children}
    </Tabs>
  );
}
