import { translatorFor } from "@/i18n/server";
import { dirOf, isLocale, DEFAULT_LOCALE } from "@/i18n/config";
import { CURRENCIES } from "@/lib/currencies";
import { dateKey, formatDateLong, formatDateRange, formatTime } from "@/lib/dates";
import { telHref } from "@/lib/emergency";
import { EXPENSE_CATEGORY_LABELS, EXPENSE_GROUPS } from "@/lib/expense-categories";
import { orderDay, type DayPlan } from "@/lib/day-order";
import { flightPlan, itemPlan, stayPlan, stayTimeLabel, transportPlan } from "@/lib/day-plans";
import { prisma } from "@/lib/prisma";
import { transportName } from "@/lib/transport";
import { tripEmergency } from "@/lib/trip-emergency";

/** Trips are kept on the device from this many days before they start until they end. */
export const OFFLINE_DAYS_AHEAD = 14;
const DAY = 86_400_000;

type Entry = { time: string; title: string; detail: string | null; lines: string[] };

/**
 * What the offline page shows of each trip that is on or about to start: its days with every plan already
 * put into words in the traveler's language, the stays, the packing, who to call in an emergency, the documents to open, and what the form for an expense needs. Built on the server so
 * the offline page (plain HTML, no app code) only lays it out.
 */
export async function offlineSnapshot(userId: string, localeRaw: string | null, now = new Date()) {
  const locale = isLocale(localeRaw) ? localeRaw : DEFAULT_LOCALE;
  const t = translatorFor(locale, "offline");
  const tTransport = translatorFor(locale, "transport");
  const tLabels = translatorFor(locale, "labels");
  const tEmergency = translatorFor(locale, "emergency");
  const tPacking = translatorFor(locale, "packing");
  const tCommon = translatorFor(locale, "common");
  const you = tCommon("you");
  const today = new Date(`${dateKey(now)}T00:00:00Z`);
  const trips = await prisma.trip.findMany({
    where: {
      members: { some: { userId, status: "ACCEPTED" } },
      endDate: { gte: today },
      startDate: { lte: new Date(today.getTime() + OFFLINE_DAYS_AHEAD * DAY) },
    },
    orderBy: { startDate: "asc" },
    include: {
      members: { where: { status: "ACCEPTED" }, select: { user: { select: { id: true, name: true } } } },
      destinations: { orderBy: { startDate: "asc" }, include: { activities: { where: { startAt: { not: null } }, include: { travelers: { select: { userId: true, user: { select: { name: true } } } } } } } },
      // The offline copy is what's booked; planner ideas need a connection to book anyway.
      flights: { where: { status: "BOOKED" }, include: { travelers: { select: { userId: true, user: { select: { name: true } } } } } },
      transports: { where: { status: "BOOKED" }, include: { travelers: { select: { userId: true, user: { select: { name: true } } } } } },
      stays: { where: { status: "BOOKED" }, orderBy: { checkIn: "asc" }, include: { destination: { select: { name: true } }, travelers: { select: { userId: true, user: { select: { name: true } } } } } },
      scheduleItems: { include: { travelers: { select: { userId: true, user: { select: { name: true } } } } } },
      luggage: { where: { userId }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], include: { items: { orderBy: { createdAt: "asc" } } } },
      sharedPackingItems: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: { bringer: { select: { id: true, name: true } }, checks: { select: { userId: true, packingItem: { select: { packed: true } } } } },
      },
      documents: { select: { id: true, title: true, storageKey: true, mimeType: true } },
      documentAttachments: {
        where: { personalDocument: { userId } },
        select: { personalDocument: { select: { id: true, title: true, storageKey: true, mimeType: true, documentNumber: true } } },
      },
    },
  });

  const emergencies = await Promise.all(trips.map((trip) => tripEmergency(trip, locale)));
  const emergency = ({ countries, policies, travelers }: (typeof emergencies)[number]) => ({
    countries: countries.map((country) => ({
      name: country.name,
      lines: country.lines.map((line) => ({
        number: line.number,
        tel: telHref(line.number),
        label: line.services === "all" ? tEmergency("numbers.all") : line.services.map((service) => tEmergency(`numbers.${service}`)).join(" · "),
      })),
      embassies: country.embassies.flatMap(({ forName, contact }) =>
        contact
          ? [{ title: tEmergency("embassy.title", { country: forName }), name: contact.name, address: contact.address, phone: contact.phone, tel: contact.phone && telHref(contact.phone) }]
          : [],
      ),
    })),
    policies: policies.map((policy) => ({
      provider: policy.provider,
      traveler: policy.user.name,
      number: policy.policyNumber ? `${tEmergency("insurance.number")}: ${policy.policyNumber}` : null,
      phone: policy.hotline,
      tel: policy.hotline && telHref(policy.hotline),
    })),
    allergies: travelers.flatMap((traveler) => (traveler.allergies ? [{ name: traveler.name, text: traveler.allergies }] : [])),
  });

  return {
    savedAt: now.toISOString(),
    lang: locale,
    dir: dirOf(locale),
    labels: {
      title: t("title"),
      intro: t("intro"),
      saved: t("saved"),
      back: t("back"),
      stays: t("stays"),
      documents: t("documents"),
      travelers: t("travelers"),
      nothing: t("nothing"),
      none: t("none"),
      retry: t("retry"),
      emergency: tEmergency("title"),
      numbersMissing: tEmergency("numbers.missing"),
      numbersHint: tEmergency("numbers.hint"),
      insurance: translatorFor(locale, "nav")("insurance"),
      allergies: tEmergency("allergies.title"),
      packing: translatorFor(locale, "nav")("packing"),
      everyone: tPacking("shared.title"),
      group: tPacking("group.title"),
      expense: {
        add: t("expense.add"),
        hint: t("expense.hint"),
        title: t("expense.title"),
        amount: t("expense.amount"),
        currency: t("expense.currency"),
        date: t("expense.date"),
        category: t("expense.category"),
        paidBy: t("expense.paidBy"),
        sharedBy: t("expense.sharedBy"),
        notes: t("expense.notes"),
        save: t("expense.save"),
        cancel: t("expense.cancel"),
        waiting: t("expense.waiting"),
        remove: t("expense.remove"),
        missing: t("expense.missing"),
        notSaved: t("expense.notSaved"),
      },
    },
    currencies: [...CURRENCIES],
    categories: EXPENSE_GROUPS.map((group) => ({
      label: tLabels.dynamic(`expenseGroups.${group.id}`, undefined, group.label),
      items: group.items.map((id) => ({ id, label: tLabels.dynamic(`expenseCategories.${id}`, undefined, EXPENSE_CATEGORY_LABELS[id]) })),
    })),
    trips: trips.map((trip, index) => {
      const days = new Map<string, { plan: DayPlan; entry: Entry }[]>();
      const add = (plan: DayPlan, entry: Entry) => {
        const key = dateKey(plan.at);
        days.set(key, [...(days.get(key) ?? []), { plan, entry }]);
      };
      const names = (thing: { travelers: { user: { name: string } }[] }) => thing.travelers.map((traveler) => traveler.user.name).join(", ") || null;
      const code = (value: string | null) => (value ? t("confirmation", { code: value }) : null);
      const lines = (...parts: (string | null)[]) => parts.filter((line): line is string => Boolean(line));
      for (const flight of trip.flights) {
        add(flightPlan(flight), {
          time: formatTime(flight.departAt),
          title: `${flight.airline} ${flight.flightNumber}`,
          detail: `${flight.fromAirport}${flight.fromTerminal ? ` T${flight.fromTerminal}` : ""} → ${flight.toAirport}${flight.toTerminal ? ` T${flight.toTerminal}` : ""} · ${t("arrives", { time: formatTime(flight.arriveAt) })}`,
          lines: [code(flight.confirmation), flight.seats ? t("seats", { seats: flight.seats }) : null, names(flight)].filter(
            (line): line is string => Boolean(line),
          ),
        });
      }
      for (const transport of trip.transports) {
        add(transportPlan(transport), {
          time: formatTime(transport.departAt),
          title: transportName(transport, tTransport),
          detail: `${[transport.fromName, transport.toName].filter(Boolean).join(" → ")} · ${t("arrives", { time: formatTime(transport.arriveAt) })}`,
          lines: [code(transport.confirmation), transport.seats ? t("seats", { seats: transport.seats }) : null, transport.notes].filter(
            (line): line is string => Boolean(line),
          ),
        });
      }
      for (const stay of trip.stays) {
        add(stayPlan(stay, "in", stay.destination?.name), { time: "", title: t("checkIn", { name: stay.name }), detail: stay.address, lines: lines(names(stay)) });
        add(stayPlan(stay, "out", stay.destination?.name), { time: "", title: t("checkOut", { name: stay.name }), detail: stay.address, lines: lines(names(stay)) });
      }
      for (const item of trip.scheduleItems) {
        add(
          itemPlan(item),
          {
            time: item.allDay ? t("allDay") : `${formatTime(item.startAt)}${item.endAt ? `–${formatTime(item.endAt)}` : ""}`,
            title: item.title,
            detail: [tLabels.dynamic(`planKinds.${item.kind}`, undefined, item.kind), [item.placeName, item.toPlaceName].filter(Boolean).join(" → ")]
              .filter(Boolean)
              .join(" · "),
            lines: lines(names(item), item.notes),
          },
        );
      }
      for (const destination of trip.destinations) {
        for (const activity of destination.activities) {
          add(
            { at: activity.startAt!, allDay: activity.allDay },
            {
              time: activity.allDay ? t("allDay") : `${formatTime(activity.startAt!)}${activity.endAt ? `–${formatTime(activity.endAt)}` : ""}`,
              title: activity.title,
              detail: activity.placeName ?? destination.name,
              lines: lines(names(activity), activity.notes),
            },
          );
        }
      }
      const files = [
        ...trip.documents.map((document) => ({ title: document.title, url: `/api/files/${document.storageKey}`, type: document.mimeType })),
        ...trip.documentAttachments.map(({ personalDocument }) => ({
          title: personalDocument.documentNumber ? `${personalDocument.title} · ${personalDocument.documentNumber}` : personalDocument.title,
          url: `/api/files/${personalDocument.storageKey}`,
          type: personalDocument.mimeType,
        })),
      ];
      return {
        id: trip.id,
        name: trip.name,
        dates: formatDateRange(trip.startDate, trip.endDate, locale),
        travelers: trip.members.map((member) => member.user.name).join(", "),
        stays: trip.stays.map((stay) => ({
          name: stay.name,
          address: stay.address,
          dates: `${formatDateLong(stay.checkIn, locale)}${stay.checkInTimed ? ` ${formatTime(stay.checkIn)}` : ""} → ${formatDateLong(stay.checkOut, locale)}${stay.checkOutTimed ? ` ${formatTime(stay.checkOut)}` : ""}`,
          confirmation: code(stay.confirmation),
          map: stay.lat != null && stay.lng != null ? `geo:${stay.lat},${stay.lng}` : null,
        })),
        days: [...days.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([key, entries]) => ({
            date: formatDateLong(new Date(`${key}T00:00:00Z`), locale),
            entries: orderDay(entries, ({ plan }) => plan).map(({ thing: { plan, entry }, moved }): Entry => (plan.stay ? { ...entry, time: stayTimeLabel(tCommon, plan, moved) } : entry)),
          })),
        files,
        /** Read-only: what's in this person's own bags, and the two shared lists. */
        packing: {
          bags: trip.luggage.map((bag) => ({ name: bag.name, items: bag.items.map((item) => ({ name: item.name, quantity: item.quantity, packed: item.packed })) })),
          everyone: trip.sharedPackingItems
            .filter((item) => !item.onePerson)
            .map((item) => ({ name: item.name, quantity: item.quantity, packed: item.checks.some((check) => check.userId === userId && check.packingItem?.packed) })),
          group: trip.sharedPackingItems
            .filter((item) => item.onePerson)
            .map((item) => ({
              name: item.name,
              quantity: item.quantity,
              packed: item.checks.some((check) => check.userId === item.bringerId && check.packingItem?.packed),
              who: item.bringer ? (item.bringer.id === userId ? you : item.bringer.name) : tPacking("group.nobody"),
            })),
        },
        /** What the form for adding an expense offers. */
        expense: {
          currency: trip.baseCurrency,
          me: userId,
          people: trip.members.map(({ user }) => ({ id: user.id, name: user.id === userId ? you : user.name })),
        },
        emergency: emergency(emergencies[index]),
      };
    }),
  };
}

export type OfflineSnapshot = Awaited<ReturnType<typeof offlineSnapshot>>;
