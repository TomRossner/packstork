"use client";

import { CheckBox } from "@/components/checkbox";
import type { ReadFile } from "@/components/confirmation-reader";
import { useT } from "@/i18n/client";
import { keepConfirmation } from "@/lib/actions/documents";
import { startOf } from "@/lib/booking-import";

/** Offers to keep the files that were read. Off until chosen: otherwise they're gone once read. */
export function KeepFilesChoice({ count, checked, disabled, onChange }: { count: number; checked: boolean; disabled?: boolean; onChange: (keep: boolean) => void }) {
  const t = useT("bookingImport");
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-secondary p-3">
      <CheckBox checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
      <span className="grid min-w-0 gap-0.5">
        <span className="text-sm font-medium">{t("keep.label", { count })}</span>
        <span className="text-xs text-pretty text-muted-foreground">{t("keep.hint")}</span>
      </span>
    </label>
  );
}

/** Saves the files under the trip's documents. Returns the names of any that couldn't be. */
export async function keepFiles(tripId: string, files: ReadFile[]) {
  const failed: string[] = [];
  // One at a time: together they could be more than one request may carry.
  for (const { file, bookings } of files) {
    const formData = new FormData();
    formData.set("file", file);
    formData.set(
      "bookings",
      JSON.stringify(
        bookings.map(({ kind, fields }) => ({
          kind,
          number: fields.flightNumber ?? "",
          day: startOf(fields).slice(0, 10),
          name: fields.name || [fields.operator, fields.number].filter(Boolean).join(" ") || [fields.placeName, fields.toName].filter(Boolean).join(" → "),
        })),
      ),
    );
    const result = await keepConfirmation(tripId, formData).catch(() => null);
    if (!result || !("ok" in result)) failed.push(file.name);
  }
  return failed;
}
