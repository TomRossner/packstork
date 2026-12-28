"use client";

import { useEffect } from "react";
import { sendError } from "@/lib/send-error";

/** Reports errors in the app's own code that no error page catches, such as in a button's handler. */
export function ErrorListener() {
  useEffect(() => {
    // Browser extensions fail on the same page; only code served by the app counts.
    const ours = (error: unknown) => error instanceof Error && Boolean(error.stack?.includes(`${window.location.origin}/_next/`));
    const onError = (event: ErrorEvent) => {
      if (ours(event.error)) sendError(event.error);
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      if (ours(event.reason)) sendError(event.reason);
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
