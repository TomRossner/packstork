"use client";

import { useEffect, useRef, useState } from "react";
import { CheckBox } from "@/components/checkbox";
import { FieldGroup } from "@/components/fields";
import { useT } from "@/i18n/client";
import { isActivityKind, kindsOf, tagOfKind } from "@/lib/activity-tags";
import { ACTIVITY_TAGS } from "@/lib/constants";
import { ACTIVITY_COLORS, ActivityTagLabel } from "@/lib/tag-meta";
import { cn } from "@/lib/utils";

/**
 * The tags of an activity. Picking one with kinds, such as Sport, shows them right below, starting on the
 * general one. Sends both under "tags".
 */
export function ActivityTagPicker({ tags = [] }: { tags?: string[] }) {
  const t = useT("schedule");
  const [picked, setPicked] = useState(tags);
  const ref = useRef<HTMLDivElement>(null);

  // A form that stays open after saving is emptied with a reset, which state doesn't follow by itself.
  const start = useRef(tags);
  useEffect(() => {
    start.current = tags;
  });
  useEffect(() => {
    const form = ref.current?.closest("form");
    const reset = () => setPicked(start.current);
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, []);

  const without = (tag: string) => picked.filter((one) => tagOfKind(one) !== tag);
  return (
    <FieldGroup label={t("form.tags")}>
      <input type="hidden" name="editTags" value="on" />
      <div ref={ref} className="grid gap-3">
        <div className="flex flex-wrap gap-2">
          {ACTIVITY_TAGS.map((tag) => (
            <label
              key={tag}
              className={cn(
                "flex items-center gap-2 rounded-full py-1.5 ps-1.5 pe-3 text-sm transition-[box-shadow,transform] has-checked:ring-2 has-checked:ring-current/25 active:scale-[0.97]",
                ACTIVITY_COLORS[tag],
              )}
            >
              <CheckBox name="tags" value={tag} checked={picked.includes(tag)} onChange={(event) => setPicked(event.target.checked ? [...picked, tag] : without(tag))} />
              <ActivityTagLabel tag={tag} />
            </label>
          ))}
        </div>
        {ACTIVITY_TAGS.filter((tag) => picked.includes(tag) && kindsOf(tag).length > 0).map((tag) => {
          const chosen = picked.find((one) => isActivityKind(one) && tagOfKind(one) === tag) ?? tag;
          return (
            <fieldset key={tag} className="grid min-w-0 animate-fade-in gap-2 rounded-2xl bg-surface p-3">
              <legend className="float-start mb-2 text-sm leading-none font-medium text-foreground/85">{t(`form.tagKinds.${tag as "SPORT" | "EVENT" | "CITY" | "BEACH"}`)}</legend>
              <div className="clear-both flex flex-wrap gap-1.5">
                {[...kindsOf(tag), tag].map((kind) => (
                  <label
                    key={kind}
                    className={cn(
                      "flex cursor-pointer items-center rounded-full px-3 py-2 text-sm transition-[background-color,box-shadow,transform] select-none active:scale-[0.97] has-focus-visible:ring-3 has-focus-visible:ring-ring/50 sm:py-1.5",
                      kind === chosen ? cn(ACTIVITY_COLORS[tag], "ring-2 ring-current/35") : "bg-card ring-1 ring-foreground/10",
                    )}
                  >
                    <input
                      type="radio"
                      name={kind === tag ? undefined : "tags"}
                      value={kind}
                      checked={kind === chosen}
                      onChange={() => setPicked([...without(tag), tag, ...(kind === tag ? [] : [kind])])}
                      className="sr-only"
                    />
                    <ActivityTagLabel tag={kind} general={kind === tag} />
                  </label>
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>
    </FieldGroup>
  );
}
