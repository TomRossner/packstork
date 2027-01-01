"use client";

import { FileImage, Plus, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { DocumentFileField, type FileReader } from "@/components/document-file-field";
import { Field, Select } from "@/components/fields";
import { FormDialog } from "@/components/form-dialog";
import { Input } from "@/components/ui/input";
import { createDocument } from "@/lib/actions/documents";
import { sortFile } from "@/lib/actions/file-sorter";
import { useT } from "@/i18n/client";
import { isolateName } from "@/lib/bidi";
import { DOCUMENT_KINDS, documentKindLabel } from "@/lib/constants";
import { misfit, tripDocumentKind, type FileKind } from "@/lib/file-kinds";
import { NOT_A_FLIGHT } from "@/lib/flight-day";

export type FlightOption = { id: string; label: string };

/** Which flight a ticket is for, so it's at hand on the day. Nothing when the trip has no flights. */
export function TicketFlightField({ flights, defaultValue }: { flights: FlightOption[]; defaultValue: string }) {
  const t = useT("documents");
  if (flights.length === 0) return null;
  return (
    <Field label={t("form.flight")}>
      <Select name="flightId" defaultValue={defaultValue}>
        <option value="">{t("form.allFlights")}</option>
        {flights.map((flight) => (
          <option key={flight.id} value={flight.id}>
            {flight.label}
          </option>
        ))}
        <option value={NOT_A_FLIGHT}>{t("form.notFlight")}</option>
      </Select>
    </Field>
  );
}

type DocumentFormProps = {
  tripId: string;
  currentUserId: string;
  members: { id: string; name: string }[];
  flights: FlightOption[];
  /** The flight chosen when the form opens. */
  flightId?: string;
  /** Whether the title and type can be read from the file. */
  canRead?: boolean;
  /** A file chosen before the form opened, with what it was found to be. */
  file?: File | null;
  title?: string | null;
  kind?: FileKind | null;
};

export function DocumentForm({ tripId, currentUserId, members, flights, flightId = "", canRead = false, file = null, title = null, kind: fileKind = null }: DocumentFormProps) {
  const t = useT("documents");
  const tLabels = useT("labels");
  const [kind, setKind] = useState<string>(fileKind ? tripDocumentKind(fileKind) : "TICKET");
  const [flight, setFlight] = useState(fileKind === "TICKET" ? NOT_A_FLIGHT : flightId);
  const titleRef = useRef<HTMLInputElement>(null);
  const readTitle = useRef("");
  const choseKind = useRef(false);
  const reader: FileReader = {
    place: "document",
    read: async (body) => {
      const sorted = await sortFile(tripId, body);
      if (sorted.status !== "read") return sorted;
      return { status: "read", facts: { title: sorted.title, kind: sorted.kind }, looksLike: misfit("document", sorted.kind) };
    },
    fields: [],
    hint: t("file.tripHint"),
    nothingFound: t("file.tripNothing"),
    apply: (facts) => {
      const filled: string[] = [];
      const input = titleRef.current;
      // A title someone typed stays.
      if (facts.title && input && (!input.value.trim() || input.value === readTitle.current)) {
        input.value = facts.title;
        readTitle.current = facts.title;
        filled.push(t("file.fields.title"));
      }
      if (facts.kind && !choseKind.current) {
        setKind(tripDocumentKind(facts.kind as FileKind));
        if (facts.kind === "TICKET") setFlight(NOT_A_FLIGHT);
        filled.push(t("file.fields.type"));
      }
      return filled;
    },
  };
  return (
    <ActionForm action={createDocument.bind(null, tripId)} submitLabel={t("form.upload")} submitIcon={<Upload />}>
      <DocumentFileField required startFile={file} reader={canRead && !title ? reader : null} />
      <Field label={t("form.title")}>
        <Input ref={titleRef} name="title" defaultValue={title ?? undefined} required />
      </Field>
      <Field label={t("form.type")}>
        <Select
          name="kind"
          value={kind}
          onChange={(event) => {
            choseKind.current = true;
            setKind(event.target.value);
          }}
        >
          {DOCUMENT_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {documentKindLabel(tLabels, kind)}
            </option>
          ))}
        </Select>
      </Field>
      {kind === "TICKET" ? <TicketFlightField key={flight} flights={flights} defaultValue={flight} /> : null}
      <Field label={t("form.traveler")}>
        <Select name="userId" defaultValue={currentUserId}>
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {isolateName(member.name)}
            </option>
          ))}
        </Select>
      </Field>
    </ActionForm>
  );
}

export function DocumentFormToggle({
  compact = false,
  byHand = false,
  ...form
}: DocumentFormProps & {
  /** On the trip home's flight card: a smaller button that adds a ticket. */
  compact?: boolean;
  /** Next to "Add any document": the quieter way, without sorting. */
  byHand?: boolean;
}) {
  const t = useT("documents");
  const tToday = useT("today");
  const tFiles = useT("files");
  return (
    <FormDialog
      title={t("form.addTitle")}
      description={t("form.addDescription")}
      icon={<FileImage />}
      triggerIcon={<Plus />}
      triggerLabel={compact ? tToday("addTicket") : byHand ? tFiles("byHand") : undefined}
      triggerVariant={compact || byHand ? "outline" : "cta"}
      triggerSize={compact ? "sm" : "default"}
      triggerClassName={compact ? "w-fit" : "w-full sm:w-fit"}
    >
      <DocumentForm {...form} />
    </FormDialog>
  );
}
