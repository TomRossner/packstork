"use client";

import { Menu } from "@base-ui/react/menu";
import { EllipsisVertical, ShieldCheck, ShieldOff, Trash2 } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "@/components/delete-dialog";
import { buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n/client";

const menuItemClass =
  "menu-item data-disabled:cursor-default data-disabled:opacity-50";

type Result = { error?: string } | void;

export function MemberMenu({
  name,
  admin,
  makeAdmin,
  removeAdmin,
  remove,
}: {
  name: string;
  admin: boolean;
  makeAdmin: () => Promise<Result>;
  removeAdmin: () => Promise<Result>;
  remove: () => Promise<Result>;
}) {
  const t = useT("trips");
  const tCommon = useT("common");
  const [confirming, setConfirming] = useState<"admin" | "remove" | null>(null);
  const [pending, setPending] = useState<"admin" | "remove" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const RoleIcon = admin ? ShieldOff : ShieldCheck;

  function run(kind: "admin" | "remove", action: () => Promise<Result>) {
    setPending(kind);
    setError(null);
    void action()
      .then((result) => {
        if (result && "error" in result && result.error) setError(result.error);
      })
      .catch(() => setError(tCommon("error.generic")))
      .finally(() => setPending(null));
  }

  return (
    <>
      <Menu.Root>
        <Menu.Trigger
          className={`${buttonVariants({ variant: "ghost", size: "icon-sm" })} shrink-0`}
          aria-label={tCommon("actionsFor", { name })}
          disabled={pending !== null}
        >
          <EllipsisVertical />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner className="z-50 outline-none" sideOffset={4} align="end">
            <Menu.Popup className="menu-popup min-w-52 sm:min-w-40">
              <Menu.Item className={menuItemClass} disabled={pending !== null} onClick={() => setConfirming("admin")}>
                <RoleIcon className="size-3.5" />
                {pending === "admin" ? tCommon("saving") : admin ? t("member.removeAdmin") : t("member.makeAdmin")}
              </Menu.Item>
              <Menu.Item
                className={`${menuItemClass} text-destructive`}
                disabled={pending !== null}
                onClick={() => setConfirming("remove")}
              >
                <Trash2 className="size-3.5" />
                {pending === "remove" ? tCommon("removing") : tCommon("remove")}
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      {error ? <span className="text-xs text-destructive">{error}</span> : null}
      <DeleteDialog
        open={confirming === "admin"}
        onOpenChange={(open) => setConfirming(open ? "admin" : null)}
        calm
        icon={RoleIcon}
        title={admin ? t("member.removeAdminTitle", { name }) : t("member.makeAdminTitle", { name })}
        message={admin ? t("member.removeAdminBody") : t("member.makeAdminBody")}
        confirmLabel={admin ? t("member.removeAdmin") : t("member.makeAdmin")}
        onConfirm={() => {
          setConfirming(null);
          run("admin", admin ? removeAdmin : makeAdmin);
        }}
      />
      <DeleteDialog
        open={confirming === "remove"}
        onOpenChange={(open) => setConfirming(open ? "remove" : null)}
        message={t("member.confirmRemove", { name })}
        confirmLabel={tCommon("remove")}
        pending={pending === "remove"}
        onConfirm={() => {
          setConfirming(null);
          run("remove", remove);
        }}
      />
    </>
  );
}
