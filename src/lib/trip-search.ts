import { getT } from "@/i18n/server";
import { countryName } from "@/lib/account-details";
import { airportInfo } from "@/lib/airports";
import { readCommentKey, commentKeyOf } from "@/lib/comment-targets";
import { documentKindLabel } from "@/lib/constants";
import { formatDateLong, formatDateRange, formatTime } from "@/lib/dates";
import { EXPENSE_CATEGORY_LABELS } from "@/lib/expense-categories";
import { foundHref, foundPage, type FoundKind, type FoundPage } from "@/lib/found";
import { firstName, paymentTitle } from "@/lib/payment-title";
import { prisma } from "@/lib/prisma";
import type { Searchable } from "@/lib/text-search";
import { transportName } from "@/lib/transport";
import { formatMoney } from "@/lib/utils";

export type TripSearchEntry = Searchable & { key: string; page: FoundPage; href: string };

const whoSelect = { travelers: { select: { user: { select: { name: true } } } } } as const;
const names = (thing: { travelers: { user: { name: string } }[] }) => thing.travelers.map((traveler) => traveler.user.name).join(", ");

/**
 * Everything on a trip that this traveler can find, in their language: only what its pages already show them. So
 * their own bags and those of travelers without an account are in, and another traveler's bags aren't.
 */
export async function tripSearchEntries(trip: { id: string; baseCurrency: string }, userId: string): Promise<TripSearchEntry[]> {
  const tripId = trip.id;
  const [t, tNav, tMoney, tLabels, tTransport, tCommon, tEmergency] = await Promise.all([
    getT("search"),
    getT("nav"),
    getT("money"),
    getT("labels"),
    getT("transport"),
    getT("common"),
    getT("emergency"),
  ]);
  const locale = t.locale;
  const [destinations, plans, flights, transports, stays, polls, comments, expenses, tables, documents, attachments, policies, embassies, bags, shared, tasks] =
    await Promise.all([
      prisma.destination.findMany({
        where: { tripId },
        orderBy: { startDate: "asc" },
        include: { activities: { include: whoSelect, orderBy: { startAt: "asc" } } },
      }),
      prisma.scheduleItem.findMany({ where: { tripId }, orderBy: { startAt: "asc" }, include: whoSelect }),
      prisma.flight.findMany({ where: { tripId }, orderBy: { departAt: "asc" }, include: whoSelect }),
      prisma.transport.findMany({ where: { tripId }, orderBy: { departAt: "asc" }, include: whoSelect }),
      prisma.stay.findMany({ where: { tripId }, orderBy: { checkIn: "asc" }, include: { ...whoSelect, destination: { select: { name: true } } } }),
      prisma.tripPoll.findMany({ where: { tripId }, orderBy: { createdAt: "desc" }, include: { options: { orderBy: { sortOrder: "asc" } } } }),
      prisma.tripComment.findMany({ where: { tripId }, orderBy: { createdAt: "desc" }, include: { user: { select: { name: true } } } }),
      prisma.expense.findMany({
        // What the Money page lists: what was spent, and planned costs once they're paid.
        where: { tripId, OR: [{ phase: "ACTUAL" }, { category: "SETTLEMENT" }, { paid: true }] },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        include: { paidBy: { select: { id: true, name: true } }, shares: { select: { user: { select: { id: true, name: true } } } } },
      }),
      prisma.budgetTable.findMany({ where: { tripId }, orderBy: { sortOrder: "asc" }, include: { rows: { orderBy: { sortOrder: "asc" } } } }),
      prisma.document.findMany({ where: { tripId }, orderBy: { createdAt: "desc" }, include: { user: { select: { name: true } } } }),
      prisma.tripDocumentAttachment.findMany({
        where: { tripId },
        orderBy: { createdAt: "desc" },
        include: { personalDocument: { include: { user: { select: { name: true } } } } },
      }),
      prisma.insurancePolicy.findMany({ where: { tripId }, orderBy: { startDate: "asc" }, include: { user: { select: { name: true } } } }),
      prisma.tripEmbassy.findMany({ where: { tripId } }),
      prisma.luggage.findMany({
        where: { tripId, OR: [{ userId }, { user: { guestTripId: tripId } }] },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        // Someone's own copy of a shared item is found once, on the shared list.
        include: { user: { select: { id: true, name: true } }, items: { where: { sharedCheck: null }, orderBy: { createdAt: "asc" } } },
      }),
      prisma.sharedPackingItem.findMany({ where: { tripId }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], include: { bringer: { select: { name: true } } } }),
      prisma.tripTask.findMany({ where: { tripId }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], include: { assignee: { select: { name: true } } } }),
    ]);

  const entries: TripSearchEntry[] = [];
  const add = (
    kind: FoundKind,
    id: string,
    title: string,
    detail: (string | null | undefined)[],
    fields: [label: string, text: string | null | undefined][] = [],
    { keywords = [], params }: { keywords?: (string | null | undefined)[]; params?: Record<string, string> } = {},
  ) => {
    const page = foundPage(kind);
    entries.push({
      key: `${kind}-${id}`,
      page,
      title,
      detail: detail.filter(Boolean).join(" · "),
      fields: fields.flatMap(([label, text]) => (text ? [{ label, text }] : [])),
      keywords: [tNav(page === "documents" ? "tripDocuments" : page), ...keywords].filter(Boolean).join(" "),
      href: foundHref(tripId, kind, id, params),
    });
  };
  const when = (at: Date, allDay = false) => `${formatDateLong(at, locale)}${allDay ? "" : ` ${formatTime(at)}`}`;
  const label = { code: t("fields.code"), seats: t("fields.seats"), notes: t("fields.notes"), who: t("fields.who"), address: t("fields.address"), phone: t("fields.phone"), number: t("fields.number") };
  const airport = (code: string) => airportInfo(code);
  const airportName = (code: string) => {
    const info = airport(code);
    return info ? `${info.city || info.name} (${code})` : code;
  };

  for (const flight of flights) {
    add(
      "flight",
      flight.id,
      `${flight.airline} ${flight.flightNumber}`.trim(),
      [when(flight.departAt), `${airportName(flight.fromAirport)} → ${airportName(flight.toAirport)}`],
      [[label.code, flight.confirmation], [label.seats, flight.seats], [label.notes, flight.notes], [label.who, names(flight)]],
      { keywords: [tLabels("planKinds.FLIGHT"), airport(flight.fromAirport)?.name, airport(flight.toAirport)?.name] },
    );
  }
  for (const transport of transports) {
    add(
      "transport",
      transport.id,
      transportName(transport, tTransport),
      [when(transport.departAt), [transport.fromName, transport.toName].filter(Boolean).join(" → ")],
      [[label.code, transport.confirmation], [label.seats, transport.seats], [label.notes, transport.notes], [label.who, names(transport)]],
      { keywords: [tTransport.dynamic(`modes.${transport.mode}`, undefined, transport.mode)] },
    );
  }
  for (const stay of stays) {
    add(
      "stay",
      stay.id,
      stay.name,
      [formatDateRange(stay.checkIn, stay.checkOut, locale), stay.destination?.name],
      [[label.code, stay.confirmation], [label.address, stay.address], [label.notes, stay.notes], [label.who, names(stay)]],
      { keywords: stay.links },
    );
  }
  for (const plan of plans) {
    add(
      "plan",
      plan.id,
      plan.title,
      [when(plan.startAt, plan.allDay), [plan.placeName, plan.toPlaceName].filter(Boolean).join(" → ")],
      [[label.notes, plan.notes], [label.who, names(plan)]],
      { keywords: [tLabels.dynamic(`planKinds.${plan.kind}`, undefined, plan.kind)] },
    );
  }
  for (const destination of destinations) {
    for (const activity of destination.activities) {
      add(
        "activity",
        activity.id,
        activity.title,
        [activity.startAt ? when(activity.startAt, activity.allDay) : null, activity.placeName, activity.placeName === destination.name ? null : destination.name],
        [[label.notes, activity.notes], [label.who, names(activity)]],
        { keywords: activity.tags.map((tag) => tLabels.dynamic(`activityTags.${tag}`, undefined, tag)) },
      );
    }
    add("destination", destination.id, destination.name, [formatDateRange(destination.startDate, destination.endDate, locale)], [[label.address, destination.address], [label.notes, destination.notes]]);
  }
  for (const document of documents) {
    add("document", document.id, document.title, [documentKindLabel(tLabels, document.kind), document.user.name]);
  }
  for (const { personalDocument: document, ...attachment } of attachments) {
    add("attachment", attachment.id, document.title, [documentKindLabel(tLabels, document.kind), document.user.name], [[label.number, document.documentNumber], [label.who, document.fullName]]);
  }
  for (const policy of policies) {
    add(
      "policy",
      policy.id,
      policy.provider,
      [tLabels.dynamic(`insuranceTypes.${policy.type}`, undefined, policy.type), policy.user.name],
      [[label.number, policy.policyNumber], [label.phone, policy.hotline], [label.notes, policy.notes]],
    );
  }
  for (const embassy of embassies) {
    add(
      "embassy",
      `${embassy.country}-${embassy.forCountry}`,
      embassy.name,
      [tEmergency("embassy.title", { country: countryName(embassy.forCountry, locale) }), countryName(embassy.country, locale)],
      [[label.address, embassy.address], [label.phone, embassy.phone]],
    );
  }
  for (const expense of expenses) {
    const recipient = expense.category === "SETTLEMENT" ? expense.shares[0]?.user : null;
    const amount = formatMoney(Number(expense.amount), expense.currency, locale);
    add(
      "expense",
      expense.id,
      recipient ? paymentTitle(tMoney, expense.paidBy, recipient, userId) : expense.title,
      [amount, formatDateLong(expense.date, locale), recipient ? null : tMoney("list.whoPaid", { name: expense.paidBy.id === userId ? tCommon("you") : firstName(expense.paidBy.name) })],
      [[label.notes, expense.notes], [label.who, expense.shares.map((share) => share.user.name).join(", ")]],
      {
        keywords: [
          tLabels.dynamic(`expenseCategories.${expense.category}`, undefined, EXPENSE_CATEGORY_LABELS[expense.category as keyof typeof EXPENSE_CATEGORY_LABELS] ?? expense.category),
          expense.paidBy.name,
          // Amounts as people type them, without separators, in the trip's currency too.
          Number(expense.amount).toFixed(2),
          Number(expense.amountInBase).toFixed(2),
        ],
      },
    );
  }
  for (const table of tables) {
    for (const row of table.rows) {
      add(
        "budget",
        row.id,
        row.label,
        [formatMoney(Number(row.amount), table.currency, locale), `${tMoney("tabs.planned")}: ${table.title}`],
        [[label.notes, row.note]],
        { keywords: [Number(row.amount).toFixed(2)] },
      );
    }
  }
  for (const poll of polls) {
    add("poll", poll.id, poll.question, [], [[t("fields.options"), poll.options.map((option) => [option.title, option.note].filter(Boolean).join(": ")).join(", ")]]);
  }
  for (const task of tasks) {
    add("task", task.id, task.title, [task.assignee && !task.forEveryone ? task.assignee.name : null], [[label.notes, task.note]]);
  }
  for (const item of shared) {
    add("shared", item.id, item.name, [item.bringer?.name], [], { keywords: [tLabels.dynamic(`packingCategories.${item.category}`, undefined, item.category)] });
  }
  for (const bag of bags) {
    const guest = bag.user.id === userId ? null : bag.user;
    for (const item of bag.items) {
      add("item", item.id, item.name, [bag.name, guest?.name], [[label.notes, item.note]], {
        keywords: [tLabels.dynamic(`packingCategories.${item.category}`, undefined, item.category)],
        params: guest ? { for: guest.id } : undefined,
      });
    }
  }

  // A comment leads to what it's about, with its comments open.
  const titleOf = new Map(entries.map((entry) => [entry.key, entry.title]));
  for (const comment of comments) {
    const target = commentKeyOf(comment);
    const about = target && readCommentKey(target);
    const title = target && titleOf.get(target);
    if (!about || !title) continue;
    const page = foundPage(about.kind);
    entries.push({
      key: `comment-${comment.id}`,
      page,
      title: comment.body.replace(/\s+/g, " ").trim(),
      detail: t("comment", { name: comment.user.name, title }),
      fields: [],
      keywords: "",
      href: `/trips/${tripId}/${page}?comments=${target}`,
    });
  }
  return entries;
}
