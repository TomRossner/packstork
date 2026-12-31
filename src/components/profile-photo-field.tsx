"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { compressImage, formatFileSize, setInputFile } from "@/lib/image-compress";
import { cn } from "@/lib/utils";

const serverLimit = 5 * 1024 * 1024;

/** Picks a profile picture and shows it straight away, in place of the current one. It's kept once the form is saved. */
export function ProfilePhotoField({ person }: { person: { id: string; name: string; imageKey: string | null } }) {
  const t = useT("profile");
  const [preview, setPreview] = useState<string | null>(null);
  const pickId = useRef(0);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  async function handleChange(input: HTMLInputElement) {
    // A photo picked while another is still being resized takes its place.
    const id = ++pickId.current;
    const original = input.files?.[0];
    if (!original) {
      setStatus(null);
      setPreview(null);
      setBusy(false);
      return;
    }

    setPreview(URL.createObjectURL(original));
    setBusy(true);
    setStatus(t("photo.optimizing", { name: original.name }));
    try {
      // Avatars render at most ~100px; 512px covers high-density screens with room to spare.
      const compressed = await compressImage(original, {
        maxDimension: 512,
        lightBytes: 300 * 1024,
        keepGifsUnder: serverLimit,
      });
      if (id !== pickId.current) return;
      if (compressed !== original) setInputFile(input, compressed);
      if (compressed.size > serverLimit) {
        setStatus(t("photo.tooBig", { name: original.name }));
      } else if (compressed !== original) {
        setStatus(
          t("photo.optimized", {
            name: original.name,
            from: formatFileSize(original.size),
            to: formatFileSize(compressed.size),
          }),
        );
      } else {
        setStatus(`${original.name} · ${formatFileSize(original.size)}`);
      }
    } catch {
      if (id !== pickId.current) return;
      // The browser couldn't decode it (e.g. HEIC); upload the original and let the server validate.
      setStatus(`${original.name} · ${formatFileSize(original.size)}`);
    } finally {
      if (id === pickId.current) setBusy(false);
    }
  }

  return (
    <div className="grid gap-1.5">
      <span className="text-sm leading-none font-medium">{t("photo.label")}</span>
      <label className="group/photo grid min-w-0 cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2">
        <input
          name="file"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          onChange={(event) => void handleChange(event.currentTarget)}
        />
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- a local file, not something to optimize
          <img
            src={preview}
            alt=""
            className={cn("size-20 rounded-full object-cover transition-opacity", busy && "opacity-60")}
            // A format this browser can't show, such as HEIC: back to the current picture.
            onError={() => setPreview(null)}
          />
        ) : (
          <Avatar name={person.name} userId={person.id} imageKey={person.imageKey} size="lg" />
        )}
        <span className="grid min-w-0 justify-items-start gap-2">
          <span
            className={cn(
              buttonVariants({ variant: "outline" }),
              "group-has-focus-visible/photo:ring-4 group-has-focus-visible/photo:ring-ring/30",
              busy && "pointer-events-none opacity-60",
            )}
          >
            {status || person.imageKey ? t("photo.change") : t("photo.choose")}
          </span>
          <span className="min-w-0 text-sm [overflow-wrap:anywhere] text-muted-foreground" aria-live="polite">
            {status ?? t("photo.hint")}
          </span>
        </span>
      </label>
    </div>
  );
}
