"use client";

import { Pencil, UsersRound } from "lucide-react";
import { useState } from "react";
import { ActionForm, InlineAction } from "@/components/action-form";
import { CheckBox } from "@/components/checkbox";
import { FormDialog } from "@/components/form-dialog";
import { MemberTag } from "@/components/member-tag";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { saveHousehold, splitHousehold } from "@/lib/actions/households";
import { isolateName } from "@/lib/bidi";

type Person = { id: string; name: string; imageKey: string | null };
type Household = { id: string; members: Person[] };

/** The trip's couples and families: who is together, and a form to add or change one. */
export function HouseholdsDialog({
  tripId,
  people,
  households,
  viewerId,
  isAdmin,
  triggerClassName,
}: {
  tripId: string;
  people: Person[];
  households: Household[];
  viewerId: string;
  isAdmin: boolean;
  triggerClassName?: string;
}) {
  const t = useT("households");
  const tCommon = useT("common");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const edited = households.find((household) => household.id === editing) ?? null;
  const own = households.find((household) => household.members.some((member) => member.id === viewerId));
  const names = (household: Household) =>
    new Intl.ListFormat(t.locale, { type: "conjunction" }).format(household.members.map((member) => isolateName(member.name.trim().split(/\s+/)[0] || member.name)));
  // Admins put anyone together. Others can only start one with themselves, from people who aren't in one yet.
  const takenBy = (id: string) => households.find((household) => household.id !== edited?.id && household.members.some((member) => member.id === id));
  const canAdd = isAdmin || !own;
  const choices = people.filter((person) => isAdmin || !takenBy(person.id));

  function change(next: boolean) {
    setOpen(next);
    if (!next) setEditing(null);
  }
  // Closed from here: the saved household gives the form a new key, so the form is gone before it could close the dialog itself.
  async function save(state: unknown, formData: FormData) {
    const result = await saveHousehold(tripId, edited?.id ?? null, state, formData);
    if ("ok" in result) change(false);
    return result;
  }

  return (
    <FormDialog
      title={t("title")}
      description={t("description")}
      icon={<UsersRound />}
      triggerLabel={t("trigger")}
      triggerVariant="outline"
      triggerClassName={triggerClassName}
      open={open}
      onOpenChange={change}
      withTrigger
    >
      <div className="grid gap-5">
        {households.length > 0 ? (
          <ul className="grid gap-2" aria-label={t("together")}>
            {households.map((household) => (
              <li key={household.id} className="grid gap-2 rounded-2xl bg-surface p-3.5 text-sm">
                <span className="font-medium [overflow-wrap:anywhere]">{names(household)}</span>
                {isAdmin || household.id === own?.id ? (
                  <span className="flex flex-wrap items-center gap-2">
                    <Button type="button" variant="outline" size="sm" aria-pressed={editing === household.id} onClick={() => setEditing(editing === household.id ? null : household.id)}>
                      <Pencil />
                      {t("change")}
                    </Button>
                    <InlineAction
                      action={splitHousehold.bind(null, tripId, household.id)}
                      label={t("separate")}
                      variant="ghost"
                      confirmTitle={t("separateTitle")}
                      confirmMessage={t("separateBody", { names: names(household) })}
                      leaving
                    />
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
        {edited || canAdd ? (
          <ActionForm key={edited?.id ?? `new-${households.length}`} action={save} submitLabel={edited ? tCommon("save") : t("submit")}>
            <fieldset className="grid gap-2">
              <legend className="mb-2 text-sm font-medium">{edited ? t("whoIn", { names: names(edited) }) : t("who")}</legend>
              {choices.map((person) => {
                // Someone who isn't an admin is always in their own.
                const fixed = !isAdmin && person.id === viewerId;
                const other = takenBy(person.id);
                return (
                  <label key={person.id} className="flex items-center gap-2.5 rounded-2xl bg-surface p-2.5 ps-3 text-sm">
                    {fixed ? <input type="hidden" name="member" value={person.id} /> : null}
                    <CheckBox
                      name={fixed ? undefined : "member"}
                      value={person.id}
                      disabled={fixed}
                      defaultChecked={fixed || (edited ? edited.members.some((member) => member.id === person.id) : person.id === viewerId && !own)}
                    />
                    <MemberTag userId={person.id} name={person.name} imageKey={person.imageKey} />
                    {other ? <span className="ms-auto text-xs text-muted-foreground">{t("badge", { names: names({ ...other, members: other.members.filter((member) => member.id !== person.id) }) })}</span> : null}
                  </label>
                );
              })}
            </fieldset>
            <p className="text-xs text-muted-foreground">{t("guestsHint")}</p>
          </ActionForm>
        ) : null}
      </div>
    </FormDialog>
  );
}
