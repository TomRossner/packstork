import type { Metadata } from "next";
import type en from "@/i18n/messages/en/nav";
import { getT } from "@/i18n/server";

/** A page's name in the browser tab, as the menu calls it. The trip or the app's name follows it (`title.template`). */
export async function navTitle(page: keyof typeof en): Promise<Metadata> {
  const t = await getT("nav");
  return { title: t(page) };
}
