"use client";

import { HeartPulse, Landmark, LoaderCircle, Pencil, Plus, Search } from "lucide-react";
import { useState, useTransition } from "react";
import { ActionForm, InlineAction } from "@/components/action-form";
import { Field } from "@/components/fields";
import { FormDialog } from "@/components/form-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { findEmbassies, removeEmbassy, saveEmbassy } from "@/lib/actions/emergency";
import { updateGuestAllergies } from "@/lib/actions/guests";
import { updateAllergies } from "@/lib/actions/profile";
import { EMERGENCY_LIMITS } from "@/lib/emergency";
import type { EmbassyResult } from "@/lib/places";

type Contact = { name: string; phone: string | null; address: string | null };

type EmbassyProps = {
  tripId: string;
  country: { code: string; name: string };
  forCountry: { code: string; name: string };
  contact: Contact | null;
  /** Google Maps can be searched for it. */
  canSearch: boolean;
};

function EmbassyForm({ tripId, country, forCountry, contact, canSearch }: EmbassyProps) {
  const t = useT("emergency");
  const [results, setResults] = useState<EmbassyResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<EmbassyResult | null>(null);
  const [searching, startSearch] = useTransition();
  const values = picked ?? contact;

  function search() {
    startSearch(async () => {
      const found = await findEmbassies(tripId, country.code, forCountry.code);
      setError("error" in found ? found.error : null);
      setResults("error" in found ? null : found.results);
    });
  }

  return (
    <div className="grid gap-4">
      {canSearch ? (
        <div className="grid gap-2">
          <Button type="button" variant="outline" disabled={searching} onClick={search}>
            {searching ? <LoaderCircle className="animate-spin" /> : <Search />}
            {searching ? t("embassy.searching") : t("embassy.search")}
          </Button>
          {error ? <p className="text-sm text-muted-foreground">{error}</p> : null}
          {results?.length === 0 ? <p className="text-sm text-muted-foreground">{t("embassy.noResults")}</p> : null}
          {results && results.length > 0 ? (
            <>
              <p className="text-xs text-muted-foreground">{t("embassy.check")}</p>
              <ul className="grid gap-1">
                {results.map((result) => (
                  <li key={result.id}>
                    <button
                      type="button"
                      aria-pressed={picked?.id === result.id}
                      className="w-full rounded-2xl px-3 py-2.5 text-start text-sm transition-colors hover:bg-muted aria-pressed:bg-secondary aria-pressed:ring-1 aria-pressed:ring-primary/25"
                      onClick={() => setPicked(result)}
                    >
                      <span className="block font-medium"><bdi>{result.name}</bdi></span>
                      <span className="block text-muted-foreground"><bdi>{result.address}</bdi></span>
                      {result.phone ? <span dir="ltr" className="text-muted-foreground tabular-nums">{result.phone}</span> : null}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      ) : null}
      <ActionForm action={saveEmbassy.bind(null, tripId, country.code, forCountry.code)} submitLabel={t("embassy.save")}>
        {/* A new pick starts the fields over with its details. */}
        <div key={picked?.id ?? "saved"} className="grid gap-3">
          <Field label={t("embassy.name")}>
            <Input name="name" defaultValue={values?.name} maxLength={EMERGENCY_LIMITS.name} autoComplete="off" required />
          </Field>
          <Field label={t("embassy.phone")}>
            <Input name="phone" type="tel" dir="ltr" defaultValue={values?.phone ?? ""} maxLength={EMERGENCY_LIMITS.phone} autoComplete="off" className="rtl:text-right" />
          </Field>
          <Field label={t("embassy.address")}>
            <Input name="address" defaultValue={values?.address ?? ""} maxLength={EMERGENCY_LIMITS.address} autoComplete="off" />
          </Field>
        </div>
      </ActionForm>
    </div>
  );
}

/** Adds or changes the embassy a trip keeps for one passport in one country. */
export function EmbassyDialog(props: EmbassyProps) {
  const t = useT("emergency");
  const { tripId, country, forCountry, contact } = props;
  return (
    <div className="flex flex-wrap items-center gap-1">
      <FormDialog
        title={t("embassy.title", { country: forCountry.name })}
        description={t("embassy.dialogHint", { country: country.name })}
        icon={<Landmark />}
        triggerIcon={contact ? <Pencil /> : <Plus />}
        triggerLabel={contact ? t("embassy.edit") : t("embassy.add")}
        triggerVariant={contact ? "ghost" : "outline"}
        triggerSize="sm"
      >
        <EmbassyForm {...props} />
      </FormDialog>
      {contact ? <InlineAction action={removeEmbassy.bind(null, tripId, country.code, forCountry.code)} label={t("embassy.remove")} iconOnly /> : null}
    </div>
  );
}

/** What helpers should know about the signed-in traveler, or about a guest of the trip. */
export function AllergiesForm({ defaultValue, guest }: { defaultValue: string | null; guest?: { tripId: string; id: string } }) {
  const t = useT("emergency");
  return (
    <ActionForm action={guest ? updateGuestAllergies.bind(null, guest.tripId, guest.id) : updateAllergies} submitLabel={t("allergies.save")}>
      <Field label={t("allergies.label")}>
        <Textarea name="allergies" rows={3} defaultValue={defaultValue ?? ""} maxLength={EMERGENCY_LIMITS.allergies} placeholder={t("allergies.placeholder")} />
      </Field>
      <p className="text-xs text-muted-foreground">{t(guest ? "allergies.guestHint" : "allergies.formHint")}</p>
    </ActionForm>
  );
}

export function AllergiesDialog({ name, value, guest }: { name: string; value: string | null; guest?: { tripId: string; id: string } }) {
  const t = useT("emergency");
  const tCommon = useT("common");
  return (
    <FormDialog
      title={t("allergies.editTitle", { name })}
      icon={<HeartPulse />}
      triggerIcon={value ? <Pencil /> : <Plus />}
      triggerLabel={value ? tCommon("edit") : t("allergies.add")}
      triggerVariant={value ? "ghost" : "outline"}
      triggerSize="sm"
      triggerClassName="shrink-0"
    >
      <AllergiesForm defaultValue={value} guest={guest} />
    </FormDialog>
  );
}
