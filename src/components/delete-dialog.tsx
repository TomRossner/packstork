"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Trash2, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

export function DeleteDialog({
  open,
  onOpenChange,
  title,
  icon: Icon = Trash2,
  calm = false,
  message,
  confirmLabel,
  pending = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  icon?: LucideIcon;
  /** For a change that can be undone: the usual colors instead of red. */
  calm?: boolean;
  message: string;
  confirmLabel?: string;
  pending?: boolean;
  onConfirm: () => void;
}) {
  const t = useT("ui");
  const tCommon = useT("common");
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="dialog-backdrop z-[80]" />
        <Dialog.Viewport className="dialog-viewport z-[80]">
          <Dialog.Popup className="dialog-popup max-w-sm">
            <span className={cn("mb-3 grid size-11 place-items-center rounded-2xl", calm ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive")}>
              <Icon className="size-5" aria-hidden />
            </span>
            <Dialog.Title className="font-heading text-xl font-semibold">{title ?? t("confirmTitle")}</Dialog.Title>
            <Dialog.Description className="mt-1 text-sm text-muted-foreground">{message}</Dialog.Description>
            {/* A label longer than half the dialog gets its own line instead of being cut off. */}
            <div className="mt-6 flex flex-wrap gap-2 *:min-w-fit *:flex-[1_1_40%] sm:justify-end sm:*:flex-none">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
                {tCommon("cancel")}
              </Button>
              <Button type="button" variant={calm ? "default" : "danger"} onClick={onConfirm} disabled={pending}>
                {pending ? tCommon("deleting") : (confirmLabel ?? tCommon("delete"))}
              </Button>
            </div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
