"use client";

import { FileText, LoaderCircle, Sparkles, Upload, X } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { Field } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import type { FoundBooking } from "@/lib/actions/booking-import";
import { MAX_PASTE, newBookings } from "@/lib/booking-import";
import { compressImage, formatFileSize } from "@/lib/image-compress";
import { cn } from "@/lib/utils";

const accept = "application/pdf,image/jpeg,image/png,image/webp,image/gif";
const acceptedTypes = new Set(accept.split(","));
const serverLimit = 5 * 1024 * 1024;
const MAX_FILES = 5;

/** A file that was read, and what was in it. */
export type ReadFile = { file: File; bookings: FoundBooking[] };
export type ReadConfirmation = (formData: FormData) => Promise<{ error: string } | { bookings: FoundBooking[] }>;

/** Takes confirmations, as files or a pasted email, and reads them one after the other. */
export function ConfirmationReader({
  read,
  onFound,
  onWaiting,
}: {
  read: ReadConfirmation;
  /** The bookings in all of them, a note about any that couldn't be read, and the files that could. */
  onFound: (bookings: FoundBooking[], note: string | null, files: ReadFile[]) => void;
  /** Whether something was added here that hasn't been read yet. */
  onWaiting?: (waiting: boolean) => void;
}) {
  const t = useT("bookingImport");
  const tDocuments = useT("documents");
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [text, setText] = useState("");
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState({ at: 0, of: 0 });
  const [pending, startTransition] = useTransition();
  const waiting = files.length > 0 || text.trim() !== "";

  useEffect(() => {
    onWaiting?.(waiting);
    return () => onWaiting?.(false);
  }, [waiting, onWaiting]);

  async function addFiles(picked: File[]) {
    setError(null);
    const ready: File[] = [];
    for (const file of picked) {
      if (!acceptedTypes.has(file.type)) {
        setError(tDocuments("file.invalidType"));
        continue;
      }
      // A photo stays sharp enough to read. One the browser can't open is sent as it is, for the server to check.
      const upload = await compressImage(file, { maxDimension: 2400, lightBytes: 1.5 * 1024 * 1024, quality: 0.9 }).catch(() => file);
      if (upload.size > serverLimit) setError(tDocuments(file.type === "application/pdf" ? "file.pdfTooLarge" : "file.imageTooLarge"));
      else ready.push(upload);
    }
    const all = [...files, ...ready];
    if (all.length > MAX_FILES) setError(t("errors.tooMany", { count: MAX_FILES }));
    setFiles(all.slice(0, MAX_FILES));
  }

  function readAll() {
    const sources: { name: string; field: "file" | "text"; value: File | string }[] = [
      ...files.map((file) => ({ name: file.name, field: "file" as const, value: file })),
      ...(text.trim() ? [{ name: t("pasted"), field: "text" as const, value: text }] : []),
    ];
    if (sources.length === 0) return setError(t("errors.empty"));
    setError(null);
    startTransition(async () => {
      let found: FoundBooking[] = [];
      const readFiles: ReadFile[] = [];
      const failed: { name: string; error: string }[] = [];
      for (const [index, source] of sources.entries()) {
        setProgress({ at: index + 1, of: sources.length });
        const formData = new FormData();
        formData.set(source.field, source.value);
        // No connection rejects instead of returning an error.
        const result = await read(formData).catch(() => ({ error: t("errors.failed") }));
        if ("error" in result) failed.push({ name: source.name, error: result.error });
        else {
          found = [...found, ...newBookings(found, result.bookings)];
          if (typeof source.value !== "string") readFiles.push({ file: source.value, bookings: result.bookings });
        }
      }
      if (found.length === 0) setError([...new Set(failed.map((one) => one.error))].join(" "));
      else onFound(found, failed.length > 0 ? t("errors.skipped", { names: failed.map((one) => one.name).join(", ") }) : null, readFiles);
    });
  }

  return (
    <form
      className="grid grid-cols-[minmax(0,1fr)] gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        readAll();
      }}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
        <span className="text-sm leading-none font-medium">{t("file")}</span>
        {files.length > 0 ? (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
            {files.map((file, index) => (
              <li key={index} className="flex items-center gap-2 rounded-xl bg-muted/60 ps-3">
                <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className="min-w-0 flex-1 truncate text-sm">
                  <bdi>{file.name}</bdi>
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">{formatFileSize(file.size)}</span>
                <Button type="button" variant="ghost" size="icon" disabled={pending} aria-label={t("removeFile", { name: file.name })} onClick={() => setFiles(files.filter((_, at) => at !== index))}>
                  <X />
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
        {files.length < MAX_FILES ? (
          <label
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-input p-3 transition-colors hover:bg-muted/50",
              "has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              dragging && "border-primary bg-primary/5",
              pending && "pointer-events-none opacity-60",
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
              void addFiles([...event.dataTransfer.files]);
            }}
          >
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              multiple
              disabled={pending}
              className="sr-only"
              onChange={(event) => {
                const picked = [...(event.currentTarget.files ?? [])];
                // Cleared, so the same file can be chosen again after it was taken out.
                event.currentTarget.value = "";
                void addFiles(picked);
              }}
            />
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-muted">
              <Upload className="size-5 text-muted-foreground" aria-hidden />
            </span>
            <span className="grid min-w-0 gap-0.5">
              <span className="text-sm font-medium text-primary">{files.length > 0 ? t("moreFiles") : t("chooseFiles")}</span>
              <span className="text-xs text-muted-foreground">{t("fileLimit", { count: MAX_FILES })}</span>
            </span>
          </label>
        ) : null}
      </div>
      <Field label={t("paste")}>
        <Textarea
          rows={4}
          dir="auto"
          maxLength={MAX_PASTE}
          value={text}
          readOnly={pending}
          onChange={(event) => setText(event.target.value)}
          placeholder={t("pastePlaceholder")}
          className="max-h-48"
        />
      </Field>
      <p className="text-xs text-pretty text-muted-foreground">{t("privacy")}</p>
      {error ? (
        <p role="alert" className="animate-fade-in rounded-2xl bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : <Sparkles />}
        {pending ? (progress.of > 1 ? t("readingOf", progress) : t("reading")) : t("read")}
      </Button>
      {pending ? (
        <p role="status" className="text-center text-xs text-muted-foreground">
          {t("wait")}
        </p>
      ) : null}
    </form>
  );
}
