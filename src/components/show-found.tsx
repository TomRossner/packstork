"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { reveal, SHOW_PARAM, type FoundKey } from "@/lib/found";

const LOOK_EVERY_MS = 100;
/** A page still loading, or a tab about to open, gets this many tries. */
const TRIES = 50;

/**
 * Brings a search result into view on its page. Plans on the schedule open their details instead, which the
 * schedule does itself.
 */
export function ShowFound() {
  const key = useSearchParams().get(SHOW_PARAM) as FoundKey | null;
  useEffect(() => {
    if (!key) return;
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      const found = reveal(key);
      if (found || tries >= TRIES) window.clearInterval(timer);
      if (!found) return;
      // Out of the address, so a reload doesn't scroll there again and the same result works twice.
      const url = new URL(window.location.href);
      url.searchParams.delete(SHOW_PARAM);
      window.history.replaceState(null, "", url);
    }, LOOK_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [key]);
  return null;
}
