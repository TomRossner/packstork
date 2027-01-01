"use client";

import { useEffect } from "react";
import { cookieRenames } from "@/lib/renamed-cookies";

/** Moves cookies saved under Packstork's old name to their new names, so nobody loses a setting. */
export function CookieRename() {
  useEffect(() => {
    for (const change of cookieRenames(document.cookie)) document.cookie = change;
  }, []);
  return null;
}
