import { NoObjectGeneratedError, type LanguageModelUsage } from "ai";
import { addUsage, NO_TOKENS } from "@/lib/ai-cost";
import { reportError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

export type ReadKind = "document" | "policy" | "receipt" | "clothing" | "budget" | "booking" | "sort" | "packing";
/** Who an AI call is made for, and what it's for. */
export type Reader = { userId: string; kind: ReadKind };

/** Keeps what one AI call used, to know what each person costs. Nothing about the file. Doesn't hold up the call it's about. */
export function recordRead({ userId, kind }: Reader, model: string, usage: LanguageModelUsage | undefined) {
  if (!usage) return;
  const tokens = { ...NO_TOKENS };
  addUsage(tokens, usage);
  prisma.aiRead.create({ data: { userId, kind, model, ...tokens } }).catch((error) => reportError("events", error, "Could not record an AI read"));
}

/** What a call that failed had used, when that's known: an answer in the wrong form is paid for too. */
export const failedUsage = (error: unknown) => (NoObjectGeneratedError.isInstance(error) ? error.usage : undefined);
