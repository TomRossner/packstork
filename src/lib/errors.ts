import { createHash } from "node:crypto";
import { cleanRoute, errorIdentity, errorMessage, errorStack } from "@/lib/error-text";
import { prisma } from "@/lib/prisma";
import { takeRateLimit } from "@/lib/rate-limit";
import { release } from "@/lib/release";

type Details = { route?: string | null; digest?: string | null; stack?: string | null };

/** Errors kept an hour, so a loop or someone posting made-up ones can't fill the database. */
const HOURLY = 500;

/** Counts an error in the database. Never throws: an error here mustn't hide the first one. */
export async function recordError(source: string, error: unknown, details: Details = {}) {
  if (!takeRateLimit("errors", HOURLY, 60 * 60 * 1000).ok) return;
  const message = errorMessage(error);
  const route = cleanRoute(details.route);
  const stack = errorStack(details.stack ?? (error instanceof Error ? error.stack : null));
  const fingerprint = createHash("sha256").update(errorIdentity(source, route, message)).digest("hex").slice(0, 32);
  const latest = { message, stack, digest: details.digest?.slice(0, 80) ?? null, release: release(), lastSeenAt: new Date() };
  try {
    await prisma.appError.upsert({
      where: { fingerprint },
      create: { fingerprint, source, route, ...latest },
      update: { ...latest, count: { increment: 1 } },
    });
  } catch (failure) {
    console.error("[errors] Could not save an error:", errorMessage(failure));
  }
}

/** Logs a failure the app recovered from, such as a search service that didn't answer, and counts it. */
export function reportError(source: string, error: unknown, what = "Failed") {
  console.error(`[${source}] ${what}:`, error instanceof Error ? error.message : error);
  void recordError(source, error instanceof Error ? error : `${what}: ${String(error)}`, {
    stack: error instanceof Error ? error.stack : null,
  });
}
