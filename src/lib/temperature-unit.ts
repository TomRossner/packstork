import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/trip-access";

/** Whether whoever is signed in reads temperatures in °F. */
export const readsFahrenheit = cache(async () => {
  const user = await currentUser();
  if (!user) return false;
  const saved = await prisma.user.findUnique({ where: { id: user.id }, select: { fahrenheit: true } });
  return saved?.fahrenheit ?? false;
});
