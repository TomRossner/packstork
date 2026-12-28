"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { getLocale, getT } from "@/i18n/server";
import { cleanRoute } from "@/lib/error-text";
import { recordEvent } from "@/lib/events";
import { LEGAL } from "@/lib/legal";
import { deliverReportMail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { takeRateLimit } from "@/lib/rate-limit";
import { release } from "@/lib/release";
import { clientAddress } from "@/lib/request-address";
import { currentUser } from "@/lib/trip-access";

const HOUR_MS = 60 * 60 * 1000;

/** Saves what someone sent with "Report a problem" and emails it to whoever runs the app. Works signed out too. */
export async function reportProblem(_: unknown, formData: FormData) {
  const t = await getT("report");
  const user = await currentUser();
  const message = String(formData.get("message") ?? "").trim().slice(0, 2000);
  if (message.length < 5) return { error: t("errors.empty") };
  if (!takeRateLimit(`report:${user?.id ?? (await clientAddress())}`, 5, HOUR_MS).ok) return { error: t("errors.tooMany") };

  const report = await prisma.problemReport.create({
    data: {
      userId: user?.id ?? null,
      message,
      route: cleanRoute(String(formData.get("path") ?? "").slice(0, 500)),
      digest: String(formData.get("digest") ?? "").slice(0, 80) || null,
      userAgent: (await headers()).get("user-agent")?.slice(0, 300) ?? null,
      locale: await getLocale(),
      release: release(),
    },
  });
  if (user) recordEvent("problemReported", { userId: user.id }, {});

  const to = process.env.REPORTS_EMAIL?.trim() || LEGAL.email;
  if (to) {
    after(() =>
      deliverReportMail(to, user?.email ?? null, [
        message,
        "",
        `Page: ${report.route ?? "unknown"}`,
        `Error code: ${report.digest ?? "none"}`,
        `Browser: ${report.userAgent ?? "unknown"}`,
        `Language: ${report.locale}`,
        `Release: ${report.release}`,
        `Report: ${report.id}`,
        user ? "Reply to this email to answer them." : "Sent by someone who wasn't signed in.",
      ]),
    );
  }
  return { ok: true as const, message: t("thanks") };
}
