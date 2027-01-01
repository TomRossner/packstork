"use client";

import { ArrowLeft, ArrowRight, Check, LoaderCircle, Pencil, Sparkles, TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { CheckBox } from "@/components/checkbox";
import { ConfirmationReader, type ReadFile } from "@/components/confirmation-reader";
import { WrongFileNotice } from "@/components/file-route";
import { useCloseFormDialog } from "@/components/form-dialog";
import { KeepFilesChoice, keepFiles } from "@/components/keep-files";
import { KindIcon } from "@/components/kind-icon";
import { FlightFields, StayFields, type PersonOption } from "@/components/plan-form";
import { TransportFields } from "@/components/transport-form";
import { Button } from "@/components/ui/button";
import { useLocale, useT } from "@/i18n/client";
import { INTL_LOCALES } from "@/i18n/config";
import { readBookings, type FoundBooking } from "@/lib/actions/booking-import";
import { bookIdea, createPlan } from "@/lib/actions/schedule";
import { endOf, needsDetails, startOf } from "@/lib/booking-import";
import type { FileKind } from "@/lib/file-kinds";
import { planColor, planIconColor, type TransportMode } from "@/lib/constants";
import { parseDateTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

export type BookingContext = {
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
export function BookingImport({ enabled, children, ...context }: BookingContext & { enabled: boolean; children: React.ReactNode }) {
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
            className="group/open flex cursor-pointer items-center gap-3 rounded-2xl border border-primary/50 bg-secondary shadow-soft hover:border-primary hover:bg-accent p-3 text-start transition-[background-color,border-color,transform] outline-none focus-visible:ring-4 focus-visible:ring-ring/30 active:scale-[0.99]"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-card text-primary">
              <Sparkles className="size-5" aria-hidden />
            </span>
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span className="font-medium">{t("open")}</span>
              <span className="text-xs text-pretty text-muted-foreground">{t("openHint")}</span>
            </span>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground" aria-hidden>
              <ArrowRight className="size-4 transition-transform group-hover/open:translate-x-0.5 rtl:rotate-180 rtl:group-hover/open:-translate-x-0.5" />
            </span>
          </button>
          {children}
        </>
      )}
    </div>
  );
}

/** Reading confirmations for a trip, then adding what they say. */
export function ImportSteps(context: BookingContext) {
  const [found, setFound] = useState<{ bookings: FoundBooking[]; note: string | null; files: ReadFile[] } | null>(null);
  if (found) return <FoundBookings {...context} found={found.bookings} note={found.note} files={found.files} onAgain={() => setFound(null)} />;
  return <ConfirmationReader read={readBookings.bind(null, context.tripId)} onFound={(bookings, note, files) => setFound({ bookings, note, files })} />;
}

/** Reads one confirmation that was chosen elsewhere, and adds what it says. The file is kept unless that's turned off. */
export function ImportFile({ file, ...context }: BookingContext & { file: File }) {
  const t = useT("bookingImport");
  const [read, setRead] = useState<{ bookings: FoundBooking[] } | { error: string; looksLike?: FileKind | null } | null>(null);
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const formData = new FormData();
    formData.set("file", file);
    readBookings(context.tripId, formData).then(setRead, () => setRead({ error: t("errors.failed") }));
  }, [context.tripId, file, t]);
  if (!read) {
    return (
      <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
        <LoaderCircle className="size-4 animate-spin" aria-hidden />
        {t("reading")}
      </p>
    );
  }
  if ("bookings" in read) return <FoundBookings {...context} found={read.bookings} note={null} files={[{ file, bookings: read.bookings }]} keepAtFirst />;
  if (read.looksLike) return <WrongFileNotice kind={read.looksLike} place="booking" file={file} />;
  return (
    <p role="alert" className="text-sm text-destructive">
      {read.error}
    </p>
  );
}

type Row = { chosen: boolean; open: boolean; replace: boolean; added: boolean; error: string | null; /** What the card's title shows, kept up to date with the form. */ shown: Record<string, string> };

const firstRow = ({ kind, fields, match }: FoundBooking): Row => ({
  chosen: match?.status !== "booked",
  open: match?.status !== "booked" && needsDetails(kind, fields),
  replace: match?.status === "idea" && match.sure,
  added: false,
  error: null,
  shown: fields,
});

/** The bookings being checked and their forms, which hold what will be saved. */
export function useFoundBookings(initial: FoundBooking[]) {
  const forms = useRef<(HTMLFormElement | null)[]>([]);
  const [found, setFound] = useState(initial);
  const [rows, setRows] = useState<Row[]>(() => initial.map(firstRow));
  const change = (index: number, next: Partial<Row>) => setRows((all) => all.map((row, at) => (at === index ? { ...row, ...next } : row)));

  return {
    forms,
    found,
    rows,
    change,
    append(more: FoundBooking[]) {
      setFound((all) => [...all, ...more]);
      setRows((all) => [...all, ...more.map(firstRow)]);
    },
    /** The form's values as they are now, so a corrected card says what it will add. */
    valuesOf(index: number) {
      const form = forms.current[index];
      return form ? Object.fromEntries([...new FormData(form)].filter((entry): entry is [string, string] => typeof entry[1] === "string")) : {};
    },
    /** The chosen bookings, or null after pointing at the first one that isn't complete. */
    ready() {
      const picked = rows.flatMap((row, index) => (row.chosen && !row.added ? [index] : []));
      const invalid = picked.filter((index) => !forms.current[index]?.checkValidity());
      if (invalid.length === 0) return picked;
      setRows((all) => all.map((row, index) => (invalid.includes(index) ? { ...row, open: true } : row)));
      // Once the fields are on screen, the browser can point at the one that's missing.
      window.setTimeout(() => forms.current[invalid[0]]?.reportValidity(), 50);
      return null;
    },
  };
}

function FoundBookings({ found, note, files, keepAtFirst = false, onAgain, ...context }: BookingContext & { found: FoundBooking[]; note: string | null; files: ReadFile[]; keepAtFirst?: boolean; onAgain?: () => void }) {
  const t = useT("bookingImport");
  const close = useCloseFormDialog();
  const list = useFoundBookings(found);
  const { forms, rows, change, valuesOf } = list;
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);
  const [keep, setKeep] = useState(keepAtFirst);
  const [unkept, setUnkept] = useState<string[]>([]);
  const waiting = rows.filter((row) => row.chosen && !row.added).length;

  function addAll() {
    setFailed(false);
    const picked = list.ready();
    if (!picked) return;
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
      if (!allSaved) return setFailed(true);
      // After the bookings, so a ticket can go with its flight.
      const missed = keep ? await keepFiles(context.tripId, files) : [];
      if (missed.length === 0) close?.();
      else setUnkept(missed);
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
      {note ? <Notice>{note}</Notice> : null}
      <BookingCards {...context} list={list} disabled={pending} />
      {files.length > 0 && waiting > 0 ? <KeepFilesChoice count={files.length} checked={keep} disabled={pending} onChange={setKeep} /> : null}
      {unkept.length > 0 ? (
        <p role="alert" className="text-sm text-destructive">
          {t("errors.unkept", { names: unkept.join(", ") })}
        </p>
      ) : null}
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
        {onAgain ? (
          <Button type="button" variant="ghost" className="h-auto min-h-11 whitespace-normal sm:min-h-10" disabled={pending} onClick={onAgain}>
            {t("again")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/** A card for each booking found, with its form behind Edit. */
export function BookingCards({
  list: { found, rows, forms, change, valuesOf },
  disabled = false,
  outside,
  ...context
}: BookingContext & {
  list: ReturnType<typeof useFoundBookings>;
  disabled?: boolean;
  /** Whether a booking is outside the trip, for a trip whose days can still change. */
  outside?: (fields: Record<string, string>) => boolean;
}) {
  const t = useT("bookingImport");
  return (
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
              disabled={disabled}
              onChoose={(chosen) => change(index, { chosen })}
              onToggle={() => change(index, row.open ? { open: false, shown: valuesOf(index) } : { open: true })}
            />
            {row.added ? null : (
              <>
                {match?.status === "booked" ? <Notice>{t("already")}</Notice> : null}
                {(outside ? outside(booking.fields) : booking.outside) ? <Notice>{t("outside")}</Notice> : null}
                {row.chosen && needsDetails(booking.kind, row.shown) ? <Notice>{t("missing")}</Notice> : null}
                {match?.status === "idea" ? (
                  <label className="flex items-start gap-2 text-sm">
                    <CheckBox checked={row.replace} disabled={disabled} onChange={(event) => change(index, { replace: event.target.checked })} />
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
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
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
function BookingFields({ booking, tripId, currency, people, destinations, flightLookup }: BookingContext & { booking: FoundBooking }) {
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
