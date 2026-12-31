"use client";

import { Users } from "lucide-react";
import { createContext, useContext } from "react";
import { CheckList, FieldGroup } from "@/components/fields";
import { MemberTag } from "@/components/member-tag";
import { useT } from "@/i18n/client";
import { isolateName } from "@/lib/bidi";
import { WHO_ASKED, WHO_FIELD } from "@/lib/who-goes";
import { cn } from "@/lib/utils";

type Person = { id: string; name: string; imageKey: string | null };

const TripPeople = createContext<Person[]>([]);

/** Everyone on the trip, for the forms and cards inside it that say who something is for. */
export function TripPeopleProvider({ people, children }: { people: Person[]; children: React.ReactNode }) {
  return <TripPeople.Provider value={people}>{children}</TripPeople.Provider>;
}

/**
 * Who a stay or plan is for: everyone ticked unless `who` names some. Not asked while there is only one
 * traveler, and then saving leaves it as it is.
 */
export function WhoField({ who = [], staying = false }: { who?: string[]; staying?: boolean }) {
  const t = useT("schedule");
  const people = useContext(TripPeople);
  if (people.length < 2) return null;
  return (
    <FieldGroup label={t(staying ? "who.staying" : "who.going")}>
      <input type="hidden" name={WHO_ASKED} value="1" />
      <CheckList
        name={WHO_FIELD}
        options={people.map((person) => ({ id: person.id, label: <MemberTag userId={person.id} name={person.name} imageKey={person.imageKey} /> }))}
        checkedIds={who.length > 0 ? who : undefined}
      />
    </FieldGroup>
  );
}

/** The names of who something is for, or null when it is for everyone. */
export function useWhoNames(who: string[]) {
  const t = useT("schedule");
  const people = useContext(TripPeople);
  if (who.length === 0) return null;
  const names = people.filter((person) => who.includes(person.id)).map((person) => isolateName(person.name));
  // Named for someone who has left since: still not a plan for everyone.
  return names.length > 0 ? new Intl.ListFormat(t.locale, { type: "conjunction" }).format(names) : t("who.left");
}

/** A line on a card saying who it is for. Nothing when it is for everyone. */
export function WhoLine({ who, staying = false, className }: { who: string[]; staying?: boolean; className?: string }) {
  const t = useT("schedule");
  const names = useWhoNames(who);
  if (!names) return null;
  return (
    <p className={cn("flex items-start gap-1.5 text-muted-foreground", className)}>
      <Users className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span className="min-w-0 [overflow-wrap:anywhere]">
        <span className="sr-only">{t(staying ? "who.staying" : "who.going")}: </span>
        {names}
      </span>
    </p>
  );
}
