"use client";

import { useOptimistic, useState, useTransition } from "react";
import { ActionForm } from "@/components/action-form";
import { CheckBox } from "@/components/checkbox";
import { useT } from "@/i18n/client";
import { saveNoticePrefs, setTripMuted } from "@/lib/actions/notice-prefs";
import { NOTICE_GROUPS } from "@/lib/notice-prefs";
import { cn } from "@/lib/utils";

/** Which news to get, and whether alerts come at once or together in the evening. */
export function NoticePrefsForm({ muted, daily }: { muted: string[]; daily: boolean }) {
  const t = useT("noticePrefs");
  const [off, setOff] = useState(() => new Set(muted));
  const [alerts, setAlerts] = useState<"now" | "daily">(daily ? "daily" : "now");
  return (
    <ActionForm action={saveNoticePrefs} submitLabel={t("save")}>
      <fieldset className="grid gap-1">
        <legend className="mb-1 text-sm font-medium">{t("groups.legend")}</legend>
        {NOTICE_GROUPS.map((group) => (
          <label key={group} className="flex cursor-pointer items-start gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-surface">
            <CheckBox
              name="group"
              value={group}
              checked={!off.has(group)}
              onChange={(event) => {
                const next = new Set(off);
                if (event.target.checked) next.delete(group);
                else next.add(group);
                setOff(next);
              }}
              className="mt-0.5"
            />
            <span className="grid min-w-0 gap-0.5">
              <span className="text-sm font-medium">{t(`groups.${group}.title`)}</span>
              <span className="text-sm text-muted-foreground">{t(`groups.${group}.hint`)}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">{t("alerts.legend")}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(["now", "daily"] as const).map((value) => (
            <label
              key={value}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-2xl p-3 ring-1 transition-colors",
                alerts === value ? "bg-primary/5 ring-primary" : "ring-foreground/15 hover:bg-surface",
              )}
            >
              <input type="radio" name="alerts" value={value} checked={alerts === value} onChange={() => setAlerts(value)} className="mt-0.5 size-4 shrink-0 accent-primary" />
              <span className="grid min-w-0 gap-0.5">
                <span className="text-sm font-medium">{t(`alerts.${value}.title`)}</span>
                <span className="text-sm text-muted-foreground">{t(`alerts.${value}.hint`)}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </ActionForm>
  );
}

/** One switch per current or coming trip. Each saves right away. */
export function MuteTrips({ trips }: { trips: { id: string; name: string; muted: boolean }[] }) {
  const t = useT("noticePrefs");
  return (
    <fieldset className="grid gap-1 border-t border-foreground/[0.06] pt-4">
      <legend className="sr-only">{t("mute.title")}</legend>
      <p className="text-sm font-medium" aria-hidden>
        {t("mute.title")}
      </p>
      <p className="mb-1 text-sm text-muted-foreground">{t("mute.hint")}</p>
      {trips.map((trip) => (
        <MuteTrip key={trip.id} trip={trip} />
      ))}
    </fieldset>
  );
}

function MuteTrip({ trip }: { trip: { id: string; name: string; muted: boolean } }) {
  const [muted, setMuted] = useOptimistic(trip.muted, (_current, next: boolean) => next);
  const [, startTransition] = useTransition();
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-surface">
      <CheckBox
        checked={muted}
        onChange={() =>
          startTransition(async () => {
            setMuted(!trip.muted);
            await setTripMuted(trip.id, !trip.muted);
          })
        }
      />
      <span className="min-w-0 text-sm font-medium [overflow-wrap:anywhere]">
        <bdi>{trip.name}</bdi>
      </span>
    </label>
  );
}
