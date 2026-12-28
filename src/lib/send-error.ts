/** Failures that say something about the connection, not the app. */
const CONNECTION = /failed to fetch|load failed|networkerror|network request failed|aborted|the operation was aborted/i;
const sent = new Set<string>();

/** Tells the server about an error in this browser, once each and only a few per visit. */
export function sendError(error: unknown, digest?: string) {
  const message = error instanceof Error ? error.message : String(error ?? "");
  if (!message || !navigator.onLine || CONNECTION.test(message) || sent.has(message) || sent.size >= 5) return;
  sent.add(message);
  void fetch("/api/errors", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: message.slice(0, 2000),
      stack: error instanceof Error ? error.stack?.slice(0, 8000) : null,
      digest,
      path: window.location.pathname.slice(0, 500),
    }),
    keepalive: true,
  }).catch(() => {});
}
