"use client";

import { HandCoins, Plus, ReceiptText, ScanLine } from "lucide-react";
import { useRef, useState } from "react";
import { accept } from "@/components/document-file-field";
import { ExpenseForm, type ReceiptScan } from "@/components/expense-form";
import { FormDialog } from "@/components/form-dialog";
import { SettlementForm } from "@/components/settlement-form";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";

type Member = { id: string; name: string; imageKey?: string | null };

type Action = (
  state: { error?: string; ok?: boolean } | null | undefined,
  formData: FormData,
) => Promise<{ error?: string; ok?: boolean } | null | undefined>;

export function ExpenseFormToggle({
  label,
  description,
  action,
  members,
  currency,
  submitLabel,
  scanReceipt,
  canRead = false,
}: {
  label: string;
  description: string;
  action: Action;
  members: Member[];
  currency: string;
  submitLabel: string;
  scanReceipt?: ReceiptScan;
  /** Whether receipts can be read here: adds a button that starts from one. */
  canRead?: boolean;
}) {
  const t = useT("receipts");
  const [open, setOpen] = useState(false);
  const [receipt, setReceipt] = useState<File | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const start = (file: File | null) => {
    setReceipt(file);
    setOpen(true);
  };
  return (
    <>
      <Button type="button" variant="cta" className="w-full max-[359px]:px-3 max-[359px]:text-sm sm:w-fit" onClick={() => start(null)}>
        <Plus />
        {label}
      </Button>
      {canRead && scanReceipt ? (
        <>
          <input
            ref={picker}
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
          <Button type="button" variant="outline" className="w-full sm:w-fit" onClick={() => picker.current?.click()}>
            <ScanLine />
            {t("scan")}
          </Button>
        </>
      ) : null}
      <FormDialog title={label} description={description} icon={<ReceiptText />} open={open} onOpenChange={setOpen} wide>
        <ExpenseForm
          action={action}
          members={members}
          currency={currency}
          submitLabel={submitLabel}
          scanReceipt={scanReceipt}
          canRead={canRead}
          receiptFile={receipt}
        />
      </FormDialog>
    </>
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
