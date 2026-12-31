"use client";

import { CalendarOff, CalendarPlus, RefreshCw } from "lucide-react";
import { useTransition } from "react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { resetCalendarFeed, turnOffCalendarFeed } from "@/lib/actions/profile";

/**
 * The calendar feed on the profile: off until turned on, then its address with one-tap subscribe links for
 * Google, Apple and Outlook, a way to replace a leaked address, and a way to turn it off.
 */
export function CalendarFeed({ url }: { url: string | null }) {
  const t = useT("calendar");
  const [pending, startTransition] = useTransition();
  const run = (action: () => Promise<void>) => startTransition(() => action());

  if (!url) {
    return (
      <Button type="button" onClick={() => run(resetCalendarFeed)} disabled={pending} className="w-full sm:w-fit">
        <CalendarPlus />
        {t("profile.turnOn")}
      </Button>
    );
  }
  const webcal = url.replace(/^https?:\/\//, "webcal://");
  const links = [
    { label: t("profile.google"), icon: "/calendars/google.svg", href: `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}` },
    { label: t("profile.apple"), icon: "/calendars/apple.svg", href: webcal },
    {
      label: t("profile.outlook"),
      icon: "/calendars/outlook.svg",
      href: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(url)}&name=Packstork`,
    },
  ];
  return (
    <div className="grid gap-3">
      <div className="flex min-w-0 items-center gap-1 rounded-xl bg-surface py-1 ps-3 pe-1">
        <code dir="ltr" className="min-w-0 flex-1 truncate text-xs">
          {url}
        </code>
        <CopyButton value={url} label={t("profile.copy")} />
      </div>
      <div className="grid gap-2 sm:flex sm:flex-wrap">
        {links.map((link) => (
          <Button
            key={link.label}
            nativeButton={false}
            variant="outline"
            className="w-full sm:w-auto"
            render={<a href={link.href} target="_blank" rel="noreferrer" />}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={link.icon} alt="" width={20} height={20} className="size-5 shrink-0" />
            {link.label}
          </Button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{t("profile.private")}</p>
      <div className="grid gap-2 sm:flex sm:flex-wrap">
        <Button type="button" variant="ghost" className="w-full sm:w-auto" onClick={() => run(resetCalendarFeed)} disabled={pending}>
          <RefreshCw />
          {t("profile.reset")}
        </Button>
        <Button type="button" variant="ghost" className="w-full sm:w-auto" onClick={() => run(turnOffCalendarFeed)} disabled={pending}>
          <CalendarOff />
          {t("profile.turnOff")}
        </Button>
      </div>
    </div>
  );
}
