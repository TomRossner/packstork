import * as XLSX from "xlsx";
import { getT } from "@/i18n/server";
import { formatDate } from "@/lib/dates";
import { EXPENSE_CATEGORY_LABELS } from "@/lib/expense-categories";
import { settlerOf } from "@/lib/households";
import { prisma } from "@/lib/prisma";
import { balancesOf, loadSettlers, SETTLED_BY } from "@/lib/settle-up";
import { categoryTotals } from "@/lib/spending";
import { acceptedMembers } from "@/lib/trip-access";
import { roundMoney } from "@/lib/utils";

type Cell = string | number | null;

/** Sheet names in Excel are at most 31 characters, without these signs. */
const sheetName = (text: string) => text.replace(/[\\/?*[\]:]/g, " ").trim().slice(0, 31);

/** The money of a trip in one Excel file: every expense with each traveler's part, totals by category, balances and the budget. */
export async function moneyWorkbook(tripId: string, viewerId: string) {
  const [t, tMoney, tLabels, trip, members, settlers, expenses, tables] = await Promise.all([
    getT("moneyExport"),
    getT("money"),
    getT("labels"),
    prisma.trip.findUniqueOrThrow({ where: { id: tripId }, select: { name: true, baseCurrency: true } }),
    acceptedMembers(tripId),
    loadSettlers(prisma, tripId, viewerId),
    prisma.expense.findMany({
      where: { tripId, ...SETTLED_BY },
      include: { shares: { include: { user: { select: { id: true, name: true } } } }, paidBy: { select: { id: true, name: true } } },
      orderBy: [{ date: "asc" }, { createdAt: "asc" }],
    }),
    prisma.budgetTable.findMany({ where: { tripId }, include: { rows: { orderBy: { sortOrder: "asc" } } }, orderBy: { sortOrder: "asc" } }),
  ]);
  const currency = trip.baseCurrency;
  const category = (id: string) => tLabels.dynamic(`expenseCategories.${id}`, undefined, EXPENSE_CATEGORY_LABELS[id as keyof typeof EXPENSE_CATEGORY_LABELS] ?? id);

  // Everyone on the trip, and anyone who left but is still part of an expense.
  const people = new Map(members.map((member) => [member.userId, member.user.name]));
  for (const expense of expenses) {
    for (const person of [expense.paidBy, ...expense.shares.map((share) => share.user)]) if (!people.has(person.id)) people.set(person.id, person.name);
  }

  const spent: Cell[][] = [
    [t("date"), t("what"), t("category"), t("amount"), t("currency"), t("rate"), t("inCurrency", { currency }), t("paidBy"), ...[...people.values()].map((name) => t("part", { name })), t("notes")],
    ...expenses.map((expense): Cell[] => [
      formatDate(expense.date),
      expense.category === "SETTLEMENT" && expense.shares[0]
        ? tMoney("list.payment", { payer: expense.paidBy.name, recipient: expense.shares[0].user.name })
        : expense.title,
      category(expense.category),
      Number(expense.amount),
      expense.currency,
      Number(expense.fxRate),
      Number(expense.amountInBase),
      expense.paidBy.name,
      ...[...people.keys()].map((id) => {
        const share = expense.shares.find((one) => one.userId === id);
        return share ? roundMoney(Number(share.amount) * Number(expense.fxRate)) : null;
      }),
      expense.notes,
    ]),
  ];
  const totals = categoryTotals(expenses);
  const byCategory: Cell[][] = [
    [t("category"), t("inCurrency", { currency })],
    ...totals.map((row): Cell[] => [category(row.category), row.amount]),
    [t("total"), roundMoney(totals.reduce((sum, row) => sum + row.amount, 0))],
  ];
  const names = new Intl.ListFormat(t.locale, { type: "conjunction" });
  const balances: Cell[][] = [
    [t("traveler"), t("balance", { currency })],
    ...balancesOf(expenses, settlers).map((row): Cell[] => [
      names.format([...people].filter(([id]) => settlerOf(settlers, id) === settlerOf(settlers, row.userId)).map(([, name]) => name)),
      row.net,
    ]),
  ];
  const budget: Cell[][] = [
    [t("table"), t("what"), t("amount"), t("currency"), t("from"), t("until"), t("notes")],
    ...tables.flatMap((table) =>
      table.rows.map((row): Cell[] => [
        table.title,
        row.label,
        Number(row.amount),
        table.currency,
        row.startDate ? formatDate(row.startDate) : null,
        row.endDate ? formatDate(row.endDate) : null,
        row.note,
      ]),
    ),
  ];

  const book = XLSX.utils.book_new();
  for (const [title, rows] of [
    [t("sheets.expenses"), spent],
    [t("sheets.categories"), byCategory],
    [t("sheets.balances"), balances],
    [t("sheets.budget"), budget],
  ] as const) {
    // Text goes in as text, so a title that starts with "=" stays a title.
    const sheet = XLSX.utils.aoa_to_sheet(rows.map((row) => [...row]));
    sheet["!cols"] = rows[0].map((_, column) => ({ wch: Math.min(40, Math.max(10, ...rows.map((row) => String(row[column] ?? "").length + 2))) }));
    XLSX.utils.book_append_sheet(book, sheet, sheetName(title));
  }
  book.Workbook = { Views: [{ RTL: t.locale === "he" }] };
  return { name: trip.name, file: XLSX.write(book, { type: "buffer", bookType: "xlsx" }) as Buffer };
}
