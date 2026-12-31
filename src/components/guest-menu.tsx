"use client";

import { Menu } from "@base-ui/react/menu";
import { EllipsisVertical, Pencil, Trash2, UserCheck, UserRoundPlus } from "lucide-react";
import { useState } from "react";
import { ActionForm } from "@/components/action-form";
import { DeleteDialog } from "@/components/delete-dialog";
import { Field, Select } from "@/components/fields";
import { FormDialog } from "@/components/form-dialog";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";
import { addGuest, linkGuest, removeGuest, updateGuest } from "@/lib/actions/guests";
import { isolateName } from "@/lib/bidi";
import { GUEST_LIMITS } from "@/lib/guests";

/** A traveler with an account, who can pay for a guest or turn out to be one. */
type Account = { id: string; name: string };

const menuItemClass = "menu-item data-disabled:cursor-default data-disabled:opacity-50";

function GuestFields({ accounts, name, payerId }: { accounts: Account[]; name?: string; payerId?: string | null }) {
  const t = useT("trips");
  return (
    <>
      <Field label={t("guest.name")}>
        <Input name="name" defaultValue={name} maxLength={GUEST_LIMITS.name} autoComplete="off" required />
      </Field>
      <Field label={t("guest.payer")}>
        <Select name="payerId" defaultValue={payerId ?? ""}>
          <option value="">{t("guest.paysOwn")}</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {isolateName(account.name)}
            </option>
          ))}
        </Select>
      </Field>
      <p className="text-xs text-muted-foreground">{t("guest.payerHint")}</p>
    </>
  );
}

/** Adds a child, or a friend who won't sign up. */
export function AddGuestButton({ tripId, accounts }: { tripId: string; accounts: Account[] }) {
  const t = useT("trips");
  return (
    <FormDialog
      title={t("guest.addTitle")}
      description={t("guest.addDescription")}
      triggerLabel={t("guest.addTrigger")}
      icon={<UserRoundPlus />}
      triggerVariant="outline"
      triggerClassName="w-full"
    >
      <ActionForm action={addGuest.bind(null, tripId)} submitLabel={t("guest.addSubmit")} submitIcon={<UserRoundPlus />}>
        <GuestFields accounts={accounts} />
      </ActionForm>
    </FormDialog>
  );
}

export function GuestMenu({ tripId, guest, accounts }: { tripId: string; guest: { id: string; name: string; payerId: string | null }; accounts: Account[] }) {
  const t = useT("trips");
  const tCommon = useT("common");
  const [open, setOpen] = useState<"edit" | "link" | "remove" | null>(null);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialog = (kind: "edit" | "link" | "remove") => ({ open: open === kind, onOpenChange: (next: boolean) => setOpen(next ? kind : null) });

  return (
    <>
      <Menu.Root>
        <Menu.Trigger
          className={`${buttonVariants({ variant: "ghost", size: "icon-sm" })} shrink-0`}
          aria-label={tCommon("actionsFor", { name: guest.name })}
          disabled={removing}
        >
          <EllipsisVertical />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner className="z-50 outline-none" sideOffset={4} align="end">
            <Menu.Popup className="menu-popup min-w-52 sm:min-w-40">
              <Menu.Item className={menuItemClass} onClick={() => setOpen("edit")}>
                <Pencil className="size-3.5" />
                {tCommon("edit")}
              </Menu.Item>
              <Menu.Item className={menuItemClass} onClick={() => setOpen("link")}>
                <UserCheck className="size-3.5" />
                {t("guest.link")}
              </Menu.Item>
              <Menu.Item className={`${menuItemClass} text-destructive`} onClick={() => setOpen("remove")}>
                <Trash2 className="size-3.5" />
                {removing ? tCommon("removing") : tCommon("remove")}
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      {error ? <span className="text-xs text-destructive">{error}</span> : null}
      <FormDialog title={t("guest.editTitle", { name: guest.name })} icon={<Pencil />} {...dialog("edit")}>
        <ActionForm action={updateGuest.bind(null, tripId, guest.id)} submitLabel={tCommon("save")}>
          <GuestFields accounts={accounts} name={guest.name} payerId={guest.payerId} />
        </ActionForm>
      </FormDialog>
      <FormDialog title={t("guest.linkTitle", { name: guest.name })} description={t("guest.linkBody", { name: guest.name })} icon={<UserCheck />} {...dialog("link")}>
        <ActionForm action={linkGuest.bind(null, tripId, guest.id)} submitLabel={t("guest.linkSubmit")}>
          <Field label={t("guest.account")}>
            <Select name="accountId" defaultValue="" required>
              <option value="" disabled>
                {t("guest.chooseAccount")}
              </option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {isolateName(account.name)}
                </option>
              ))}
            </Select>
          </Field>
        </ActionForm>
      </FormDialog>
      <DeleteDialog
        {...dialog("remove")}
        message={t("guest.confirmRemove", { name: guest.name })}
        confirmLabel={tCommon("remove")}
        onConfirm={() => {
          setOpen(null);
          setRemoving(true);
          setError(null);
          void removeGuest(tripId, guest.id)
            .then((result) => {
              if ("error" in result && result.error) setError(result.error);
            })
            .catch(() => setError(tCommon("error.generic")))
            .finally(() => setRemoving(false));
        }}
      />
    </>
  );
}
