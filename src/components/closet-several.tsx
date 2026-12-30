"use client";

import { Camera, ImageOff, ListChecks, LoaderCircle, Minus, Pencil, Plus, Shirt, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { Notice } from "@/components/booking-import";
import { CheckBox } from "@/components/checkbox";
import { useSlotLabels } from "@/components/closet-item";
import { Field, Select } from "@/components/fields";
import { FormDialog, useCloseFormDialog } from "@/components/form-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/i18n/client";
import { addClosetItems, scanClosetGroup, type NewClosetItem } from "@/lib/actions/closet";
import { CLOSET_BASICS, type ClosetBasic } from "@/lib/closet-basics";
import { clothingKey, ITEMS_PER_SAVE } from "@/lib/closet-facts";
import { CLOTHING_SLOT_GROUPS, type ClothingSlot } from "@/lib/constants";
import { canvasFile, photoCanvas } from "@/lib/image-compress";
import { ClothingSlotIcon, slotColor } from "@/lib/tag-meta";
import { cn } from "@/lib/utils";

const accept = "image/jpeg,image/png,image/webp,image/gif";
const acceptedTypes = new Set(accept.split(","));
const MAX_PHOTOS = 5;

export type AddWay = "photo" | "basics";
/** What's in the closet already, to point out what may be there twice. */
export type OwnedItem = { name: string; slot: string };
type ToSave = { item: NewClosetItem; photo: File | null };

/** Saves in small groups, so their pictures fit in one request. Tells how many made it when one fails. */
async function saveAll(entries: ToSave[], failed: string): Promise<{ saved: number; error: string | null }> {
  for (let at = 0; at < entries.length; at += ITEMS_PER_SAVE) {
    const group = entries.slice(at, at + ITEMS_PER_SAVE);
    const formData = new FormData();
    formData.set("items", JSON.stringify(group.map((entry) => entry.item)));
    group.forEach((entry, index) => entry.photo && formData.set(`photo-${index}`, entry.photo));
    // No connection rejects instead of returning an error.
    const result = await addClosetItems(formData).catch(() => ({ error: failed }));
    if ("error" in result) return { saved: at, error: result.error };
  }
  return { saved: entries.length, error: null };
}

/** Adding many clothes at once: from photos of several, or by ticking common ones off a list. */
export function ClosetSeveral({
  way,
  onWayChange,
  photos,
  owned,
}: {
  /** The way that's open, or null when the dialog is closed. */
  way: AddWay | null;
  onWayChange: (way: AddWay | null) => void;
  /** Whether photos can be read here. */
  photos: boolean;
  owned: OwnedItem[];
}) {
  const t = useT("closet");
  return (
    <FormDialog
      wide
      open={way !== null}
      onOpenChange={(open) => {
        if (!open) onWayChange(null);
      }}
      title={t("several.title")}
      description={t("several.description")}
      icon={<Shirt />}
    >
      {photos ? (
        <Tabs value={way ?? "photo"} onValueChange={(next) => onWayChange(next as AddWay)} className="gap-5">
          <TabsList className="w-full">
            <TabsTrigger value="photo" className="min-w-0 px-2">
              <Camera className="max-[359px]:hidden" />
              {t("several.photoTab")}
            </TabsTrigger>
            <TabsTrigger value="basics" className="min-w-0 px-2">
              <ListChecks className="max-[359px]:hidden" />
              {t("several.basicsTab")}
            </TabsTrigger>
          </TabsList>
          {/* Both stay in place, so a look at the other one doesn't lose what's been chosen. */}
          <TabsContent value="photo" keepMounted>
            <FromPhotos owned={owned} />
          </TabsContent>
          <TabsContent value="basics" keepMounted>
            <Basics owned={owned} />
          </TabsContent>
        </Tabs>
      ) : (
        <Basics owned={owned} />
      )}
    </FormDialog>
  );
}

function ErrorNote({ children }: { children: React.ReactNode }) {
  return children ? (
    <p role="alert" className="animate-fade-in rounded-2xl bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
      {children}
    </p>
  ) : null;
}

/** The add button, always in reach below a long list. It goes last: it also covers the dialog's padding under it. */
function SaveBar({ count, pending, onSave }: { count: number; pending: boolean; onSave: () => void }) {
  const t = useT("closet");
  const tCommon = useT("common");
  return (
    <div className="sticky bottom-0 z-10 -mx-1 bg-popover px-1 pt-2 after:absolute after:inset-x-0 after:top-full after:h-[max(1.5rem,env(safe-area-inset-bottom))] after:bg-popover">
      <Button type="button" size="lg" className="w-full" disabled={pending || count === 0} onClick={onSave}>
        {pending ? <LoaderCircle className="animate-spin" /> : <Plus />}
        {pending ? tCommon("saving") : count > 0 ? t("several.add", { count }) : t("several.addNone")}
      </Button>
    </div>
  );
}

function Count({ name, value, onChange }: { name: string; value: number; onChange: (value: number) => void }) {
  const tUi = useT("ui");
  const button =
    "grid size-9 cursor-pointer place-items-center rounded-full text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default disabled:opacity-35";
  return (
    <span role="group" aria-label={name} className="flex shrink-0 items-center">
      <button type="button" className={button} disabled={value <= 1} aria-label={tUi("decrease")} onClick={() => onChange(value - 1)}>
        <Minus className="size-4" />
      </button>
      <span className="min-w-5 text-center text-sm font-medium tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className={button} disabled={value >= 99} aria-label={tUi("increase")} onClick={() => onChange(value + 1)}>
        <Plus className="size-4" />
      </button>
    </span>
  );
}

function Basics({ owned }: { owned: OwnedItem[] }) {
  const t = useT("closet");
  const close = useCloseFormDialog();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const have = new Set(owned.map(clothingKey));
  const nameOf = (id: string) => t.dynamic(`basics.${id}`, undefined, id);
  const chosen: ClosetBasic[] = CLOSET_BASICS.flatMap((group): ClosetBasic[] => group.items.filter((item) => counts[item.id]));

  function set(id: string, count: number) {
    setCounts((now) => ({ ...now, [id]: count }));
  }

  function save() {
    setError(null);
    startTransition(async () => {
      const result = await saveAll(
        chosen.map((basic) => ({
          photo: null,
          item: {
            name: nameOf(basic.id),
            description: null,
            slot: basic.slot,
            quantity: counts[basic.id],
            tempMin: basic.temps?.[0] ?? null,
            tempMax: basic.temps?.[1] ?? null,
            conditions: basic.conditions ?? [],
            activities: basic.activities ?? [],
            goreTex: false,
            driFit: false,
          },
        })),
        t("errors.saveSeveral"),
      );
      if (!result.error) return close?.();
      // The ones that were saved leave the list, so trying again can't add them twice.
      const saved = chosen.slice(0, result.saved).map((basic) => basic.id);
      setCounts((now) => Object.fromEntries(Object.entries(now).filter(([id]) => !saved.includes(id))));
      setError(result.error);
    });
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <p className="text-sm text-pretty text-muted-foreground">{t("several.basicsHint")}</p>
      {CLOSET_BASICS.map((group) => (
        <section key={group.group} className="grid gap-1.5">
          <h3 className="text-sm font-semibold">{t.dynamic(`basicGroups.${group.group}`)}</h3>
          <ul className="grid gap-x-3 gap-y-1.5 sm:grid-cols-2">
            {group.items.map((item) => {
              const name = nameOf(item.id);
              const count = counts[item.id] ?? 0;
              return (
                <li
                  key={item.id}
                  className={cn("flex min-h-12 items-center gap-1 rounded-xl pe-1.5 transition-colors", count ? "bg-primary/10" : "bg-muted/60")}
                >
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-2 ps-3">
                    <CheckBox checked={count > 0} disabled={pending} onChange={(event) => set(item.id, event.target.checked ? 1 : 0)} />
                    <span className="grid min-w-0">
                      <span className="text-sm font-medium [overflow-wrap:anywhere]">{name}</span>
                      {have.has(clothingKey({ name, slot: item.slot })) ? (
                        <span className="text-xs text-muted-foreground">{t("several.owned")}</span>
                      ) : null}
                    </span>
                  </label>
                  {count > 0 ? <Count name={name} value={count} onChange={(next) => set(item.id, next)} /> : null}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <ErrorNote>{error}</ErrorNote>
      <SaveBar count={chosen.length} pending={pending} onSave={save} />
    </div>
  );
}

type Found = { id: number; item: NewClosetItem; photo: File | null; src: string | null; chosen: boolean; twice: boolean };

function FromPhotos({ owned }: { owned: OwnedItem[] }) {
  const t = useT("closet");
  const close = useCloseFormDialog();
  const [files, setFiles] = useState<{ file: File; src: string }[]>([]);
  const [found, setFound] = useState<Found[] | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState({ at: 0, of: 0 });
  const [pending, startTransition] = useTransition();
  const urls = useRef<string[]>([]);
  // Set back on each mount, since React mounts twice in development.
  const gone = useRef(false);

  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      for (const url of urls.current) URL.revokeObjectURL(url);
    };
  }, []);

  function show(file: File) {
    const url = URL.createObjectURL(file);
    urls.current.push(url);
    return url;
  }

  function addFiles(picked: File[]) {
    const ready = picked.filter((file) => acceptedTypes.has(file.type));
    const all = [...files, ...ready.map((file) => ({ file, src: show(file) }))];
    setError(ready.length < picked.length ? t("image.badType") : all.length > MAX_PHOTOS ? t("errors.tooManyPhotos", { max: MAX_PHOTOS }) : null);
    setFiles(all.slice(0, MAX_PHOTOS));
  }

  function read() {
    setError(null);
    startTransition(async () => {
      const list: Found[] = [];
      const seen = new Set(owned.map(clothingKey));
      const problems: string[] = [];
      for (const [index, { file }] of files.entries()) {
        setProgress({ at: index + 1, of: files.length });
        let canvas: HTMLCanvasElement;
        const formData = new FormData();
        try {
          canvas = await photoCanvas(file, 2000);
          formData.set("file", await canvasFile(canvas, "clothes.jpg"));
        } catch {
          problems.push(t("errors.cantOpen"));
          continue;
        }
        const result = await scanClosetGroup(formData).catch(() => ({ error: t("errors.groupFailed") }));
        // Closed while reading: the remaining photos don't need to be read.
        if (gone.current) return;
        if ("error" in result) {
          problems.push(result.error);
          continue;
        }
        for (const { box, ...item } of result.items) {
          const photo = box ? await canvasFile(canvas, "item.jpg", box).catch(() => null) : null;
          const key = clothingKey(item);
          const twice = seen.has(key);
          seen.add(key);
          list.push({ id: list.length, item, photo, src: photo && show(photo), chosen: !twice, twice });
        }
      }
      const said = [...new Set(problems)].join(" ");
      if (list.length === 0) return setError(said);
      setNote(problems.length > 0 ? `${t("several.skipped", { count: problems.length })} ${said}` : null);
      setFound(list);
    });
  }

  function change(id: number, next: Partial<Found>) {
    setFound((now) => now && now.map((one) => (one.id === id ? { ...one, ...next } : one)));
  }

  function save(chosen: Found[]) {
    if (chosen.some((one) => !one.item.name.trim())) return setError(t("errors.name"));
    if (chosen.some(({ item }) => item.tempMin != null && item.tempMax != null && item.tempMax < item.tempMin)) return setError(t("errors.tempOrder"));
    setError(null);
    startTransition(async () => {
      const result = await saveAll(chosen, t("errors.saveSeveral"));
      if (!result.error) return close?.();
      const saved = new Set(chosen.slice(0, result.saved).map((one) => one.id));
      setFound((now) => now && now.filter((one) => !saved.has(one.id)));
      setError(result.error);
    });
  }

  if (found) {
    const chosen = found.filter((one) => one.chosen);
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
        <div className="grid gap-1">
          <p className="font-medium">{t("several.found", { count: found.length })}</p>
          <p className="text-sm text-pretty text-muted-foreground">{t("several.check")}</p>
          {note ? <Notice>{note}</Notice> : null}
        </div>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-2">
          {found.map((one) => (
            <FoundRow key={one.id} found={one} disabled={pending} onChange={(next) => change(one.id, next)} />
          ))}
        </ul>
        <ErrorNote>{error}</ErrorNote>
        <Button
          type="button"
          variant="ghost"
          disabled={pending}
          onClick={() => {
            setFound(null);
            setFiles([]);
            setError(null);
          }}
        >
          {t("several.otherPhotos")}
        </Button>
        <SaveBar count={chosen.length} pending={pending} onSave={() => save(chosen)} />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <p className="text-sm text-pretty text-muted-foreground">{t("several.photoHint")}</p>
      {files.length > 0 ? (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {files.map(({ file, src }) => (
            <li key={src} className="relative aspect-square overflow-hidden rounded-xl bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={file.name} className="size-full object-cover" />
              <Button
                type="button"
                variant="secondary"
                size="icon-xs"
                className="absolute end-1 top-1"
                disabled={pending}
                aria-label={t("several.removePhoto", { name: file.name })}
                onClick={() => setFiles(files.filter((other) => other.src !== src))}
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      {files.length < MAX_PHOTOS ? (
        <label
          className={cn(
            "flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-input p-3 transition-colors hover:bg-muted/50",
            "has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
            dragging && "border-primary bg-primary/5",
            pending && "pointer-events-none opacity-60",
          )}
          onDragOver={(event) => {
            event.preventDefault();
            event.dataTransfer.dropEffect = "copy";
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (!pending) addFiles([...event.dataTransfer.files]);
          }}
        >
          <input
            type="file"
            accept={accept}
            multiple
            disabled={pending}
            className="sr-only"
            onChange={(event) => {
              const picked = [...(event.currentTarget.files ?? [])];
              // Cleared, so the same photo can be chosen again after it was taken out.
              event.currentTarget.value = "";
              addFiles(picked);
            }}
          />
          <span className="grid size-11 shrink-0 place-items-center rounded-md bg-muted">
            <Camera className="size-5 text-muted-foreground" aria-hidden />
          </span>
          <span className="grid min-w-0 gap-0.5">
            <span className="text-sm font-medium text-primary">{files.length > 0 ? t("several.morePhotos") : t("several.choosePhotos")}</span>
            <span className="text-xs text-muted-foreground">{t("several.photoLimit", { max: MAX_PHOTOS })}</span>
          </span>
        </label>
      ) : null}
      <p className="text-xs text-pretty text-muted-foreground">{t("several.privacy")}</p>
      <ErrorNote>{error}</ErrorNote>
      <Button type="button" size="lg" disabled={pending || files.length === 0} onClick={read}>
        {pending ? <LoaderCircle className="animate-spin" /> : <Sparkles />}
        {pending ? (progress.of > 1 ? t("several.readingOf", progress) : t("image.reading")) : t("several.read")}
      </Button>
      {pending ? (
        <p role="status" className="text-center text-xs text-muted-foreground">
          {t("several.wait")}
        </p>
      ) : null}
    </div>
  );
}

function FoundRow({ found, disabled, onChange }: { found: Found; disabled: boolean; onChange: (next: Partial<Found>) => void }) {
  const t = useT("closet");
  const labels = useSlotLabels();
  const [editing, setEditing] = useState(false);
  const { item, src, chosen } = found;
  const edit = (next: Partial<NewClosetItem>) => onChange({ item: { ...item, ...next } });
  const temperature = (value: string) => (value.trim() && Number.isFinite(Number(value)) ? Math.max(-50, Math.min(50, Number(value))) : null);

  return (
    <li className={cn("grid grid-cols-[minmax(0,1fr)] gap-3 rounded-2xl p-2.5 transition-colors", chosen ? "bg-primary/10" : "bg-muted/60")}>
      <div className="flex items-center gap-2.5">
        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
          <CheckBox checked={chosen} disabled={disabled} onChange={(event) => onChange({ chosen: event.target.checked })} />
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="" className="size-14 shrink-0 rounded-xl bg-white object-contain" />
          ) : (
            <span className={cn("grid size-14 shrink-0 place-items-center rounded-xl", slotColor(item.slot))} aria-hidden>
              <ClothingSlotIcon slot={item.slot} className="size-6 opacity-80" />
            </span>
          )}
          <span className="grid min-w-0 gap-0.5">
            <span className="text-sm font-medium [overflow-wrap:anywhere]">
              <bdi>{item.name}</bdi>
            </span>
            <span className="text-xs text-muted-foreground">
              {labels.slot(item.slot)}
              {item.quantity > 1 ? ` × ${item.quantity}` : ""}
            </span>
          </span>
        </label>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled}
          aria-expanded={editing}
          aria-label={t("card.editTitle", { name: item.name })}
          onClick={() => setEditing(!editing)}
        >
          {editing ? <X /> : <Pencil />}
        </Button>
      </div>
      {found.twice ? <Notice>{t("several.twice")}</Notice> : null}
      {editing ? (
        <div className="grid grid-cols-2 gap-3 pb-1">
          <Field label={t("fields.name")} className="col-span-2">
            <Input value={item.name} maxLength={200} onChange={(event) => edit({ name: event.target.value })} />
          </Field>
          <Field label={t("fields.type")} className="col-span-2">
            <Select value={item.slot} onChange={(event) => edit({ slot: event.target.value as ClothingSlot })}>
              {CLOTHING_SLOT_GROUPS.map((group) => (
                <optgroup key={group.label} label={labels.group(group.label)}>
                  {group.slots.map((option) => (
                    <option key={option} value={option}>
                      {labels.slot(option)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </Select>
          </Field>
          <Field label={t("fields.coolest")}>
            <Input type="number" step={1} defaultValue={item.tempMin ?? ""} onChange={(event) => edit({ tempMin: temperature(event.target.value) })} />
          </Field>
          <Field label={t("fields.warmest")}>
            <Input type="number" step={1} defaultValue={item.tempMax ?? ""} onChange={(event) => edit({ tempMax: temperature(event.target.value) })} />
          </Field>
          <div className="col-span-2 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-medium">
              {t("fields.quantity")}
              <Count name={t("fields.quantity")} value={item.quantity} onChange={(quantity) => edit({ quantity })} />
            </span>
            {src ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange({ photo: null, src: null })}>
                <ImageOff />
                {t("several.dropPicture")}
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </li>
  );
}
