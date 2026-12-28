if (!process.env.DATABASE_URL?.endsWith("packstork_phase4_check")) throw new Error("wrong database");
const { prisma } = await import("../src/lib/prisma");
const user = await prisma.user.findUniqueOrThrow({ where: { email: "check@example.com" } });
const run = await prisma.planRun.create({ data: { userId: user.id, kind: "assistant", model: "check", status: "DONE" as never } }).catch(() => null);
const base = await prisma.assistantRequest.findFirstOrThrow({ where: { section: "stays" } });
const ops = base.operations as Record<string, unknown>[];
const { target: _t, replaces: _r, ...stay } = ops.find((o) => o.op === "addStay")! as Record<string, unknown>;
await prisma.assistantRequest.create({ data: { tripId: "trip1", userId: user.id, runId: run?.id, request: "Add a stay with a position", section: "stays", locale: "en", status: "READY", summary: "One more stay.", operations: [{ ...stay, name: "Hotel Check" }] as never } });
console.log("seeded"); process.exit(0);
