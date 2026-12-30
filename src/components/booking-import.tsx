"use client";

import { ArrowLeft, Check, LoaderCircle, Pencil, Sparkles, TriangleAlert } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { CheckBox } from "@/components/checkbox";
import { DocumentFileField } from "@/components/document-file-field";
import { Field } from "@/components/fields";
import { useCloseFormDialog } from "@/components/form-dialog";
import { KindIcon } from "@/components/kind-icon";
import { FlightFields, StayFields, type PersonOption } from "@/components/plan-form";
import { TransportFields } from "@/components/transport-form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useLocale, useT } from "@/i18n/client";
import { INTL_LOCALES } from "@/i18n/config";
import { readBookings, type FoundBooking } from "@/lib/actions/booking-import";
import { bookIdea, createPlan } from "@/lib/actions/schedule";
import { endOf, MAX_PASTE, needsDetails, startOf } from "@/lib/booking-import";
import { planColor, planIconColor, type TransportMode } from "@/lib/constants";
import { parseDateTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

type Context = {
  tripId: string;
  currency: string;
  people: PersonOption[];
  destinations: { id: string; name: string }[];
  flightLookup: boolean;
};

/**
 * Sits above a booking form in its dialog: a button that swaps the form for reading a confirmation instead.
 * Each booking found gets the same form, already filled in, and is saved the same way.
 */
export function BookingImport({ enabled, children, ...context }: Context & { enabled: boolean; children: React.ReactNode }) {
  const t = useT("bookingImport");
  const [open, setOpen] = useState(false);
  if (!enabled) return children;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {open ? (
        <>
          <Button type="button" variant="ghost" size="sm" className="-ms-2 justify-self-start" onClick={() => setOpen(false)}>
            <ArrowLeft className="rtl:rotate-180" />
            {t("byHand")}
          </Button>
          <ImportSteps {...context} />
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex cursor-pointer items-center gap-3 rounded-2xl bg-secondary p-3 text-start transition-colors outline-none hover:bg-accent focus-visible:ring-4 focus-visible:ring-ring/30"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-card text-primary">
              <Sparkles className="size-5" aria-hidden />
            </span>
            <span className="grid min-w-0 gap-0.5">
              <span className="font-medium">{t("open")}</span>
              <span className="text-xs text-pretty text-muted-foreground">{t("openHint")}</span>
            </span>
          </button>
          {children}
        </>
      )}
    </div>
  );
}

function ImportSteps(context: Context) {
  const t = useT("bookingImport");
  const [found, setFound] = useState<FoundBooking[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (found) return <FoundBookings {...context} found={found} onAgain={() => setFound(null)} />;

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        setError(null);
        startTransition(async () => {
          // A file over the server's limit, or no connection, rejects instead of returning an error.
          const result = await readBookings(context.tripId, formData).catch(() => ({ error: t("errors.failed") }));
          if ("error" in result) setError(result.error);
          else setFound(result.bookings);
        });
      }}
    >
      <DocumentFileField label={t("file")} reader={null} />
      <Field label={t("paste")}>
        <Textarea name="text" rows={4} dir="auto" maxLength={MAX_PASTE} placeholder={t("pastePlaceholder")} className="max-h-48" />
      </Field>
      <p className="text-xs text-pretty text-muted-foreground">{t("privacy")}</p>
      {error ? (
        <p role="alert" className="animate-fade-in rounded-2xl bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" /> : <Sparkles />}
        {pending ? t("reading") : t("read")}
      </Button>
      {pending ? (
        <p role="status" className="text-center text-xs text-muted-foreground">
          {t("wait")}
        </p>
      ) : null}
    </form>
  );
}

type Row = { chosen: boolean; open: boolean; replace: boolean; added: boolean; error: string | null; /** What the card's title shows, kept up to date with the form. */ shown: Record<string, string> };

function FoundBookings({ found, onAgain, ...context }: Context & { found: FoundBooking[]; onAgain: () => void }) {
  const t = useT("bookingImport");
  const close = useCloseFormDialog();
  const forms = useRef<(HTMLFormElement | null)[]>([]);
  const [rows, setRows] = useState<Row[]>(() =>
    found.map(({ kind, fields, match }) => ({
      chosen: match?.status !== "booked",
      open: match?.status !== "booked" && needsDetails(kind, fields),
      replace: match?.status === "idea" && match.sure,
      added: false,
      error: null,
      shown: fields,
    })),
  );
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);
  const change = (index: number, next: Partial<Row>) => setRows((all) => all.map((row, at) => (at === index ? { ...row, ...next } : row)));

  /** The form's values as they are now, so a corrected card says what it will add. */
  const valuesOf = (index: number) => {
    const form = forms.current[index];
    return form ? Object.fromEntries([...new FormData(form)].filter((entry): entry is [string, string] => typeof entry[1] === "string")) : {};
  };
  const waiting = rows.filter((row) => row.chosen && !row.added).length;

  function addAll() {
    setFailed(false);
    const picked = rows.flatMap((row, index) => (row.chosen && !row.added ? [index] : []));
    const invalid = picked.filter((index) => !forms.current[index]?.checkValidity());
    if (invalid.length > 0) {
      setRows((all) => all.map((row, index) => (invalid.includes(index) ? { ...row, open: true } : row)));
      // Once the fields are on screen, the browser can point at the one that's missing.
      window.setTimeout(() => forms.current[invalid[0]]?.reportValidity(), 50);
      return;
    }
    startTransition(async () => {
      let allSaved = true;
      // One at a time: each converts its price and tells the group, and a failed one mustn't stop the others.
      for (const index of picked) {
        const { match } = found[index];
        const formData = new FormData(forms.current[index]!);
        const save = match?.status === "idea" && rows[index].replace ? bookIdea(context.tripId, match.id, null, formData) : createPlan(context.tripId, null, formData);
        const result: { ok?: boolean; error?: unknown } = await save.catch(() => ({}));
        const error = result.ok ? null : typeof result.error === "string" ? result.error : t("errors.save");
        if (error) allSaved = false;
        change(index, error ? { error, open: true } : { added: true, open: false, error: null, shown: valuesOf(index) });
      }
      if (allSaved) close?.();
      else setFailed(true);
    });
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="grid gap-0.5">
        <p role="status" className="font-heading text-lg font-semibold">
          {t("found", { count: found.length })}
        </p>
        <p className="text-sm text-muted-foreground">{t("check")}</p>
      </div>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3">
        {found.map((booking, index) => {
          const row = rows[index];
          const { match } = booking;
          return (
            <li key={index} className={cn("grid grid-cols-[minmax(0,1fr)] gap-3 rounded-2xl bg-surface p-3", !row.chosen && !row.added && "opacity-70")}>
              <BookingSummary
                booking={booking}
                shown={row.shown}
                chosen={row.chosen}
                added={row.added}
                open={row.open}
                disabled={pending}
                onChoose={(chosen) => change(index, { chosen })}
                onToggle={() => change(index, row.open ? { open: false, shown: valuesOf(index) } : { open: true })}
              />
              {row.added ? null : (
                <>
                  {match?.status === "booked" ? <Notice>{t("already")}</Notice> : null}
                  {booking.outside ? <Notice>{t("outside")}</Notice> : null}
                  {row.chosen && needsDetails(booking.kind, row.shown) ? <Notice>{t("missing")}</Notice> : null}
                  {match?.status === "idea" ? (
                    <label className="flex items-start gap-2 text-sm">
                      <CheckBox checked={row.replace} disabled={pending} onChange={(event) => change(index, { replace: event.target.checked })} />
                      <span className="min-w-0 wrap-anywhere">{t.rich("replace", { idea: <bdi className="font-medium">{match.label}</bdi> })}</span>
                    </label>
                  ) : null}
                </>
              )}
              {/* Kept in the page while closed: its fields are what gets saved. */}
              {row.added ? null : (
                <form
                  ref={(form) => {
                    forms.current[index] = form;
                  }}
                  hidden={!row.open}
                  className={row.open ? "grid grid-cols-[minmax(0,1fr)] gap-3 border-t border-foreground/10 pt-3" : undefined}
                  onSubmit={(event) => {
                    event.preventDefault();
                    change(index, { open: false, shown: valuesOf(index) });
                  }}
                >
                  <input type="hidden" name="kind" value={booking.kind} />
                  <BookingFields {...context} booking={booking} />
                </form>
              )}
              {row.error ? (
                <p role="alert" className="rounded-2xl bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
                  {row.error}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          {t("errors.some")}
        </p>
      ) : null}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
        {waiting > 0 ? (
          <Button type="button" size="lg" disabled={pending} onClick={addAll}>
            {pending ? <LoaderCircle className="animate-spin" /> : null}
            {pending ? t("adding") : t("add", { count: waiting })}
          </Button>
        ) : null}
        <Button type="button" variant="ghost" className="h-auto min-h-11 whitespace-normal sm:min-h-10" disabled={pending} onClick={onAgain}>
          {t("again")}
        </Button>
      </div>
    </div>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-1.5 text-xs text-amber-800 dark:text-amber-300">
      <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
      {children}
    </p>
  );
}

function BookingSummary({
  booking: { kind },
  shown,
  chosen,
  added,
  open,
  disabled,
  onChoose,
  onToggle,
}: {
  booking: FoundBooking;
  shown: Record<string, string>;
  chosen: boolean;
  added: boolean;
  open: boolean;
  disabled: boolean;
  onChoose: (chosen: boolean) => void;
  onToggle: () => void;
}) {
  const t = useT("bookingImport");
  const tLabels = useT("labels");
  const tCommon = useT("common");
  const locale = useLocale();
  const iconKind = kind === "TRANSIT" ? `TRANSPORT_${shown.mode}` : kind;
  const kindName = tLabels.dynamic(`planKinds.${kind}`, undefined, kind);
  const title =
    kind === "FLIGHT"
      ? [shown.airline, shown.flightNumber].filter(Boolean).join(" ")
      : kind === "STAY"
        ? shown.name
        : [shown.operator, shown.number].filter(Boolean).join(" ") || shown.placeName;
  // The airport fields can hold "TLV · Ben Gurion…" after an edit.
  const code = (value = "") => value.split(" · ")[0];
  const route = kind === "FLIGHT" ? [code(shown.fromAirport), code(shown.toAirport)] : kind === "TRANSIT" ? [shown.placeName, shown.toName] : [];
  const dayFormat = new Intl.DateTimeFormat(INTL_LOCALES[locale], { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const [start, end] = [startOf(shown), endOf(shown)];
  const moment = (value: string, withDay = true) => {
    const date = parseDateTime(`${value.slice(0, 10)}T00:00`);
    return date ? [withDay ? dayFormat.format(date) : "", value.slice(11, 16)].filter(Boolean).join(", ") : "";
  };
  // A flight that lands the same day only needs its time.
  const when = [moment(start), moment(end, end.slice(0, 10) !== start.slice(0, 10))].filter(Boolean).join(" – ");
  const name = title || kindName;
  return (
    <div className="flex items-start gap-3">
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", planColor(iconKind) ?? planColor(kind))}>
        <KindIcon kind={iconKind} className={cn("size-5", planIconColor(iconKind) ?? planIconColor(kind))} />
      </span>
      <div className="grid min-w-0 flex-1 gap-0.5">
        <p className="font-medium wrap-anywhere">
          <bdi>{name}</bdi>
        </p>
        {route.some(Boolean) ? (
          <p className="text-sm wrap-anywhere text-muted-foreground">
            <bdi>{route.filter(Boolean).join(" → ")}</bdi>
          </p>
        ) : null}
        {when ? <p className="text-sm text-muted-foreground">{when}</p> : null}
        {added ? null : (
          <Button type="button" variant="outline" size="xs" className="mt-1 justify-self-start" aria-expanded={open} disabled={disabled} onClick={onToggle}>
            {open ? <Check /> : <Pencil />}
            {open ? t("done") : tCommon("edit")}
          </Button>
        )}
      </div>
      {added ? (
        <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
          <Check className="size-4" aria-hidden />
          {t("added")}
        </span>
      ) : (
        <CheckBox checked={chosen} disabled={disabled} aria-label={t("choose", { name })} onChange={(event) => onChoose(event.target.checked)} />
      )}
    </div>
  );
}

/** The booking's own form, the same one used to add it by hand. */
function BookingFields({ booking, tripId, currency, people, destinations, flightLookup }: Context & { booking: FoundBooking }) {
  const { fields } = booking;
  const travelerIds = booking.travelerIds ?? undefined;
  const cost = { showCost: true, currency, amount: fields.amount, amountCurrency: fields.currency };
  if (booking.kind === "FLIGHT") {
    return (
      <FlightFields
        tripId={tripId}
        people={people}
        lookup={flightLookup}
        airline={fields.airline}
        flightNumber={fields.flightNumber}
        fromAirport={fields.fromAirport}
        fromTerminal={fields.fromTerminal}
        toAirport={fields.toAirport}
        toTerminal={fields.toTerminal}
        departAt={fields.departAt}
        arriveAt={fields.arriveAt}
        confirmation={fields.confirmation}
        seats={fields.seats}
        travelerIds={travelerIds}
        {...cost}
      />
    );
  }
  if (booking.kind === "STAY") {
    return (
      <StayFields
        destinations={destinations}
        destinationId={booking.destinationId}
        name={fields.name}
        address={fields.address}
        checkIn={fields.checkIn}
        checkOut={fields.checkOut}
        confirmation={fields.confirmation}
        {...cost}
      />
    );
  }
  const place = (name: string) => ({ name, placeId: "", lat: null, lng: null });
  return (
    <TransportFields
      people={people}
      draft={{
        mode: fields.mode as TransportMode,
        operator: fields.operator,
        number: fields.number,
        from: place(fields.placeName),
        to: place(fields.toName),
        departAt: fields.departAt,
        arriveAt: fields.arriveAt,
        confirmation: fields.confirmation,
        seats: fields.seats,
        notes: "",
        travelerIds,
      }}
      {...cost}
    />
  );
}
