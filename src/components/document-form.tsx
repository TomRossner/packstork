"use client";

import { FileImage, Plus, Upload } from "lucide-react";
import { useState } from "react";
import { ActionForm } from "@/components/action-form";
import { DocumentFileField } from "@/components/document-file-field";
import { Field, Select } from "@/components/fields";
import { FormDialog } from "@/components/form-dialog";
import { Input } from "@/components/ui/input";
import { createDocument } from "@/lib/actions/documents";
import { useT } from "@/i18n/client";
import { isolateName } from "@/lib/bidi";
import { DOCUMENT_KINDS, documentKindLabel } from "@/lib/constants";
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

export function DocumentFormToggle({
  tripId,
  currentUserId,
  members,
  flights,
  flightId = "",
  compact = false,
}: {
  tripId: string;
  currentUserId: string;
  members: { id: string; name: string }[];
  flights: FlightOption[];
  /** The flight chosen when the form opens. */
  flightId?: string;
  /** On the trip home's flight card: a smaller button that adds a ticket. */
  compact?: boolean;
}) {
  const t = useT("documents");
  const tToday = useT("today");
  const tLabels = useT("labels");
  const [kind, setKind] = useState("TICKET");
  return (
    <FormDialog
      title={t("form.addTitle")}
      description={t("form.addDescription")}
      icon={<FileImage />}
      triggerIcon={<Plus />}
      triggerLabel={compact ? tToday("addTicket") : undefined}
      triggerVariant={compact ? "outline" : "cta"}
      triggerSize={compact ? "sm" : "default"}
      triggerClassName={compact ? "w-fit" : "w-full sm:w-fit"}
    >
        <ActionForm action={createDocument.bind(null, tripId)} submitLabel={t("form.upload")} submitIcon={<Upload />}>
          <Field label={t("form.title")}>
            <Input name="title" required />
          </Field>
          <Field label={t("form.type")}>
            <Select name="kind" value={kind} onChange={(event) => setKind(event.target.value)}>
              {DOCUMENT_KINDS.map((kind) => (
                <option key={kind} value={kind}>
                  {documentKindLabel(tLabels, kind)}
                </option>
              ))}
            </Select>
          </Field>
          {kind === "TICKET" ? <TicketFlightField flights={flights} defaultValue={flightId} /> : null}
          <Field label={t("form.traveler")}>
            <Select name="userId" defaultValue={currentUserId}>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {isolateName(member.name)}
                </option>
              ))}
            </Select>
          </Field>
          <DocumentFileField required reader={null} />
        </ActionForm>
    </FormDialog>
  );
}
