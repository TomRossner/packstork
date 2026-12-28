if (!process.env.DATABASE_URL?.endsWith("packstork_phase4_check")) throw new Error("wrong database");
const { tripSnapshot } = await import("../src/lib/plan-runs");
const { runAssistant } = await import("../src/lib/assistant-agent");
const { searchBudget } = await import("../src/lib/search-budget");
const trip = (await tripSnapshot("trip1"))!;
console.log(JSON.stringify(trip).includes("SECRET") || JSON.stringify(trip).includes("Dana") || JSON.stringify(trip).includes("SecretInsurer") ? "LEAK" : "no names, policy numbers or insurers in what's sent");
await Promise.all(([["map", "Add Annecy as a stop for our last night."], ["packing", "Take off what we won't need and add what's missing."], ["stays", "Remove Résidence Le Lac, we changed our minds."]] as const).map(async ([section, q]) => {
  const r = await runAssistant(trip, q, section, "en", searchBudget(3, async () => true), () => {});
  console.log(`\n== ${section}\n${r.error ?? r.proposal!.summary}\n${JSON.stringify(r.proposal?.operations.map((o) => [o.op, (o as any).name ?? (o as any).item ?? (o as any).title, (o as any).replaces]))}`);
}));
process.exit(0);
