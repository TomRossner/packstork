// Browser-only helpers for shrinking images before upload.

export function formatFileSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))}KB` : `${(bytes / 1024 / 1024).toFixed(1)}MB`;
}

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Resize an image to fit maxDimension and re-encode it as WebP (JPEG where WebP encoding isn't supported).
 * Returns the original file when it's already small enough, isn't a decodable image, or compression doesn't help.
 * Small GIFs are kept as-is so animation survives.
 */
export async function compressImage(
  file: File,
  { maxDimension, lightBytes, quality = 0.85, keepGifsUnder }: {
    maxDimension: number;
    lightBytes: number;
    quality?: number;
    keepGifsUnder?: number;
  },
): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  if (file.type === "image/gif" && keepGifsUnder !== undefined && file.size <= keepGifsUnder) return file;

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= lightBytes) {
    bitmap.close();
    return file;
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    return file;
  }
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  // Safari can't encode WebP and silently returns PNG, so fall back to JPEG there.
  let blob = await canvasBlob(canvas, "image/webp", quality);
  let type = "image/webp";
  if (!blob || blob.type !== "image/webp") {
    blob = await canvasBlob(canvas, "image/jpeg", quality);
    type = "image/jpeg";
  }
  if (!blob || blob.size >= file.size) return file;

  const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
  return new File([blob], `${baseName}.${type === "image/webp" ? "webp" : "jpg"}`, { type });
}

/** A photo drawn the right way up, at most `maxDimension` on its longer side. Throws when the browser can't open it. */
export async function photoCanvas(file: File, maxDimension: number) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

/** A canvas, or a part of it given in fractions, as a JPEG file. */
export async function canvasFile(canvas: HTMLCanvasElement, name: string, part?: { left: number; top: number; right: number; bottom: number }) {
  let source = canvas;
  if (part) {
    // A little room around it, since the edges are estimates.
    const room = 0.015;
    const [left, top] = [Math.max(0, part.left - room), Math.max(0, part.top - room)];
    const [right, bottom] = [Math.min(1, part.right + room), Math.min(1, part.bottom + room)];
    const [width, height] = [(right - left) * canvas.width, (bottom - top) * canvas.height];
    const scale = Math.min(1, 900 / Math.max(width, height));
    source = document.createElement("canvas");
    source.width = Math.max(1, Math.round(width * scale));
    source.height = Math.max(1, Math.round(height * scale));
    source.getContext("2d")?.drawImage(canvas, left * canvas.width, top * canvas.height, width, height, 0, 0, source.width, source.height);
  }
  const blob = await canvasBlob(source, "image/jpeg", 0.85);
  if (!blob) throw new Error("No image");
  return new File([blob], name, { type: "image/jpeg" });
}

/** Swap the file held by a file input, e.g. after compressing it or receiving it from a drop. */
export function setInputFile(input: HTMLInputElement, file: File) {
  const transfer = new DataTransfer();
  transfer.items.add(file);
  input.files = transfer.files;
}
