"use client";

import { Menu } from "@base-ui/react/menu";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { ActionForm } from "@/components/action-form";
import { Avatar } from "@/components/avatar";
import { CheckBox } from "@/components/checkbox";
import { DeleteDialog } from "@/components/delete-dialog";
import { Field, Select } from "@/components/fields";
import { HandbagFill } from "@/components/icons/filled";
import { EditorDialog, ItemFields, ItemMenu, menuItemClass } from "@/components/packing-parts";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { bringGroupItem, deleteSharedPackingItem, saveGroupItem, setSharedPackingChecked } from "@/lib/actions/packing-list";
import { isolateName } from "@/lib/bidi";
import { isPackingCategory } from "@/lib/packing-list";
import { CATEGORY_COLORS, PackingCategoryIcon } from "@/lib/packing-meta";
import { cn } from "@/lib/utils";

export type GroupItem = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  /** Who brings it, or null until someone does. */
  bringer: { id: string; name: string; imageKey: string | null } | null;
  /** Whether the viewer can check it off. */
  canPack: boolean;
  packed: boolean;
};

type Traveler = { id: string; name: string };

/** Things the group needs once, like a first-aid kit, with who brings each. */
export function GroupPacking({ tripId, viewerId, items, travelers }: { tripId: string; viewerId: string; items: GroupItem[]; travelers: Traveler[] }) {
  const t = useT("packing");
  const [adding, setAdding] = useState(false);
  return (
    <section className="grid gap-4 rounded-3xl bg-card p-4 shadow-soft ring-1 ring-foreground/[0.05] sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span className="tone-violet grid size-10 shrink-0 place-items-center rounded-2xl">
            <HandbagFill className="size-5 text-[var(--tone-icon)]" aria-hidden />
          </span>
          <div className="grid min-w-0 gap-0.5">
            <h3 className="font-heading text-lg leading-tight font-semibold tracking-tight">{t("group.title")}</h3>
            <p className="max-w-2xl text-sm text-muted-foreground">{t("group.hint")}</p>
          </div>
        </div>
        <Button type="button" variant="outline" className="w-full shrink-0 rounded-full sm:w-auto" onClick={() => setAdding(true)}>
          <Plus data-icon="inline-start" />
          {t("shared.addItem")}
        </Button>
      </div>
      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">{t("group.empty")}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
          {items.map((item) => (
            <GroupRow key={item.id} tripId={tripId} viewerId={viewerId} item={item} travelers={travelers} />
          ))}
        </ul>
      )}
      <EditorDialog open={adding} onOpenChange={setAdding} title={t("group.addTitle")} description={t("group.addDescription")}>
        <ActionForm action={saveGroupItem.bind(null, tripId, null)} submitLabel={t("bag.addItem")} onSaved={() => setAdding(false)}>
          <ItemFields />
          <BringerField travelers={travelers} viewerId={viewerId} />
        </ActionForm>
      </EditorDialog>
    </section>
  );
}

function BringerField({ travelers, viewerId, defaultValue = "" }: { travelers: Traveler[]; viewerId: string; defaultValue?: string }) {
  const t = useT("packing");
  const tCommon = useT("common");
  return (
    <Field label={t("group.who")}>
      <Select name="bringerId" defaultValue={defaultValue}>
        <option value="">{t("group.undecided")}</option>
        {travelers.map((traveler) => (
          <option key={traveler.id} value={traveler.id}>
            {traveler.id === viewerId ? tCommon("you") : isolateName(traveler.name)}
          </option>
        ))}
      </Select>
    </Field>
  );
}

function GroupRow({ tripId, viewerId, item, travelers }: { tripId: string; viewerId: string; item: GroupItem; travelers: Traveler[] }) {
  const t = useT("packing");
  const tCommon = useT("common");
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [packed, setPacked] = useOptimistic(item.packed, (_current, next: boolean) => next);
  const [pending, startTransition] = useTransition();
  const run = (action: () => Promise<{ error?: string } | { ok: boolean }>, before?: () => void) => {
    setError(null);
    startTransition(async () => {
      before?.();
      const result = await action();
      if ("error" in result && result.error) setError(result.error);
    });
  };
  const mine = item.bringer?.id === viewerId;

  return (
    <li data-found={`shared-${item.id}`} className={cn("grid gap-1 rounded-2xl bg-surface py-1.5 ps-3 pe-1 transition-colors", packed && "opacity-75")}>
      <div className="flex items-center gap-2">
        <label className={cn("flex min-w-0 flex-1 items-center gap-2", item.canPack && "cursor-pointer")}>
          {item.canPack && item.bringer ? (
            <CheckBox
              checked={packed}
              aria-label={t("shared.pack", { name: item.name })}
              onChange={() => {
                const next = !item.packed;
                run(() => setSharedPackingChecked(tripId, item.id, next, "", mine ? "" : item.bringer!.id), () => setPacked(next));
              }}
            />
          ) : null}
          {isPackingCategory(item.category) ? (
            <span className={cn("inline-flex size-7 shrink-0 items-center justify-center rounded-full", CATEGORY_COLORS[item.category])}>
              <PackingCategoryIcon category={item.category} className="size-4" />
            </span>
          ) : null}
          <span className="grid min-w-0 gap-0.5">
            <span className="flex min-w-0 items-baseline gap-1.5">
              <span className={cn("min-w-0 break-words", packed && "text-muted-foreground line-through")}>
                <bdi>{item.name}</bdi>
              </span>
              {item.quantity > 1 ? <span className="shrink-0 text-sm text-muted-foreground">× {item.quantity}</span> : null}
            </span>
            {item.bringer ? (
              <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                <Avatar name={item.bringer.name} userId={item.bringer.id} imageKey={item.bringer.imageKey} className="size-4 text-[8px]" />
                <span className="min-w-0 truncate">
                  {mine ? t("group.youBring") : t.rich("group.brings", { name: <bdi>{item.bringer.name.trim().split(/\s+/)[0]}</bdi> })}
                  {packed ? ` · ${t("group.packed")}` : ""}
                </span>
              </span>
            ) : (
              <span className="text-xs font-medium text-amber-700 dark:text-amber-300">{t("group.nobody")}</span>
            )}
          </span>
        </label>
        {item.bringer ? null : (
          <Button type="button" size="sm" variant="outline" className="shrink-0" disabled={pending} onClick={() => run(() => bringGroupItem(tripId, item.id))}>
            {t("group.take")}
          </Button>
        )}
        <ItemMenu label={tCommon("actionsFor", { name: item.name })}>
          <Menu.Item className={menuItemClass} onClick={() => setEditing(true)}>
            <Pencil className="size-3.5" />
            {tCommon("edit")}
          </Menu.Item>
          <Menu.Item className={cn(menuItemClass, "text-destructive")} onClick={() => setConfirmingDelete(true)}>
            <Trash2 className="size-3.5" />
            {tCommon("delete")}
          </Menu.Item>
        </ItemMenu>
      </div>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
      <EditorDialog open={editing} onOpenChange={setEditing} title={t("bag.editTitle", { name: item.name })} description={t("group.addDescription")}>
        <ActionForm action={saveGroupItem.bind(null, tripId, item.id)} submitLabel={tCommon("save")} onSaved={() => setEditing(false)}>
          <ItemFields name={item.name} category={item.category} quantity={item.quantity} />
          <BringerField travelers={travelers} viewerId={viewerId} defaultValue={item.bringer?.id} />
        </ActionForm>
      </EditorDialog>
      <DeleteDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        message={t("shared.confirmDelete", { name: item.name })}
        onConfirm={() => {
          setConfirmingDelete(false);
          run(() => deleteSharedPackingItem(tripId, item.id));
        }}
      />
    </li>
  );
}
