import type { Instrumentation } from "next";

/** Runs once when the server starts. */
export async function register() {
  // Not during `next build`: a deploy builds while the old server is still working on its own runs.
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build") return;
  const [{ resumeRuns }, { reportError }] = await Promise.all([import("@/lib/plan-runs"), import("@/lib/errors")]);
  // Not waited for, so the server answers right away.
  void resumeRuns().catch((error) => reportError("runs", error, "Could not restart unfinished runs"));
}

/** Errors in pages, routes and actions that nothing else caught. Next.js logs them; this counts them. */
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { recordError } = await import("@/lib/errors");
  const digest = typeof error === "object" && error !== null && "digest" in error ? String(error.digest) : null;
  // The route's file path, such as /share/[token], never the address with the code in it.
  await recordError("server", error, { route: context.routePath.replace(/\/\([^)]+\)/g, ""), digest });
};
