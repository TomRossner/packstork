"use client";

import { TriangleAlert } from "lucide-react";
import { createContext, useContext } from "react";
import { useCloseFormDialog } from "@/components/form-dialog";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { isolateName } from "@/lib/bidi";
import type { FileKind, FilePlace } from "@/lib/file-kinds";

/** Where a file that was added in the wrong place can go from here. */
export type FileRoute = {
  /** One for the trip that's open, or one for each trip it could be for, named. */
  targets: { id: string; name?: string; send: (file: File, kind: FileKind) => void }[];
  /** Whether sending it opens another dialog, so the one it was added in should close. */
  leaves: boolean;
};

export const FileRouteContext = createContext<FileRoute | null>(null);

/**
 * Says a file isn't what the place it was added to is for, and offers to take it where it belongs. Nothing is
 * filled in until the person says it's right after all.
 */
export function WrongFileNotice({ kind, place, file, onKeep }: { kind: FileKind; place: FilePlace; file: File | null; onKeep?: () => void }) {
  const t = useT("files");
  const route = useContext(FileRouteContext);
  const close = useCloseFormDialog();
  const why = place === "document" ? (kind === "IDENTITY" ? t("why.documentIdentity") : t("why.documentInsurance")) : t(`why.${place}`);
  const targets = file ? (route?.targets ?? []) : [];
  return (
    <div role="alert" className="grid gap-2.5 rounded-2xl bg-amber-500/10 p-3.5 text-sm">
      <div className="flex items-start gap-2">
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden />
        <p className="min-w-0 text-pretty">
          <span className="font-medium">{t(`looks.${kind}`)}</span> {why} {targets.length === 0 ? t("noTrip") : null}
        </p>
      </div>
      {targets.length > 0 || onKeep ? (
        <div className="flex flex-wrap gap-2">
          {targets.map(({ id, name, send }) => (
            <Button
              key={id}
              type="button"
              size="sm"
              className="h-auto min-h-9 max-w-full whitespace-normal"
              onClick={() => {
                if (!file) return;
                if (route?.leaves) close?.();
                send(file, kind);
              }}
            >
              {name ? t("toTrip", { trip: isolateName(name) }) : t(`add.${kind}`)}
            </Button>
          ))}
          {onKeep ? (
            <Button type="button" size="sm" variant="outline" className="h-auto min-h-9 whitespace-normal" onClick={onKeep}>
              {t("keep")}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
