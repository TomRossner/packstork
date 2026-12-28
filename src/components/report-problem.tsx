"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Flag } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { FormDialog } from "@/components/form-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { reportProblem } from "@/lib/actions/report";

/**
 * "Report a problem", in a dialog the caller opens. Sends the page it was opened on, without the trip or
 * the person in its address (the server removes them), and the error's code when there is one.
 */
export function ReportProblemDialog({
  open,
  onOpenChange,
  digest,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  digest?: string;
}) {
  const t = useT("report");
  const tCommon = useT("common");
  const pathname = usePathname();
  const [sent, setSent] = useState(false);
  const change = (next: boolean) => {
    // Opening it again starts a new report.
    if (next) setSent(false);
    onOpenChange(next);
  };
  if (open && sent) {
    return (
      <FormDialog open onOpenChange={change} title={t("thanksTitle")} icon={<Flag />}>
        <div className="grid gap-4">
          <p role="status" className="text-muted-foreground">{t("thanks")}</p>
          <Button type="button" size="lg" onClick={() => change(false)}>{tCommon("close")}</Button>
        </div>
      </FormDialog>
    );
  }
  return (
    <FormDialog open={open} onOpenChange={change} title={t("title")} description={t("intro")} icon={<Flag />}>
      <ActionForm action={reportProblem} submitLabel={t("send")} onSaved={() => setSent(true)}>
        <input type="hidden" name="path" value={pathname} />
        <input type="hidden" name="digest" value={digest ?? ""} />
        <div className="grid gap-1.5">
          <Label htmlFor="report-message">{t("what")}</Label>
          <Textarea id="report-message" name="message" rows={5} maxLength={2000} required minLength={5} placeholder={t("placeholder")} />
        </div>
        <p className="text-xs text-muted-foreground">{t("note")}</p>
      </ActionForm>
    </FormDialog>
  );
}
