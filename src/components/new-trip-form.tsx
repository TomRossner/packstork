"use client";

import { Plus, Sparkles } from "lucide-react";
import { redirect } from "next/navigation";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { ActionForm } from "@/components/action-form";
import { BookingCards, Notice, useFoundBookings } from "@/components/booking-import";
import { ConfirmationReader, type ReadFile } from "@/components/confirmation-reader";
import { CountriesPicker } from "@/components/countries-picker";
import { CurrencyPicker } from "@/components/currency-picker";
import { KeepFilesChoice, keepFiles } from "@/components/keep-files";
import type { PersonOption } from "@/components/plan-form";
import { Storbert } from "@/components/storbert";
import { TripDatesFields } from "@/components/trip-dates-fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocale, useT } from "@/i18n/client";
import { readFirstBookings, type FoundBooking } from "@/lib/actions/booking-import";
import { createTrip } from "@/lib/actions/trips";
import { endOf, MAX_TRIP_BOOKINGS, newBookings, startOf, tripFromBookings } from "@/lib/booking-import";
import { countryName } from "@/lib/account-details";
import { formatMonthYear, parseDate } from "@/lib/dates";

type Range = { start: string; end: string };
type Filled = { name: string; dates: Range; countries: string[] };

/** What the bookings put in the trip's fields. A field starts over when its value here changes. */
const Trip = createContext<{ filled: Filled; endMissing: boolean; onDates: (range: Range) => void; onCurrency: (code: string) => void } | null>(null);
const useTrip = () => useContext(Trip)!;

const nothing: Filled = { name: "", dates: { start: "", end: "" }, countries: [] };
const same = (a: string[], b: string[]) => a.join() === b.join();

/**
 * The form for a trip you put together yourself. With confirmations of what's already booked, it fills itself
 * in and saves the bookings with the trip.
 */
export function NewTripForm({
  canRead,
  person,
  submitLabel,
  submitIcon,
  children,
}: {
  canRead: boolean;
  /** Whoever is making the trip: the only traveler so far. */
  person: PersonOption;
  submitLabel: string;
  submitIcon: React.ReactNode;
  children: React.ReactNode;
}) {
  const t = useT("bookingImport");
  const locale = useLocale();
  const page = useRef<HTMLDivElement>(null);
  const sent = useRef<HTMLInputElement>(null);
  const list = useFoundBookings([]);
  const [filled, setFilled] = useState(nothing);
  // What the bookings last suggested, to tell it from what was typed.
  const suggested = useRef(nothing);
  const [range, setRange] = useState(nothing.dates);
  const [currency, setCurrency] = useState("USD");
  const [files, setFiles] = useState<ReadFile[]>([]);
  const [keep, setKeep] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [unread, setUnread] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [step, setStep] = useState<"closed" | "read" | "found">("closed");
  const onWaiting = useCallback((waiting: boolean) => {
    setUnread(waiting);
    setProblem(null);
  }, []);

  // The way back isn't booked yet, and a start on its own would save as a one-day trip.
  const endMissing = filled.dates.start !== "" && range.start === filled.dates.start && !range.end;

  function addFound(bookings: FoundBooking[], skipped: string | null, readFiles: ReadFile[]) {
    setFiles((all) => [...all, ...readFiles]);
    const more = newBookings(list.found, bookings).slice(0, MAX_TRIP_BOOKINGS - list.found.length);
    list.append(more);
    setNote(skipped);
    setStep("found");
    const trip = tripFromBookings([...list.found, ...more]);
    const form = page.current?.querySelector<HTMLFormElement>("[data-new-trip] > form");
    if (!trip || !form) return;

    // Only what's still empty, or what an earlier confirmation put there.
    const now = new FormData(form);
    const typedName = String(now.get("name") ?? "").trim();
    const typedCountries = now.getAll("countries").map(String);
    const start = parseDate(trip.start);
    const place = trip.place || (trip.countries[0] ? countryName(trip.countries[0], locale) : "");
    const name = place && start ? t("start.tripName", { place, month: formatMonthYear(start, locale) }) : place;
    const before = suggested.current;
    const untouched = (range.start === "" && range.end === "") || (range.start === before.dates.start && range.end === before.dates.end);
    const next: Filled = { name, dates: { start: trip.start, end: trip.end }, countries: trip.countries };
    suggested.current = next;
    const dates = untouched ? next.dates : range;
    setFilled({
      name: typedName === "" || typedName === before.name ? next.name : typedName,
      dates,
      countries: typedCountries.length === 0 || same(typedCountries, before.countries) ? next.countries : typedCountries,
    });
    setRange(dates);
  }

  /** Makes the trip, then sends the files to keep: they'd be too much for one request together. */
  async function create(state: unknown, formData: FormData) {
    const keeping = keep && files.length > 0;
    if (keeping) formData.set("keepFiles", "1");
    const result = await createTrip(state, formData);
    if (!("tripId" in result) || !result.tripId) return result;
    const missed = await keepFiles(result.tripId, files);
    redirect(missed.length > 0 ? `/trips/${result.tripId}/documents?unkept=${missed.length}` : `/trips/${result.tripId}`);
  }

  const outside = (fields: Record<string, string>) => {
    if (!range.start || !range.end) return false;
    return [startOf(fields), endOf(fields)].some((value) => value !== "" && (value.slice(0, 10) < range.start || value.slice(0, 10) > range.end));
  };

  return (
    <div ref={page} className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {canRead ? (
        <section aria-label={t("start.title")} className="grid grid-cols-[minmax(0,1fr)] gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] sm:p-6">
          <div className="flex items-center gap-3">
            <Storbert face mood={reading ? "searching" : "idle"} className="size-14 shrink-0" />
            <div className="grid min-w-0 gap-0.5">
              <h2 className="font-heading text-base font-semibold">{t("start.title")}</h2>
              <p className="text-sm text-pretty text-muted-foreground">{t("start.newBody")}</p>
            </div>
          </div>
          {list.found.length > 0 ? (
            <>
              <div className="grid gap-0.5">
                <p role="status" className="font-medium">
                  {t("found", { count: list.found.length })}
                </p>
                <p className="text-sm text-muted-foreground">{t("start.check")}</p>
              </div>
              {note ? <Notice>{note}</Notice> : null}
              <BookingCards tripId="" currency={currency} people={[person]} destinations={[]} flightLookup={false} list={list} outside={outside} />
              {files.length > 0 ? <KeepFilesChoice count={files.length} checked={keep} onChange={setKeep} /> : null}
            </>
          ) : null}
          {step === "read" ? (
            <ConfirmationReader
              read={async (formData) => {
                setReading(true);
                return readFirstBookings(formData).finally(() => setReading(false));
              }}
              onFound={addFound}
              onWaiting={onWaiting}
            />
          ) : list.found.length < MAX_TRIP_BOOKINGS ? (
            <Button type="button" variant="outline" className="h-auto min-h-11 whitespace-normal" onClick={() => setStep("read")}>
              {step === "found" ? <Plus /> : <Sparkles />}
              {step === "found" ? t("again") : t("start.open")}
            </Button>
          ) : null}
          {problem ? (
            <p role="alert" className="animate-fade-in rounded-2xl bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
              {problem}
            </p>
          ) : null}
        </section>
      ) : null}

      <Trip.Provider value={{ filled, endMissing, onDates: setRange, onCurrency: setCurrency }}>
        <div data-new-trip>
          <ActionForm
            action={create}
            submitLabel={submitLabel}
            submitIcon={submitIcon}
            submitVariant="cta"
            className="grid gap-4"
            onSubmit={(event) => {
              const stop = (selector: string) => {
                event.preventDefault();
                page.current?.querySelector(selector)?.scrollIntoView({ block: "center", behavior: "smooth" });
              };
              if (unread) {
                setProblem(t("start.unread"));
                return stop("section");
              }
              if (endMissing) return stop("[data-trip-dates]");
              const picked = list.ready();
              if (!picked) return event.preventDefault();
              const forms = picked.map((index) => [...new FormData(list.forms.current[index]!)].filter(([, value]) => typeof value === "string"));
              if (sent.current) sent.current.value = forms.length > 0 ? JSON.stringify(forms) : "";
            }}
          >
            {children}
            <input ref={sent} type="hidden" name="bookings" defaultValue="" />
          </ActionForm>
        </div>
      </Trip.Provider>
    </div>
  );
}

export function NewTripName({ placeholder }: { placeholder: string }) {
  const { filled } = useTrip();
  return <Input key={filled.name} name="name" defaultValue={filled.name} placeholder={placeholder} minLength={2} autoComplete="off" required />;
}

export function NewTripDates() {
  const t = useT("bookingImport");
  const { filled, endMissing, onDates } = useTrip();
  return (
    <div data-trip-dates className="grid gap-2">
      <TripDatesFields key={`${filled.dates.start}|${filled.dates.end}`} defaultStart={filled.dates.start} defaultEnd={filled.dates.end} onChange={onDates} />
      {endMissing ? (
        <div role="status">
          <Notice>{t("start.endMissing")}</Notice>
        </div>
      ) : null}
    </div>
  );
}

export function NewTripCountries() {
  const { filled } = useTrip();
  return <CountriesPicker key={filled.countries.join()} defaultValue={filled.countries} />;
}

export function NewTripCurrency() {
  const { onCurrency } = useTrip();
  return <CurrencyPicker name="baseCurrency" defaultValue="USD" onValueChange={onCurrency} />;
}
