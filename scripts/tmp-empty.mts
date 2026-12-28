if (!process.env.DATABASE_URL?.endsWith("packstork_phase4_check")) throw new Error("wrong database");
const { prisma } = await import("../src/lib/prisma");
const user = await prisma.user.findUniqueOrThrow({ where: { email: "check@example.com" } });
await prisma.trip.upsert({ where: { id: "trip2" }, update: {}, create: { id: "trip2", name: "Empty trip", startDate: new Date("2027-05-01"), endDate: new Date("2027-05-05"), baseCurrency: "EUR", joinToken: "k".repeat(32), ownerId: user.id, members: { create: [{ userId: user.id, role: "ADMIN", status: "ACCEPTED" }] } } });
console.log("ok"); process.exit(0);
