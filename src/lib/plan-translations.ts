import { Prisma } from "@/generated/prisma/client";
import { isLocale, type Locale } from "@/i18n/config";
import { TRANSLATION_RUN, translationsLeft } from "@/lib/allowances";
import { reportError } from "@/lib/errors";
import { readOptions } from "@/lib/plan-prices";
import { planTexts, textsKey, withTranslations, type Translations } from "@/lib/plan-texts";
import { translateTexts, translatorModel } from "@/lib/plan-translator";
import type { PlanOption } from "@/lib/planner";
import { plannerConfigured } from "@/lib/planner-agent";
import { prisma } from "@/lib/prisma";

/*
 * Plans in the reader's language. The page shows the original and its bar asks for the translation, so a link
 * preview or a search robot opening the page doesn't start one. It's saved, so each language is done once.
 */

/** Longer than the translator's two rounds can take: one still open then was cut off by a restart. */
const CUT_OFF_MS = 150_000;
const MAX_ATTEMPTS = 3;

export type TranslationBar = { state: "start" | "working" | "failed" | "translated" | "original"; from: Locale; canRetry: boolean };

type Plan = { id: string; locale: string };
type Row = { source: string; texts: unknown; error: string | null; startedAt: Date; attempts: number };

function stateOf(row: Row | null, source: string): "start" | "working" | "failed" | "ready" {
  if (!row || row.source !== source) return "start";
  if (row.texts) return "ready";
  if (row.error) return "failed";
  if (Date.now() - row.startedAt.getTime() < CUT_OFF_MS) return "working";
  return row.attempts < MAX_ATTEMPTS ? "start" : "failed";
}

/** A plan's options as this reader sees them, and what to say about the language. No bar when they read the original's language. */
export async function translatedPlan(plan: Plan, options: PlanOption[], locale: Locale, showOriginal: boolean): Promise<{ options: PlanOption[]; bar: TranslationBar | null }> {
  const from = plan.locale;
  if (options.length === 0 || from === locale || !isLocale(from)) return { options, bar: null };
  const source = textsKey(planTexts(options));
  const row = await prisma.planTranslation.findUnique({ where: { planId_locale: { planId: plan.id, locale } } });
  const state = stateOf(row, source);
  if (state !== "ready") {
    // Without the AI there's nothing to offer.
    if (!plannerConfigured()) return { options, bar: null };
    return { options, bar: { state, from, canRetry: (row?.attempts ?? 0) < MAX_ATTEMPTS } };
  }
  if (showOriginal) return { options, bar: { state: "original", from, canRetry: false } };
  return { options: withTranslations(options, row!.texts as Translations), bar: { state: "translated", from, canRetry: false } };
}

/**
 * Claims a plan's translation for this language and returns the work to do after the response. Null when it's
 * done or under way, and false when it can't be started. Two people opening the link at once start only one.
 */
export async function claimTranslation(where: Prisma.TripPlanWhereInput, locale: Locale): Promise<(() => Promise<void>) | null | false> {
  if (!plannerConfigured()) return false;
  const plan = await prisma.tripPlan.findFirst({ where, select: { id: true, ownerId: true, locale: true, options: true } });
  const from = plan?.locale;
  if (!plan || !isLocale(from) || from === locale) return false;
  const texts = planTexts(readOptions(plan.options));
  if (texts.length === 0) return false;
  const source = textsKey(texts);
  const key = { planId: plan.id, locale };
  const row = await prisma.planTranslation.findUnique({ where: { planId_locale: key } });
  const state = stateOf(row, source);
  if (state === "ready" || state === "working") return null;
  const again = row?.source === source;
  if (again && row!.attempts >= MAX_ATTEMPTS) return false;
  if (!(await translationsLeft())) return false;

  const startedAt = new Date();
  const claim = { source, texts: Prisma.DbNull, error: null, startedAt, attempts: again ? row!.attempts + 1 : 1 };
  const { count } = row
    ? await prisma.planTranslation.updateMany({ where: { id: row.id, startedAt: row.startedAt }, data: claim })
    : await prisma.planTranslation.createMany({ data: [{ ...key, ...claim }], skipDuplicates: true });
  if (count === 0) return null;

  return async () => {
    try {
      const result = await translateTexts(texts, from, locale);
      if (result.error) reportError("translation", result.error, "Plan translation failed");
      // Only if this is still the latest try: the plans may have been made again meanwhile.
      await prisma.planTranslation.updateMany({
        where: { ...key, source, startedAt },
        data: result.translations ? { texts: result.translations } : { error: "failed" },
      });
      // Without the plan, whose latest run says when its prices were checked.
      await prisma.planRun.create({
        data: {
          userId: plan.ownerId,
          kind: TRANSLATION_RUN,
          model: translatorModel(),
          inputTokens: result.inputTokens,
          outputTokens: result.outputTokens,
          ms: Math.max(1, Date.now() - startedAt.getTime()),
          error: result.error ? "Translation failed" : null,
        },
      });
    } catch (error) {
      reportError("translation", error, "Could not save a plan translation");
    }
  };
}
