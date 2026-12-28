import { createServer } from "node:http";
import { encode } from "next-auth/jwt";
if (!process.env.DATABASE_URL?.endsWith("packstork_phase4_check")) throw new Error("wrong database");
const { prisma } = await import("../src/lib/prisma");
const jar: Record<string, string> = {};
for (const [key, email] of [["check", "check@example.com"], ["fresh", "new@example.com"]]) { const u = await prisma.user.findUniqueOrThrow({ where: { email } }); jar[key] = await encode({ token: { id: u.id, sub: u.id, name: u.name, email: u.email, sessionVersion: 0 }, secret: process.env.AUTH_SECRET!, salt: "authjs.session-token" }); }
console.log("ready");
createServer(async (q, s) => {
  const url = new URL(q.url!, "http://x");
  if (url.pathname === "/book") { await prisma.stay.updateMany({ where: { status: "IDEA" }, data: { status: "BOOKED" } }); return void s.end("booked"); }
  if (url.pathname === "/unbook") { await prisma.stay.updateMany({ where: { id: "stayIdea" }, data: { status: "IDEA" } }); return void s.end("unbooked"); }
  if (url.pathname === "/state") return void s.end(JSON.stringify({
    stays: await prisma.stay.findMany({ select: { name: true, status: true, lat: true, destinationId: true } }), activities: await prisma.activity.findMany({ select: { title: true } }),
    tasks: await prisma.tripTask.findMany({ select: { title: true, assigneeId: true } }), packing: (await prisma.sharedPackingItem.findMany()).map((p) => p.name),
    rows: await prisma.budgetRow.findMany({ select: { id: true, label: true, amount: true } }), places: await prisma.destination.findMany({ select: { name: true, lat: true } }),
    notices: await prisma.notification.findMany({ select: { body: true } }), events: await prisma.appEvent.findMany({ where: { name: { startsWith: "assistant" } }, select: { name: true, props: true } }),
  }, null, 1));
  s.writeHead(302, { "set-cookie": [`authjs.session-token=${jar[url.searchParams.get("as") ?? "check"]}; Path=/; HttpOnly; SameSite=Lax`, `duffle-locale=${url.searchParams.get("l") ?? "en"}; Path=/`, "duffle-cookie-notice=1; Path=/"], location: "http://127.0.0.1:3105" + (url.searchParams.get("to") ?? "/trips") }).end();
}).listen(3106, "127.0.0.1");
setTimeout(() => process.exit(), 3000000);
