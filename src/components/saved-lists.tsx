"use client";

import { useState } from "react";
import { Menu } from "@base-ui/react/menu";
import { Pencil, Trash2 } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { DeleteDialog } from "@/components/delete-dialog";
import { CheckList, Field, FieldGroup, Select } from "@/components/fields";
import { EditorDialog, ItemMenu, menuItemClass } from "@/components/packing-parts";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/client";
import { deleteSavedList, fillFromSavedList, renameSavedList, savePackingList } from "@/lib/actions/packing-list";
import { isolateName } from "@/lib/bidi";
import { cn } from "@/lib/utils";

export type SavedList = { id: string; name: string; items: string[] };
type Bag = { id: string; name: string };

/** Saves what's in your own bags as a list for other trips: a new one, or in place of one you have. */
export function SaveListDialog({
  open,
  onOpenChange,
  tripId,
  bags,
  lists,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tripId: string;
  /** Your bags that have something in them. */
  bags: Bag[];
  lists: SavedList[];
  /** Gets a line to show once it's saved. */
  onSaved: (notice: string) => void;
}) {
  const t = useT("packing");
  const [replaceId, setReplaceId] = useState("");
  const replaced = lists.find((list) => list.id === replaceId);
  // Starts on a new list each time, so an earlier choice to replace one isn't repeated by accident.
  const changeOpen = (next: boolean) => {
    if (!next) setReplaceId("");
    onOpenChange(next);
  };

  async function save(_state: null, formData: FormData) {
    const result = await savePackingList(tripId, null, formData);
    if (result?.ok) onSaved(t("lists.saved", { name: isolateName(replaced?.name ?? String(formData.get("name")).trim()) }));
    return result;
  }

  return (
    <EditorDialog open={open} onOpenChange={changeOpen} title={t("lists.save")} description={t("lists.saveHint")}>
      <ActionForm action={save} submitLabel={t("lists.save")} onSaved={() => changeOpen(false)}>
        {lists.length > 0 ? (
          <Field label={t("lists.saveAs")}>
            <Select name="replaceId" value={replaced?.id ?? ""} onChange={(event) => setReplaceId(event.target.value)}>
              <option value="">{t("lists.newList")}</option>
              {lists.map((list) => (
                <option key={list.id} value={list.id}>
                  {t("lists.replace", { name: isolateName(list.name) })}
                </option>
              ))}
            </Select>
          </Field>
        ) : null}
        {replaced ? null : (
          <Field label={t("lists.name")}>
            <Input name="name" maxLength={80} placeholder={t("lists.example")} required />
          </Field>
        )}
        {bags.length > 1 ? (
          <FieldGroup label={t("lists.bags")}>
            <CheckList name="bagId" options={bags.map((bag) => ({ id: bag.id, label: bag.name }))} />
          </FieldGroup>
        ) : (
          bags.map((bag) => <input key={bag.id} type="hidden" name="bagId" value={bag.id} />)
        )}
      </ActionForm>
    </EditorDialog>
  );
}

/** Your saved lists: pick one to add to a bag, or rename and delete them. */
export function FillFromListDialog({
  bagId,
  onClose,
  tripId,
  forId,
  bags,
  lists,
  onFilled,
}: {
  /** The bag picked to start with, "" for a new one, or null while it's closed. */
  bagId: string | null;
  onClose: () => void;
  tripId: string;
  /** The traveler without an account being packed for, or "" for yourself. */
  forId: string;
  bags: Bag[];
  lists: SavedList[];
  /** Gets a line that says what was added. */
  onFilled: (notice: string) => void;
}) {
  const t = useT("packing");
  const tCommon = useT("common");
  const [pickedId, setPickedId] = useState("");
  const [renaming, setRenaming] = useState<SavedList | null>(null);
  const [deleting, setDeleting] = useState<SavedList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const picked = lists.find((list) => list.id === pickedId) ?? lists[0];

  async function fill(_state: null, formData: FormData) {
    const result = await fillFromSavedList(tripId, null, formData);
    if (result.ok) {
      const { count = 0, skipped = 0 } = result;
      onFilled(
        count === 0
          ? t("lists.nothingNew")
          : [t("suggest.added", { count }), ...(skipped > 0 ? [t("lists.skipped", { count: skipped })] : [])].join(" "),
      );
    }
    return result;
  }

  return (
    <>
      <EditorDialog
        open={bagId !== null && lists.length > 0}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        title={t("lists.fillTitle")}
        description={t("lists.fillHint")}
      >
        <ActionForm action={fill} submitLabel={t("lists.add")} onSaved={onClose}>
          <input type="hidden" name="forId" value={forId} />
          <ul role="radiogroup" aria-label={t("lists.title")} className="grid max-h-[45dvh] grid-cols-[minmax(0,1fr)] gap-2 overflow-y-auto p-0.5">
            {lists.map((list) => (
              <li
                key={list.id}
                role="presentation"
                className={cn(
                  "flex items-center gap-1 rounded-2xl bg-surface pe-1 ring-1 ring-foreground/[0.06] transition-shadow",
                  list.id === picked?.id && "ring-2 ring-primary",
                )}
              >
                <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 py-3 ps-3.5">
                  <input
                    type="radio"
                    name="listId"
                    value={list.id}
                    checked={list.id === picked?.id}
                    onChange={() => setPickedId(list.id)}
                    className="mt-0.5 size-4 shrink-0 accent-primary"
                  />
                  <span className="grid min-w-0 flex-1 gap-0.5">
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <bdi className="font-medium [overflow-wrap:anywhere]">{list.name}</bdi>
                      <span className="text-xs text-muted-foreground">{t("lists.count", { count: list.items.length })}</span>
                    </span>
                    <span className="line-clamp-2 text-sm text-muted-foreground">{list.items.map(isolateName).join(", ")}</span>
                  </span>
                </label>
                <ItemMenu label={tCommon("actionsFor", { name: list.name })}>
                  <Menu.Item className={menuItemClass} onClick={() => setRenaming(list)}>
                    <Pencil className="size-3.5" />
                    {t("lists.rename")}
                  </Menu.Item>
                  <Menu.Item className={cn(menuItemClass, "text-destructive")} onClick={() => setDeleting(list)}>
                    <Trash2 className="size-3.5" />
                    {tCommon("delete")}
                  </Menu.Item>
                </ItemMenu>
              </li>
            ))}
          </ul>
          {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
          <Field label={t("lists.into")}>
            <Select name="luggageId" defaultValue={bagId ?? ""}>
              {bags.map((bag) => (
                <option key={bag.id} value={bag.id}>
                  {isolateName(bag.name)}
                </option>
              ))}
              <option value="">{t("lists.newBag")}</option>
            </Select>
          </Field>
        </ActionForm>
      </EditorDialog>
      {/* Outside the form above, so saving a name doesn't also add the list. */}
      {renaming ? (
        <EditorDialog
          open
          onOpenChange={(open) => {
            if (!open) setRenaming(null);
          }}
          title={t("lists.renameTitle", { name: isolateName(renaming.name) })}
          description={t("lists.renameHint")}
        >
          <ActionForm action={renameSavedList.bind(null, tripId, renaming.id)} submitLabel={tCommon("save")} onSaved={() => setRenaming(null)}>
            <Field label={t("lists.name")}>
              <Input name="name" maxLength={80} defaultValue={renaming.name} required />
            </Field>
          </ActionForm>
        </EditorDialog>
      ) : null}
      <DeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        message={t("lists.confirmDelete", { name: deleting?.name ?? "" })}
        onConfirm={() => {
          if (!deleting) return;
          setError(null);
          void deleteSavedList(tripId, deleting.id).then((result) => {
            if ("error" in result && result.error) setError(result.error);
            // The last one is gone, so there's nothing left to pick from.
            else if (lists.length === 1) onClose();
          });
          setDeleting(null);
        }}
      />
    </>
  );
}
