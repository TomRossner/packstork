"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { sectionOf, type AppSection } from "@/lib/app-sections";

/** Sections already sent since the app was opened. The server keeps one a day. Nothing is stored on the device. */
const sent = new Set<AppSection>();

/** Counts which parts of the app are opened, not which trip. */
export function VisitCounter() {
  const section = sectionOf(usePathname());
  useEffect(() => {
    if (!section || sent.has(section)) return;
    sent.add(section);
    fetch("/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section }),
      keepalive: true,
    }).catch(() => sent.delete(section));
  }, [section]);
  return null;
}
