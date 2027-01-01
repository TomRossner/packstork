"use client";

import { FileText, LoaderCircle, Sparkles, X } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { Field } from "@/components/fields";
import { FileDrop, MAX_FILES, readyFiles } from "@/components/file-drop";
import { WrongFileNotice } from "@/components/file-route";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import type { FoundBooking } from "@/lib/actions/booking-import";
import { MAX_PASTE, newBookings } from "@/lib/booking-import";
import type { FileKind } from "@/lib/file-kinds";
import { formatFileSize } from "@/lib/image-compress";

/** A file that was read, and what was in it. */
export type ReadFile = { file: File; bookings: FoundBooking[] };
export type ReadConfirmation = (formData: FormData) => Promise<{ error: string; looksLike?: FileKind | null } | { bookings: FoundBooking[] }>;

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
  const [files, setFiles] = useState<File[]>([]);
  const [text, setText] = useState("");
  // Files without a booking that belong somewhere else.
  const [misfits, setMisfits] = useState<{ file: File; kind: FileKind }[]>([]);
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
    setMisfits([]);
    const { ready, problem } = await readyFiles(picked);
    if (problem) setError(tDocuments(`file.${problem}`));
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
    setMisfits([]);
    startTransition(async () => {
      let found: FoundBooking[] = [];
      const readFiles: ReadFile[] = [];
      const failed: { name: string; error: string }[] = [];
      const wrong: { file: File; kind: FileKind }[] = [];
      for (const [index, source] of sources.entries()) {
        setProgress({ at: index + 1, of: sources.length });
        const formData = new FormData();
        formData.set(source.field, source.value);
        // No connection rejects instead of returning an error.
        const result: Awaited<ReturnType<ReadConfirmation>> = await read(formData).catch(() => ({ error: t("errors.failed") }));
        if ("error" in result) {
          failed.push({ name: source.name, error: result.error });
          if (result.looksLike && typeof source.value !== "string") wrong.push({ file: source.value, kind: result.looksLike });
        } else {
          found = [...found, ...newBookings(found, result.bookings)];
          if (typeof source.value !== "string") readFiles.push({ file: source.value, bookings: result.bookings });
        }
      }
      if (found.length === 0) {
        setMisfits(wrong);
        // The notice says what these are, which helps more than that no booking was found.
        const others = failed.filter((one) => !wrong.some(({ file }) => file.name === one.name));
        setError([...new Set(others.map((one) => one.error))].join(" ") || null);
      } else onFound(found, failed.length > 0 ? t("errors.skipped", { names: failed.map((one) => one.name).join(", ") }) : null, readFiles);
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
          <FileDrop label={files.length > 0 ? t("moreFiles") : t("chooseFiles")} disabled={pending} onFiles={(picked) => void addFiles(picked)} />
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
      {misfits.map(({ file, kind }, index) => (
        <div key={index} className="grid gap-1">
          {files.length > 1 ? (
            <p className="truncate text-sm font-medium">
              <bdi>{file.name}</bdi>
            </p>
          ) : null}
          <WrongFileNotice kind={kind} place="booking" file={file} />
        </div>
      ))}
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
