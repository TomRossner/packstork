import { PackingBoard } from "@/components/packing-list";
import { SectionStorbert } from "@/components/section-storbert";
import { plannerConfigured } from "@/lib/planner-agent";
import { getT } from "@/i18n/server";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";
import { navTitle } from "@/lib/page-title";

export const generateMetadata = () => navTitle("packing");

export const maxDuration = 60;

export default async function PackingPage({
  params,
  searchParams,
}: {
  params: Promise<{ tripId: string }>;
  searchParams: Promise<{ for?: string | string[] }>;
}) {
  const { tripId } = await params;
  const { user } = await requireTrip(tripId);
  const { for: forId } = await searchParams;
  const members = await prisma.tripMember.findMany({
    where: { tripId, status: "ACCEPTED" },
    orderBy: { role: "asc" },
    select: { user: { select: { id: true, name: true, guestTripId: true } } },
  });
  // Travelers without an account can't pack for themselves here, so anyone on the trip can pack for them.
  const guests = members.map((member) => member.user).filter((member) => member.guestTripId);
  const guest = guests.find((member) => member.id === forId) ?? null;
  const packerId = guest?.id ?? user.id;
  const tMoney = await getT("money");
  const [bags, closet, list, savedLists] = await Promise.all([
    prisma.luggage.findMany({
      where: { tripId, userId: packerId },
      include: {
        items: {
          orderBy: { createdAt: "asc" },
          include: { closetItem: { select: { slot: true } } },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.closetItem.findMany({
      where: { userId: packerId },
      orderBy: { name: "asc" },
      select: { id: true, name: true, slot: true },
    }),
    prisma.sharedPackingItem.findMany({
      where: { tripId },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: {
        bringer: { select: { id: true, name: true, imageKey: true, guestTripId: true } },
        checks: {
          include: {
            user: { select: { id: true } },
            packingItem: { select: { packed: true, luggageId: true } },
          },
        },
      },
    }),
    // Always the viewer's own, also while they pack for someone else.
    prisma.savedPackingList.findMany({
      where: { userId: user.id },
      orderBy: { name: "asc" },
      select: { id: true, name: true, items: { orderBy: { sortOrder: "asc" }, select: { name: true } } },
    }),
  ]);

  // What everyone brings for themselves, and what the group needs once.
  const shared = list.filter((item) => !item.onePerson);
  const packedByUser = new Map<string, number>();
  for (const item of shared) {
    for (const check of item.checks) {
      if (!check.packingItem?.packed) continue;
      packedByUser.set(check.user.id, (packedByUser.get(check.user.id) ?? 0) + 1);
    }
  }

  return (
    <PackingBoard
      // Another person's bags start from a clean slate: no half-open dialogs or picked bags carried over.
      key={packerId}
      tripId={tripId}
      guest={guest ? { id: guest.id, name: guest.name } : null}
      guests={guests.map(({ id, name }) => ({ id, name }))}
      storbert={plannerConfigured() ? <SectionStorbert tripId={tripId} section="packing" /> : null}
      bags={bags.map((bag) => ({
        id: bag.id,
        name: bag.name,
        kind: bag.kind,
        items: bag.items.map((item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          quantity: item.quantity,
          packed: item.packed,
          closetItemId: item.closetItemId,
          slot: item.closetItem?.slot ?? null,
          note: item.note,
        })),
      }))}
      closet={closet}
      savedLists={savedLists.map((saved) => ({ id: saved.id, name: saved.name, items: saved.items.map((item) => item.name) }))}
      sharedItems={shared.map((item) => {
        const mine = item.checks.find((check) => check.user.id === packerId);
        return {
          id: item.id,
          name: item.name,
          category: item.category,
          quantity: item.quantity,
          packed: Boolean(mine?.packingItem?.packed),
          packedCount: item.checks.filter((check) => check.packingItem?.packed).length,
          // The bag for this item: where your copy is, or the bag you picked for it.
          bagId: mine?.packingItem?.luggageId ?? mine?.luggageId ?? null,
          inBag: Boolean(mine?.packingItem),
        };
      })}
      groupItems={list
        .filter((item) => item.onePerson)
        .map((item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          quantity: item.quantity,
          bringer: item.bringer && { id: item.bringer.id, name: item.bringer.name, imageKey: item.bringer.imageKey },
          // Whoever brings it checks it off. Anyone can for a traveler without an account.
          canPack: item.bringerId === user.id || Boolean(item.bringer?.guestTripId),
          packed: item.checks.some((check) => check.user.id === item.bringerId && check.packingItem?.packed),
        }))}
      viewerId={user.id}
      travelers={members.map((member) => ({
        id: member.user.id,
        name: member.user.name ?? tMoney("balance.traveler"),
        packed: packedByUser.get(member.user.id) ?? 0,
      }))}
      dev={process.env.NODE_ENV !== "production"}
    />
  );
}
