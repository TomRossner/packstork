if (!process.env.DATABASE_URL?.endsWith("packstork_phase4_check")) throw new Error("wrong database");
const { prisma } = await import("../src/lib/prisma");
const { finishAssistantRun } = await import("../src/lib/plan-runs");
const person = (email: string, name: string) => prisma.user.create({ data: { email, name, birthDate: new Date("1990-01-01"), emailVerified: new Date() } });
await prisma.user.deleteMany();
const user = await person("check@example.com", "Dana Check");
const other = await person("new@example.com", "Noa New");
const d = (s: string) => new Date(s + (s.length === 10 ? "T00:00:00Z" : ":00Z"));
const trip = await prisma.trip.create({ data: {
  id: "trip1", name: "Tignes week", startDate: d("2027-03-13"), endDate: d("2027-03-20"), baseCurrency: "EUR", countries: ["FR"], joinToken: "j".repeat(32), purpose: "ski", ownerId: user.id,
  members: { create: [{ userId: user.id, role: "ADMIN", status: "ACCEPTED" }, { userId: other.id, role: "MEMBER", status: "ACCEPTED" }] as never },
  destinations: { create: [{ id: "dest1", name: "Tignes", lat: 45.468, lng: 6.906, startDate: d("2027-03-13"), endDate: d("2027-03-20"),
    activities: { create: [{ id: "act1", title: "Snowshoe walk", tags: [], startAt: d("2027-03-18T10:00") }] },
    weatherDays: { create: [["2027-03-17", -8, 1, 0, "clear"], ["2027-03-18", -2, 4, 14, "rain"]].map(([date, tempMin, tempMax, precipitation, condition]) => ({ date: d(date as string), tempMin, tempMax, precipitation, windSpeed: 10, condition, weatherCode: 1 })) as never } }] },
  stays: { create: [
    { id: "stayBooked", name: "Résidence Le Lac", checkIn: d("2027-03-13T16:00"), checkOut: d("2027-03-17T10:00"), status: "BOOKED", confirmation: "X1" },
    { id: "stayIdea", name: "Hôtel Les Suites du Nevada", checkIn: d("2027-03-17T16:00"), checkOut: d("2027-03-20T10:00"), status: "IDEA", priceEstimate: 1450, priceCurrency: "EUR", bookingUrl: "https://example.com" }] },
  flights: { create: [{ airline: "easyJet", flightNumber: "U21234", fromAirport: "TLV", toAirport: "GVA", departAt: d("2027-03-13T06:00"), arriveAt: d("2027-03-13T09:25"), travelers: { create: [{ userId: user.id }] } }] },
  scheduleItems: { create: [{ id: "plan1", kind: "DINNER", title: "Dinner at Le Coffee", startAt: d("2027-03-14T19:30") }] },
  tasks: { create: [{ id: "task1", title: "Reserve ski rental", daysBefore: 21, createdById: user.id }, { id: "task2", title: "Buy beach towels", daysBefore: 7, createdById: user.id, sortOrder: 1 }] },
  sharedPackingItems: { create: [{ id: "pack1", name: "Sunscreen SPF 50", category: "TOILETRIES" }, { id: "pack2", name: "Beach umbrella", category: "OTHER", sortOrder: 1 }] },
  budgetTables: { create: [{ title: "Stays", kind: "LODGING", currency: "EUR", rows: { create: [{ id: "row1", label: "Hotel Nevada, 3 nights", amount: 1450 }] } }] },
  policies: { create: [{ userId: user.id, provider: "SecretInsurer", type: "TRAVEL", policyNumber: "SECRET-1", startDate: d("2027-03-13"), endDate: d("2027-03-18") }] },
} });
const ASK = {
  stays: "Swap the stays we haven't booked for cheaper ones.",
  schedule: "It might rain on Thursday: swap the outdoor plan for something indoors.",
  map: "Suggest a place worth adding to this trip.",
  packing: "Take off what we won't need and add what's missing.",
  money: "What's missing from our budget plan? And replace the hotel row with 1200 euros.",
  insurance: "Do our policies cover all the trip's dates?",
  todos: "Take out to-dos we no longer need.",
} as const;
await Promise.all(Object.entries(ASK).map(async ([section, request]) => {
  const run = await prisma.planRun.create({ data: { userId: user.id, kind: "assistant", model: "check" } });
  const saved = await prisma.assistantRequest.create({ data: { tripId: trip.id, userId: user.id, runId: run.id, request, section, locale: "en" } });
  await finishAssistantRun({ requestId: saved.id, runId: run.id, userId: user.id, tripId: trip.id, request, section: section as never, locale: "en" });
}));
for (const r of await prisma.assistantRequest.findMany({ include: { run: true } })) {
  console.log(`\n=== ${r.section} ${r.status} ${r.run!.ms}ms searches ${r.run!.searches} tokens ${r.run!.inputTokens} ${r.run!.error ?? ""}\n${r.summary}`);
  for (const op of r.operations as Record<string, any>[]) console.log(" -", op.op, op.name ?? op.title ?? op.label ?? "", op.amount ?? op.price?.amount ?? "", op.target ? `[target ${op.target.kind}: ${op.target.name}]` : "", op.why ?? op.note ?? "");
}
process.exit(0);
