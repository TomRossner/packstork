"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

/** Marks a problem report as fixed, or opens it again. */
export async function setReportFixed(reportId: string, fixed: boolean) {
  await requireAdmin();
  const { count } = await prisma.problemReport.updateMany({ where: { id: reportId }, data: { fixedAt: fixed ? new Date() : null } });
  if (count === 0) return { error: "That report is gone." };
  revalidatePath("/dashboard");
}
