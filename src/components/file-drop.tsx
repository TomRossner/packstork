"use client";

import { Upload } from "lucide-react";
import { useState } from "react";
import { useT } from "@/i18n/client";
import { compressImage } from "@/lib/image-compress";
import { cn } from "@/lib/utils";

export const acceptedFiles = "application/pdf,image/jpeg,image/png,image/webp,image/gif";
const acceptedTypes = new Set(acceptedFiles.split(","));
const SERVER_LIMIT = 5 * 1024 * 1024;
/** How many files can be added at a time. */
export const MAX_FILES = 5;

/** The files that can be sent, with photos made smaller, and what's wrong with any that can't. */
export async function readyFiles(picked: File[]) {
  const ready: File[] = [];
  let problem: "invalidType" | "pdfTooLarge" | "imageTooLarge" | null = null;
  for (const file of picked) {
    if (!acceptedTypes.has(file.type)) {
      problem = "invalidType";
      continue;
    }
    // A photo stays sharp enough to read. One the browser can't open is sent as it is, for the server to check.
    const upload = await compressImage(file, { maxDimension: 2400, lightBytes: 1.5 * 1024 * 1024, quality: 0.9 }).catch(() => file);
    if (upload.size > SERVER_LIMIT) problem = file.type === "application/pdf" ? "pdfTooLarge" : "imageTooLarge";
    else ready.push(upload);
  }
  return { ready, problem };
}

/** A box to choose several files with, or drop them on. */
export function FileDrop({ label, disabled = false, onFiles }: { label: string; disabled?: boolean; onFiles: (files: File[]) => void }) {
  const t = useT("bookingImport");
  const [dragging, setDragging] = useState(false);
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-input p-3 transition-colors hover:bg-muted/50",
        "has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
        dragging && "border-primary bg-primary/5",
        disabled && "pointer-events-none opacity-60",
      )}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        onFiles([...event.dataTransfer.files]);
      }}
    >
      <input
        type="file"
        accept={acceptedFiles}
        multiple
        disabled={disabled}
        className="sr-only"
        onChange={(event) => {
          const picked = [...(event.currentTarget.files ?? [])];
          // Cleared, so the same file can be chosen again after it was taken out.
          event.currentTarget.value = "";
          onFiles(picked);
        }}
      />
      <span className="grid size-11 shrink-0 place-items-center rounded-md bg-muted">
        <Upload className="size-5 text-muted-foreground" aria-hidden />
      </span>
      <span className="grid min-w-0 gap-0.5">
        <span className="text-sm font-medium text-primary">{label}</span>
        <span className="text-xs text-muted-foreground">{t("fileLimit", { count: MAX_FILES })}</span>
      </span>
    </label>
  );
}
