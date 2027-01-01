"use client";

import { Check, ChevronRight, FileText, FolderInput, LoaderCircle, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { ImportFile } from "@/components/booking-import";
import { DocumentForm } from "@/components/document-form";
import { ExpenseForm } from "@/components/expense-form";
import { Field, Select } from "@/components/fields";
import { FileDrop, MAX_FILES, readyFiles } from "@/components/file-drop";
import { FileRouteContext, type FileRoute } from "@/components/file-route";
import { CloseFormDialogProvider, FormDialog, useCloseFormDialog } from "@/components/form-dialog";
import { IconTile } from "@/components/icon-tile";
import { CalendarFill, DocumentFill, IdCardFill, InsuranceFill, WalletFill } from "@/components/icons/filled";
import { PolicyForm } from "@/components/insurance-board";
import { MemberTag } from "@/components/member-tag";
import { PersonalDocumentForm } from "@/components/personal-documents";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { createExpense, scanReceipt } from "@/lib/actions/expenses";
import { loadSorterTrip, sortFile, type SorterTrip } from "@/lib/actions/file-sorter";
import { FILE_PLACES, placeOf, type FileKind, type FilePlace } from "@/lib/file-kinds";
import { closeSorter, openSorter, useSorterRequest, type SorterRequest } from "@/lib/sorter-request";
import { cn } from "@/lib/utils";

const PLACES = {
  booking: { icon: CalendarFill, tone: "tone-indigo" },
  insurance: { icon: InsuranceFill, tone: "tone-rose" },
  expense: { icon: WalletFill, tone: "tone-lime" },
  identity: { icon: IdCardFill, tone: "tone-teal" },
  document: { icon: DocumentFill, tone: "tone-orange" },
} as const;

/** Opens the dialog that takes any document, from a button of the caller's own. */
export function AnyDocumentButton({ tripId, ...button }: { tripId: string } & Omit<React.ComponentProps<typeof Button>, "onClick" | "children">) {
  const t = useT("files");
  return (
    <Button type="button" {...button} onClick={() => openSorter(tripId)}>
      <Sparkles />
      {t("title")}
    </Button>
  );
}

/** On the trip home: the same, as a row that says what it's for. */
export function AnyDocumentCard({ tripId }: { tripId: string }) {
  const t = useT("files");
  return (
    <button
      type="button"
      onClick={() => openSorter(tripId)}
      className="group/any flex min-w-0 cursor-pointer items-center gap-3 rounded-3xl bg-card p-4 text-start shadow-soft ring-1 ring-foreground/[0.05] transition-[box-shadow,transform] duration-200 outline-none hover:shadow-lift focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.99] lg:col-span-6"
    >
      <IconTile tone="tone-orange">
        <FolderInput />
      </IconTile>
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="font-heading text-base font-semibold tracking-tight">{t("title")}</span>
        <span className="text-sm text-pretty text-muted-foreground">{t("hint")}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover/any:translate-x-0.5 rtl:rotate-180 rtl:group-hover/any:-translate-x-0.5" aria-hidden />
    </button>
  );
}

/** Around a trip's pages: where a file added on the wrong one goes, and the dialog that takes it there. */
export function FileSorterProvider({ tripId, children }: { tripId: string; children: React.ReactNode }) {
  const t = useT("files");
  const router = useRouter();
  const request = useSorterRequest();
  const route = useMemo<FileRoute>(() => ({ leaves: true, targets: [{ id: tripId, send: (file, kind) => openSorter(tripId, file, kind) }] }), [tripId]);
  return (
    <FileRouteContext.Provider value={route}>
      {children}
      {request?.tripId === tripId ? (
        <FormDialog
          title={t("title")}
          description={t("description")}
          icon={<FolderInput />}
          open={request.open}
          onOpenChange={(open) => {
            if (open) return;
            closeSorter();
            // What was added shows on the page behind.
            router.refresh();
          }}
          wide
        >
          <FileSorter key={request.id} request={request} />
        </FormDialog>
      ) : null}
    </FileRouteContext.Provider>
  );
}

/** Around a person's own documents, which have no trip: offers the trips a file could be for. */
export function TripsFileRoute({ trips, children }: { trips: { id: string; name: string }[]; children: React.ReactNode }) {
  const router = useRouter();
  const route: FileRoute = {
    leaves: true,
    targets: trips.map(({ id, name }) => ({
      id,
      name,
      send: (file, kind) => {
        openSorter(id, file, kind);
        router.push(`/trips/${id}`);
      },
    })),
  };
  return <FileRouteContext.Provider value={route}>{children}</FileRouteContext.Provider>;
}

type Item = {
  id: number;
  file: File;
  state: "sorting" | "ready" | "saved";
  kind: FileKind | null;
  place: FilePlace | null;
  title: string | null;
  error: string | null;
  /** Its form was opened, so it stays in the page with what was typed. */
  opened: boolean;
};
type State = { items: Item[]; open: number | null };
type Change =
  | { type: "add"; items: Item[] }
  | { type: "sorted"; id: number; kind: FileKind | null; title: string | null; error: string | null }
  | { type: "place"; id: number; place: FilePlace; kind: FileKind | null }
  | { type: "open"; id: number | null }
  | { type: "saved"; id: number }
  | { type: "remove"; id: number };

const open = (state: State, id: number | null): State => ({
  open: id,
  items: state.items.map((item) => (item.id === id ? { ...item, opened: true } : item)),
});

/** The next file whose place is known, so one is always open until all are added. */
const nextUp = (items: Item[]) => items.find((item) => item.state === "ready" && item.place)?.id ?? null;

function reduce(state: State, change: Change): State {
  const update = (id: number, next: Partial<Item>) => state.items.map((item) => (item.id === id ? { ...item, ...next } : item));
  switch (change.type) {
    case "add": {
      const items = [...state.items, ...change.items];
      return state.open === null ? open({ items, open: null }, nextUp(items)) : { ...state, items };
    }
    case "sorted": {
      const { id, kind, title, error } = change;
      const items = update(id, { state: "ready", kind, title, error, place: kind ? placeOf(kind) : null });
      return state.open === null ? open({ items, open: null }, nextUp(items)) : { ...state, items };
    }
    case "place":
      return open({ ...state, items: update(change.id, { place: change.place, kind: change.kind, error: null }) }, change.id);
    case "open":
      return open(state, change.id);
    case "saved": {
      // A form can report the same save twice.
      if (state.items.find((item) => item.id === change.id)?.state === "saved") return state;
      const items = update(change.id, { state: "saved" });
      return open({ items, open: null }, nextUp(items));
    }
    case "remove": {
      const items = state.items.filter((item) => item.id !== change.id);
      return state.open === change.id ? open({ items, open: null }, nextUp(items)) : { ...state, items };
    }
  }
}

function FileSorter({ request }: { request: SorterRequest }) {
  const t = useT("files");
  const tImport = useT("bookingImport");
  const tDocuments = useT("documents");
  const close = useCloseFormDialog();
  const { tripId } = request;
  const [trip, setTrip] = useState<SorterTrip | "failed" | null>(null);
  const ids = useRef(1);
  const [{ items, open }, dispatch] = useReducer(reduce, null, (): State =>
    request.file && request.kind
      ? { open: 0, items: [{ id: 0, file: request.file, state: "ready", kind: request.kind, place: placeOf(request.kind), title: null, error: null, opened: true }] }
      : { open: null, items: [] },
  );
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    loadSorterTrip(tripId).then(setTrip, () => setTrip("failed"));
  }, [tripId]);

  async function add(picked: File[]) {
    const { ready, problem } = await readyFiles(picked);
    const room = MAX_FILES - items.length;
    setProblem(ready.length > room ? tImport("errors.tooMany", { count: MAX_FILES }) : problem ? tDocuments(`file.${problem}`) : null);
    const added = ready.slice(0, room).map((file): Item => ({ id: ids.current++, file, state: "sorting", kind: null, place: null, title: null, error: null, opened: false }));
    dispatch({ type: "add", items: added });
    for (const { id, file } of added) {
      const body = new FormData();
      body.set("file", file);
      const sorted = await sortFile(tripId, body).catch(() => null);
      dispatch({
        type: "sorted",
        id,
        kind: sorted?.status === "read" ? sorted.kind : null,
        title: sorted?.status === "read" ? sorted.title : null,
        error: sorted?.status === "error" ? sorted.error : null,
      });
    }
  }

  const allSaved = items.length > 0 && items.every((item) => item.state === "saved");
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {items.length > 0 ? (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-3">
          {items.map((item) => (
            <SorterItem key={item.id} tripId={tripId} trip={trip} item={item} open={open === item.id} dispatch={dispatch} />
          ))}
        </ul>
      ) : null}
      {trip === "failed" ? (
        <p role="alert" className="text-sm text-destructive">
          {t("loadFailed")}
        </p>
      ) : null}
      {items.length < MAX_FILES ? <FileDrop label={items.length > 0 ? tImport("moreFiles") : tImport("chooseFiles")} onFiles={(files) => void add(files)} /> : null}
      {problem ? (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      ) : null}
      {items.length === 0 ? <p className="text-xs text-pretty text-muted-foreground">{t("privacy")}</p> : null}
      {allSaved ? (
        <Button type="button" size="lg" onClick={() => close?.()}>
          {t("done")}
        </Button>
      ) : null}
    </div>
  );
}

function SorterItem({ tripId, trip, item, open, dispatch }: { tripId: string; trip: SorterTrip | "failed" | null; item: Item; open: boolean; dispatch: React.Dispatch<Change> }) {
  const t = useT("files");
  const tImport = useT("bookingImport");
  const tNav = useT("nav");
  const { id, file, state, kind, place } = item;
  const saved = useCallback(() => dispatch({ type: "saved", id }), [dispatch, id]);
  // A second look at the file can disagree with the first: then it moves within this dialog.
  const route = useMemo<FileRoute>(
    () => ({ leaves: false, targets: [{ id: tripId, send: (_, looksLike) => dispatch({ type: "place", id, kind: looksLike, place: placeOf(looksLike) }) }] }),
    [dispatch, id, tripId],
  );
  const look = place ? PLACES[place] : null;
  const Icon = look?.icon ?? FileText;
  const page =
    place === "booking"
      ? kind === "STAY"
        ? { href: `/trips/${tripId}/stays`, name: tNav("stays") }
        : { href: `/trips/${tripId}/schedule`, name: tNav("schedule") }
      : place === "insurance"
        ? { href: `/trips/${tripId}/insurance`, name: tNav("insurance") }
        : place === "expense"
          ? { href: `/trips/${tripId}/money`, name: tNav("money") }
          : place === "identity"
            ? { href: "/documents", name: tNav("documents") }
            : { href: `/trips/${tripId}/documents`, name: tNav("tripDocuments") };

  return (
    <li className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-2xl bg-surface p-3">
      <div className="flex items-center gap-3">
        <IconTile tone={look?.tone ?? "bg-muted text-muted-foreground"}>{state === "sorting" ? <LoaderCircle className="animate-spin" /> : <Icon />}</IconTile>
        <div className="grid min-w-0 flex-1 gap-0.5" aria-live="polite">
          <p className="truncate font-medium">{state === "sorting" ? <bdi>{file.name}</bdi> : kind ? t(`kinds.${kind}`) : <bdi>{file.name}</bdi>}</p>
          <p className="truncate text-sm text-muted-foreground">{state === "sorting" ? t("sorting") : kind ? <bdi>{file.name}</bdi> : null}</p>
        </div>
        {state === "saved" ? (
          <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary">
            <Check className="size-4" aria-hidden />
            {t("added")}
          </span>
        ) : (
          <Button type="button" variant="ghost" size="icon-sm" className="shrink-0" aria-label={tImport("removeFile", { name: file.name })} onClick={() => dispatch({ type: "remove", id })}>
            <X />
          </Button>
        )}
      </div>
      {state === "saved" ? (
        <Link href={page.href} onClick={closeSorter} className="w-fit text-sm font-medium text-primary hover:underline">
          {t("see", { page: page.name })}
        </Link>
      ) : null}
      {state === "ready" ? (
        <>
          {kind || place ? null : <p className="text-sm text-pretty text-muted-foreground">{item.error ?? t("unsure")}</p>}
          <Field label={t("goesTo")}>
            <Select value={place ?? ""} onChange={(event) => dispatch({ type: "place", id, kind, place: event.target.value as FilePlace })}>
              {place ? null : <option value="" disabled />}
              {FILE_PLACES.map((one) => (
                <option key={one} value={one}>
                  {t(`places.${one}`)}
                </option>
              ))}
            </Select>
          </Field>
          {place === "identity" || place === "document" ? <p className="-mt-1 text-xs text-pretty text-muted-foreground">{t(place === "identity" ? "identityNote" : "documentNote")}</p> : null}
          {place && !open ? (
            <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => dispatch({ type: "open", id })}>
              {t("open")}
            </Button>
          ) : null}
          {place && item.opened && trip !== "failed" ? (
            <div hidden={!open} className={cn(open && "border-t border-foreground/10 pt-3")}>
              {trip ? (
                <FileRouteContext.Provider value={route}>
                  <CloseFormDialogProvider close={saved}>
                    <PlaceForm key={place} tripId={tripId} trip={trip} item={item} place={place} />
                  </CloseFormDialogProvider>
                </FileRouteContext.Provider>
              ) : (
                <LoaderCircle className="mx-auto size-5 animate-spin text-muted-foreground" aria-hidden />
              )}
            </div>
          ) : null}
        </>
      ) : null}
    </li>
  );
}

/** The same form the place's own page has, filled in from the file. Saving it is what adds the file. */
function PlaceForm({ tripId, trip, item: { file, kind, title }, place }: { tripId: string; trip: SorterTrip; item: Item; place: FilePlace }) {
  const tMoney = useT("money");
  switch (place) {
    case "booking":
      return (
        <ImportFile
          file={file}
          tripId={tripId}
          currency={trip.currency}
          people={trip.members.map(({ id, name, imageKey }) => ({ id, label: <MemberTag userId={id} name={name} imageKey={imageKey} /> }))}
          destinations={trip.destinations}
          flightLookup={trip.flightLookup}
        />
      );
    case "insurance":
      return <PolicyForm tripId={tripId} members={trip.members} currency={trip.currency} defaults={{ userId: trip.userId, startDate: trip.start, endDate: trip.end }} file={file} />;
    case "expense":
      return (
        <ExpenseForm
          action={createExpense.bind(null, tripId, "ACTUAL")}
          members={trip.members.map((member) => ({ ...member, name: member.name.trim().split(/\s+/)[0] || member.name }))}
          payerId={trip.userId}
          currency={trip.currency}
          submitLabel={tMoney("add.submit")}
          scanReceipt={scanReceipt.bind(null, tripId)}
          canRead
          receiptFile={file}
        />
      );
    case "identity":
      return <PersonalDocumentForm file={file} />;
    case "document":
      return <DocumentForm tripId={tripId} currentUserId={trip.userId} members={trip.members} flights={trip.flights} canRead file={file} title={title} kind={kind} />;
  }
}
