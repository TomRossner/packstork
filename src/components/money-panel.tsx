"use client";

import { HandCoins, Plus, ReceiptText, ScanLine } from "lucide-react";
import { useState } from "react";
import { accept } from "@/components/document-file-field";
import { ExpenseForm, type ReceiptScan } from "@/components/expense-form";
import { FormDialog } from "@/components/form-dialog";
import { SettlementForm } from "@/components/settlement-form";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";

type Member = { id: string; name: string; imageKey?: string | null; settlerId?: string };

type Action = (
  state: { error?: string; ok?: boolean } | null | undefined,
  formData: FormData,
) => Promise<{ error?: string; ok?: boolean } | null | undefined>;

type ExpenseEntryProps = {
  label: string;
  description: string;
  action: Action;
  members: Member[];
  /** Whoever is adding it, who paid unless they choose someone else. */
  payerId: string;
  currency: string;
  submitLabel: string;
  scanReceipt?: ReceiptScan;
  /** Whether receipts can be read here: adds a button that starts from one. */
  canRead?: boolean;
  onSaved?: () => void;
};

/**
 * The expense form in a dialog, behind buttons of the caller's own. `add` opens it empty; `scan` picks a receipt
 * first and has it read, and is null where receipts can't be read.
 */
export function ExpenseEntry({
  label,
  description,
  action,
  members,
  payerId,
  currency,
  submitLabel,
  scanReceipt,
  canRead = false,
  onSaved,
  children,
}: ExpenseEntryProps & { children: (open: { add: () => void; scan: (() => void) | null }) => React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [receipt, setReceipt] = useState<File | null>(null);
  const [picker, setPicker] = useState<HTMLInputElement | null>(null);
  const start = (file: File | null) => {
    setReceipt(file);
    setOpen(true);
  };
  const scans = canRead && Boolean(scanReceipt);
  return (
    <>
      {scans ? (
        <input
          ref={setPicker}
          type="file"
          accept={accept}
          hidden
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            // Cleared, so the same receipt can be chosen again.
            event.currentTarget.value = "";
            if (file) start(file);
          }}
        />
      ) : null}
      {children({ add: () => start(null), scan: scans ? () => picker?.click() : null })}
      <FormDialog title={label} description={description} icon={<ReceiptText />} open={open} onOpenChange={setOpen} wide>
        <ExpenseForm
          action={action}
          members={members}
          payerId={payerId}
          currency={currency}
          submitLabel={submitLabel}
          scanReceipt={scanReceipt}
          canRead={canRead}
          receiptFile={receipt}
          onSaved={onSaved}
        />
      </FormDialog>
    </>
  );
}

export function ExpenseFormToggle(props: ExpenseEntryProps) {
  const t = useT("receipts");
  return (
    <ExpenseEntry {...props}>
      {({ add, scan }) => (
        <>
          <Button type="button" variant="cta" className="w-full max-[359px]:px-3 max-[359px]:text-sm sm:w-fit" onClick={add}>
            <Plus />
            {props.label}
          </Button>
          {scan ? (
            <Button type="button" variant="outline" className="w-full sm:w-fit" onClick={scan}>
              <ScanLine />
              {t("scan")}
            </Button>
          ) : null}
        </>
      )}
    </ExpenseEntry>
  );
}

export function SettlementFormToggle({
  tripId,
  members,
  currency,
  defaults,
  triggerLabel,
}: {
  tripId: string;
  members: { id: string; name: string }[];
  currency: string;
  /** A suggested payment from Settle up: the form opens filled in, from a small button. */
  defaults?: { fromUserId: string; toUserId: string; amount: number; date: string };
  triggerLabel?: React.ReactNode;
}) {
  const t = useT("money");
  return (
    <FormDialog
      title={t("panel.recordTitle")}
      description={t("panel.recordDescription")}
      icon={<HandCoins />}
      triggerIcon={defaults ? <HandCoins /> : undefined}
      triggerLabel={triggerLabel}
      triggerVariant={defaults ? "outline" : "secondary"}
      triggerSize={defaults ? "sm" : "default"}
      triggerClassName={defaults ? "shrink-0 rounded-full bg-card" : "w-full sm:w-fit"}
    >
      <SettlementForm tripId={tripId} members={members} currency={currency} defaults={defaults} />
    </FormDialog>
  );
}
