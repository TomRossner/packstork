"use client";

import { SavedLabel, useSavedFlash } from "@/components/action-form";
import { ChevronDown, FileText, Trash2 } from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { DocumentFileField, type ScanResult } from "@/components/document-file-field";
import { CheckBox } from "@/components/checkbox";
import { DateRangePicker } from "@/components/date-range-picker";
import { ExpenseCategoryPicker } from "@/components/expense-category";
import { CurrencyPicker } from "@/components/currency-picker";
import { RateField } from "@/components/currency-rate-fields";
import { Field, FieldGroup, Select } from "@/components/fields";
import { useCloseFormDialog } from "@/components/form-dialog";
import { MemberTag } from "@/components/member-tag";
import { SplitTypePicker } from "@/components/split-type";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { isolateName } from "@/lib/bidi";
import { groupBy } from "@/lib/households";
import { useKeptForm } from "@/lib/use-kept-form";
import { cn } from "@/lib/utils";

/** `settlerId` is who they settle up through: the same for everyone in a household. */
type Member = { id: string; name: string; imageKey?: string | null; settlerId?: string };

type FormState = { error?: string; ok?: boolean } | null | undefined;

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

export type ExpenseFormDefaults = {
  title: string;
  amount: string;
  currency: string;
  manualRate: string;
  date: string;
  category: string;
  paidById: string;
  splitType: string;
  byHousehold: boolean;
  participantIds: string[];
  shareAmounts: Record<string, string>;
  sharePercents: Record<string, string>;
  notes: string;
  /** The receipt already kept with the expense. */
  receipt?: { key: string; type: string | null } | null;
};

/** Reads a receipt for the expense form; the trip is bound on the server. */
export type ReceiptScan = (body: FormData) => Promise<ScanResult>;

/** Today where the person is, "2027-01-02". */
function todayHere() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
}

export function ExpenseForm({
  action,
  members,
  payerId,
  currency,
  submitLabel,
  includeCategory = true,
  defaultCategory = "OTHER",
  defaults,
  scanReceipt,
  canRead = false,
  receiptFile = null,
  onSaved,
}: {
  action: Action;
  members: Member[];
  /** Who paid a new expense until someone else is chosen: whoever is adding it. */
  payerId?: string;
  currency: string;
  submitLabel: string;
  includeCategory?: boolean;
  defaultCategory?: string;
  defaults?: ExpenseFormDefaults;
  /** Offers a receipt upload that fills the form in; leave out for settlements. */
  scanReceipt?: ReceiptScan;
  /** Whether receipts can be read here, so a new expense can offer it first. */
  canRead?: boolean;
  /** A receipt chosen before the form opened. */
  receiptFile?: File | null;
  onSaved?: () => void;
}) {
  const t = useT("money");
  const tReceipts = useT("receipts");
  // A reading replaces these defaults and remounts the fields that keep their own state.
  const [read, setRead] = useState<Partial<ExpenseFormDefaults>>({});
  const [readCount, setReadCount] = useState(0);
  const [removeReceipt, setRemoveReceipt] = useState(false);
  const featured = canRead && !defaults;
  const shown = { ...defaults, ...read };
  const tCommon = useT("common");
  const tHouseholds = useT("households");
  const tUi = useT("ui");
  const [chosenCurrency, setChosenCurrency] = useState(defaults?.currency ?? currency);
  const [splitType, setSplitType] = useState(defaults?.splitType ?? "EQUAL");
  const [byHousehold, setByHousehold] = useState(defaults?.byHousehold ?? false);
  const [selected, setSelected] = useState<string[]>(defaults?.participantIds ?? members.map((member) => member.id));
  const [state, formAction, pending] = useActionState(action, null);
  // What's rarely needed stays folded away, unless this expense uses it or the save was refused.
  const [more, setMore] = useState(
    Boolean(defaults && (defaults.manualRate || defaults.notes || defaults.byHousehold || defaults.splitType !== "EQUAL")),
  );
  const [handled, setHandled] = useState(state);
  if (state !== handled) {
    setHandled(state);
    if (state?.error) setMore(true);
  }
  const [keptRef, keptSubmit] = useKeptForm(formAction, state);
  const savedText = useSavedFlash(state, tCommon("saved"));

  const closeDialog = useCloseFormDialog();
  useEffect(() => {
    if (!state?.ok) return;
    onSaved?.();
    closeDialog?.();
  }, [state, onSaved, closeDialog]);

  const names = new Intl.ListFormat(t.locale, { type: "conjunction" });
  // Couples, families, and guests with whoever pays for them.
  const households = [...groupBy(members, (member) => member.settlerId ?? member.id).values()].filter((household) => household.length > 1);

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return (
    <form ref={keptRef} action={formAction} onSubmit={keptSubmit} className="grid gap-3">
      {scanReceipt ? (
        <div className="grid gap-2">
          {defaults?.receipt && !removeReceipt ? (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/api/files/${defaults.receipt.key}`}
                target="_blank"
                rel="noopener noreferrer"
                className="tone-sky inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium"
              >
                <FileText className="size-4 text-[var(--tone-icon)]" />
                {tReceipts("open")}
              </a>
              <Button type="button" variant="ghost" size="sm" onClick={() => setRemoveReceipt(true)}>
                <Trash2 />
                {tReceipts("remove")}
              </Button>
            </div>
          ) : null}
          {removeReceipt ? <input type="hidden" name="removeReceipt" value="1" /> : null}
          <DocumentFileField
            label={defaults?.receipt && !removeReceipt ? tReceipts("replace") : featured ? tReceipts("fill") : tReceipts("label")}
            featured={featured}
            startFile={receiptFile}
            reader={{
              place: "expense",
              read: scanReceipt,
              fields: [],
              hint: featured ? tReceipts("fillHint") : tReceipts("hint"),
              nothingFound: tReceipts("nothing"),
              apply: (facts) => {
                const keys: ("title" | "amount" | "currency" | "date" | "category")[] = ["title", "amount", "currency", "date"];
                if (includeCategory) keys.push("category");
                const next: Partial<ExpenseFormDefaults> = {};
                const filled: string[] = [];
                for (const key of keys) {
                  const value = facts[key];
                  if (!value) continue;
                  next[key] = value;
                  filled.push(tReceipts(`fields.${key}`));
                }
                if (filled.length > 0) {
                  setRead((current) => ({ ...current, ...next }));
                  if (next.currency) setChosenCurrency(next.currency);
                  setReadCount((count) => count + 1);
                }
                return filled;
              },
            }}
          />
        </div>
      ) : null}
      <div key={readCount} className="grid gap-3 sm:grid-cols-2">
        <Field label={t("form.title")}>
          <Input name="title" defaultValue={shown.title} required />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("form.amount")}>
            <Input name="amount" type="number" inputMode="decimal" min="0.01" step="0.01" defaultValue={shown.amount} required />
          </Field>
          <Field label={tUi("currency")}>
            <CurrencyPicker name="currency" defaultValue={shown.currency ?? currency} onValueChange={setChosenCurrency} />
          </Field>
        </div>
        <DateRangePicker single label={t("form.date")} startName="date" defaultStart={shown.date ?? todayHere()} required />
        {includeCategory ? (
          <ExpenseCategoryPicker defaultValue={shown.category ?? defaultCategory} />
        ) : (
          <input type="hidden" name="category" value={defaultCategory} />
        )}
        <Field label={t("form.paidBy")}>
          <Select name="paidById" defaultValue={shown.paidById ?? payerId ?? members[0]?.id}>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {isolateName(member.name)}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <fieldset className={cn("gap-2", splitType === "EQUAL" ? "flex flex-wrap" : "grid")}>
        <legend className="mb-2 text-sm font-medium">{t("form.travelers")}</legend>
        {members.map((member) => (
          <label key={member.id} className="flex flex-wrap items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-2 rounded-full bg-muted py-1 pe-3 ps-1.5">
              <CheckBox
                name="participant"
                value={member.id}
                checked={selected.includes(member.id)}
                onChange={() => toggle(member.id)}
              />
              <MemberTag userId={member.id} name={member.name} imageKey={member.imageKey} />
            </span>
            {splitType === "EXACT" && selected.includes(member.id) ? (
              <Input
                name={`shareAmount:${member.id}`}
                type="number"
                min="0"
                step="0.01"
                placeholder={t("form.amount")}
                className="max-w-32"
                defaultValue={defaults?.shareAmounts[member.id]}
              />
            ) : null}
            {splitType === "PERCENT" && selected.includes(member.id) ? (
              <Input
                name={`sharePercent:${member.id}`}
                type="number"
                min="0"
                max="100"
                step="0.01"
                placeholder="%"
                className="max-w-24"
                defaultValue={defaults?.sharePercents[member.id]}
              />
            ) : null}
          </label>
        ))}
      </fieldset>
      <button
        type="button"
        aria-expanded={more}
        aria-controls="expense-more"
        onClick={() => setMore((open) => !open)}
        className="flex w-fit max-w-full cursor-pointer items-center gap-1.5 rounded-full py-1 text-start text-sm font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ChevronDown className={cn("size-4 shrink-0 transition-transform", more && "rotate-180")} aria-hidden />
        {t("form.more")}
      </button>
      {/* Hidden rather than left out, so what's in it is still sent. */}
      <div id="expense-more" hidden={!more} className={cn("gap-3", more && "grid")}>
        <div className="grid gap-3 sm:grid-cols-2">
          <FieldGroup label={t("form.split")}>
            <SplitTypePicker name="splitType" value={splitType} onValueChange={setSplitType} />
          </FieldGroup>
          <RateField currency={chosenCurrency} baseCurrency={currency} defaultRate={shown.manualRate} />
        </div>
        {splitType === "EQUAL" && households.length > 0 ? (
          <label className="flex items-start gap-3 rounded-2xl bg-surface p-3.5 text-sm">
            <CheckBox name="byHousehold" value="1" checked={byHousehold} onChange={(event) => setByHousehold(event.target.checked)} />
            <span className="grid min-w-0 gap-0.5">
              <span className="font-medium">{tHouseholds("split.option")}</span>
              {households.map((household) => (
                <span key={household[0].id} className="text-xs text-muted-foreground">
                  {tHouseholds("split.asOne", { names: names.format(household.map((member) => isolateName(member.name))) })}
                </span>
              ))}
            </span>
          </label>
        ) : null}
        <Field label={t("form.notes")}>
          <Textarea name="notes" rows={2} defaultValue={defaults?.notes} />
        </Field>
      </div>
      {state?.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? tCommon("saving") : savedText ? <SavedLabel text={savedText} /> : submitLabel}
      </Button>
    </form>
  );
}
