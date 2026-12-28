import { notFound } from "next/navigation";
import { isAdminEmail } from "@/lib/admin-emails";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/trip-access";

/** Whoever runs the app. Anyone else gets the same page as for an address that doesn't exist. */
export async function requireAdmin() {
  const sessionUser = await requireUser();
  // From the database, not the session, so a changed or unconfirmed address never counts.
  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: { id: true, email: true, emailVerified: true, timeZone: true },
  });
  if (!user?.emailVerified || !isAdminEmail(user.email)) notFound();
  return user;
}
