"use client";

import { useSyncExternalStore } from "react";
import type { FileKind } from "@/lib/file-kinds";

/*
 * Asks for the "Add any document" dialog of a trip. It's kept outside the page, so a file added on the wrong page,
 * even one without a trip, is still there when the trip opens.
 */
export type SorterRequest = { id: number; tripId: string; open: boolean; file: File | null; kind: FileKind | null };

let request: SorterRequest | null = null;
const listeners = new Set<() => void>();

function set(next: SorterRequest | null) {
  request = next;
  for (const listener of listeners) listener();
}

export function openSorter(tripId: string, file: File | null = null, kind: FileKind | null = null) {
  set({ id: (request?.id ?? 0) + 1, tripId, open: true, file, kind });
}

/** Keeps the request while the dialog fades out; only its `open` changes. */
export function closeSorter() {
  if (request?.open) set({ ...request, open: false });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useSorterRequest() {
  return useSyncExternalStore(
    subscribe,
    () => request,
    () => null,
  );
}
