"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import { EllipsisVertical, X } from "lucide-react";
import { Field, Select } from "@/components/fields";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";
import { isolateName } from "@/lib/bidi";
import { PACKING_CATEGORIES } from "@/lib/packing-list";
import { categoryLabel, luggageLabel } from "@/lib/packing-meta";

export const menuItemClass = "menu-item";

export function useLabels() {
  const tLabels = useT("labels");
  return {
    category: (category: string) =>
      tLabels.dynamic(`packingCategories.${category}`, undefined, categoryLabel(category)),
    luggage: (kind: string) => tLabels.dynamic(`luggage.${kind}`, undefined, luggageLabel(kind)),
  };
}

export function ItemFields({
  name = "",
  category = "OTHER",
  quantity = 1,
  luggageId,
  bags,
  defaultBagOption = false,
  bagHint,
}: {
  name?: string;
  category?: string;
  quantity?: number;
  luggageId?: string;
  bags?: { id: string; name: string }[];
  /** Offer "Default bag" (value "") for a shared item that has no copy in a bag yet. */
  defaultBagOption?: boolean;
  bagHint?: string;
}) {
  const t = useT("packing");
  const labels = useLabels();
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={t("item.name")} className="sm:col-span-2">
        <Input name="name" defaultValue={name} required />
      </Field>
      <Field label={t("item.category")}>
        <Select name="category" defaultValue={category}>
          {PACKING_CATEGORIES.map((option) => (
            <option key={option} value={option}>
              {labels.category(option)}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={t("item.quantity")}>
        <Input name="quantity" type="number" min={1} max={99} step={1} defaultValue={quantity} />
      </Field>
      {bags && bags.length > 0 && luggageId !== undefined ? (
        <Field label={t("item.bag")} className="sm:col-span-2">
          <Select name="luggageId" defaultValue={luggageId || (defaultBagOption ? "" : bags[0].id)}>
            {defaultBagOption ? <option value="">{t("shared.defaultBag")}</option> : null}
            {bags.map((bag) => (
              <option key={bag.id} value={bag.id}>
                {isolateName(bag.name)}
              </option>
            ))}
          </Select>
          {bagHint ? <span className="text-xs text-muted-foreground">{bagHint}</span> : null}
        </Field>
      ) : null}
    </div>
  );
}

export function ItemMenu({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Menu.Root>
      <Menu.Trigger className={buttonVariants({ variant: "ghost", size: "icon-sm" })} aria-label={label}>
        <EllipsisVertical />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="z-50 outline-none" sideOffset={4} align="end">
          <Menu.Popup className="menu-popup min-w-48 sm:min-w-36">
            {children}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

export function EditorDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const tCommon = useT("common");
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="dialog-backdrop" />
        <Dialog.Viewport className="dialog-viewport">
          <Dialog.Popup className="dialog-popup max-w-lg">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-lg font-medium">{title}</Dialog.Title>
                <Dialog.Description className="text-sm text-muted-foreground">{description}</Dialog.Description>
              </div>
              <Dialog.Close className={buttonVariants({ variant: "ghost", size: "icon-sm" })} aria-label={tCommon("close")}>
                <X />
              </Dialog.Close>
            </div>
            {children}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
