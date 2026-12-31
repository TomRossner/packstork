import Link from "next/link";
import { AlertTriangle, ChevronDown, ExternalLink, Stamp } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { CountryFlag } from "@/components/country-flag";
import { getT } from "@/i18n/server";
import { countryName } from "@/lib/account-details";
import { formatDateText } from "@/lib/dates";
import { passportProblem } from "@/lib/passport-expiry";
import { prisma } from "@/lib/prisma";
import { bestEntry, type EntryRequirement } from "@/lib/visa";
import { cn } from "@/lib/utils";

const TONE: Record<EntryRequirement["kind"], string> = {
  home: "bg-card ring-1 ring-foreground/10",
  free: "tone-green",
  eta: "tone-sky",
  arrival: "tone-sky",
  evisa: "tone-amber",
  visa: "tone-rose",
  refused: "tone-rose",
};

/** What has to be sorted out before leaving, so it shows while the section is closed. */
const CHECK_FIRST: EntryRequirement["kind"][] = ["eta", "evisa", "visa", "refused"];

/** IATA's Travel Centre: the entry rules airlines check passengers against. */
const OFFICIAL_SOURCE = "https://www.iatatravelcentre.com/";

/**
 * What each country on the trip asks of each traveler's passport, from the bundled Passport Index data, with a
 * link to check the official rules and a warning when the viewer's own passport runs out too soon. Starts closed,
 * with that warning and the countries that need something beforehand still in view.
 */
export async function EntryRequirements({
  tripId,
  trip,
  viewerId,
}: {
  tripId: string;
  trip: { countries: string[]; endDate: Date };
  viewerId: string;
}) {
  if (trip.countries.length === 0) return null;
  const t = await getT("entry");
  const [members, passports] = await Promise.all([
    prisma.tripMember.findMany({
      // Nobody can give a passport for a traveler without an account.
      where: { tripId, status: "ACCEPTED", user: { guestTripId: null } },
      select: { user: { select: { id: true, name: true, imageKey: true, country: true, passportCountries: true } } },
    }),
    prisma.personalDocument.findMany({
      where: { userId: viewerId, kind: "PASSPORT", expiresOn: { not: null } },
      select: { title: true, expiresOn: true },
      orderBy: { expiresOn: "desc" },
    }),
  ]);
  const travelers = members
    .map(({ user }) => ({
      ...user,
      firstName: user.name.trim().split(/\s+/)[0] || user.name,
      // Without a passport on the profile, the home country is the best guess.
      passports: user.passportCountries.length > 0 ? user.passportCountries : user.country ? [user.country] : [],
      guessed: user.passportCountries.length === 0 && Boolean(user.country),
    }))
    .sort((a, b) => (a.id === viewerId ? -1 : b.id === viewerId ? 1 : a.name.localeCompare(b.name)));
  const viewer = travelers.find((traveler) => traveler.id === viewerId);

  // The passport the viewer will most likely travel on: the one that lasts longest.
  const latest = passports[0]?.expiresOn ?? null;
  const expiry = latest && passportProblem(latest, trip.endDate);

  const describe = (requirement: EntryRequirement) =>
    requirement.kind === "free" && requirement.days
      ? t("kinds.freeDays", { count: requirement.days })
      : t(`kinds.${requirement.kind}`);

  const toCheck = trip.countries.filter((country) =>
    travelers.some(({ passports }) => {
      const kind = passports.length > 0 ? bestEntry(passports, country)?.requirement?.kind : undefined;
      return kind !== undefined && CHECK_FIRST.includes(kind);
    }),
  );
  const names = new Intl.ListFormat(t.locale, { type: "conjunction" });

  return (
    <details className="group/entry rounded-3xl bg-card shadow-soft ring-1 ring-foreground/[0.05]">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 rounded-3xl p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-5 [&::-webkit-details-marker]:hidden">
        <span className="tone-violet grid size-10 shrink-0 place-items-center rounded-2xl">
          <Stamp className="size-5 text-[var(--tone-icon)]" aria-hidden />
        </span>
        <span className="grid min-w-0 flex-1 gap-0.5">
          <h3 className="font-heading font-semibold">{t("title")}</h3>
          <span className="text-sm text-muted-foreground">
            {toCheck.length > 0 ? (
              <span className="font-medium text-foreground group-open/entry:hidden">
                <AlertTriangle className="me-1.5 inline size-3.5 align-[-0.125em] text-warning" aria-hidden />
                {t("toCheck", { countries: names.format(toCheck.map((country) => countryName(country, t.locale))) })}
              </span>
            ) : null}
            <span className={cn(toCheck.length > 0 && "hidden group-open/entry:inline")}>{t("hint")}</span>
          </span>
        </span>
        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open/entry:rotate-180" aria-hidden />
        {expiry && latest ? (
          <span className="tone-rose flex w-full items-start gap-2 rounded-2xl px-3.5 py-2.5 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[var(--tone-icon)]" aria-hidden />
            {t(expiry === "expired" ? "expiry.expired" : "expiry.soon", { date: formatDateText(latest, t.locale) })}
          </span>
        ) : null}
      </summary>

      <div className="grid gap-4 px-4 pb-4 sm:px-5 sm:pb-5">
        <ul className="grid gap-2">
          {trip.countries.map((country) => (
            <li key={country} className="grid gap-2 rounded-2xl bg-surface p-3">
              <span className="flex items-center gap-2 font-medium">
                <CountryFlag code={country} />
                {countryName(country, t.locale)}
              </span>
              <ul className="flex flex-wrap gap-1.5">
                {travelers.map((traveler) => {
                  const best = traveler.passports.length > 0 ? bestEntry(traveler.passports, country) : null;
                  const requirement = best?.requirement ?? null;
                  return (
                    <li
                      key={traveler.id}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full py-0.5 ps-0.5 pe-2.5 text-sm",
                        requirement ? TONE[requirement.kind] : "bg-card ring-1 ring-foreground/10",
                      )}
                    >
                      <Avatar name={traveler.name} userId={traveler.id} imageKey={traveler.imageKey} />
                      <bdi className="font-medium">{traveler.id === viewerId ? t("you") : traveler.firstName}</bdi>
                      <span>
                        {requirement
                          ? describe(requirement)
                          : traveler.passports.length === 0
                            ? t("noPassport")
                            : t("unknown")}
                      </span>
                      {best && traveler.passports.length > 1 && requirement?.kind !== "home" ? (
                        <span className="text-xs opacity-70">{t("withPassport", { country: countryName(best.passport, t.locale) })}</span>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <a
            href={OFFICIAL_SOURCE}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
          >
            <ExternalLink className="size-3.5" aria-hidden />
            {t("official")}
          </a>
          {viewer && (viewer.passports.length === 0 || viewer.guessed) ? (
            <Link href="/profile#passports" className="font-medium text-primary underline-offset-4 hover:underline">
              {viewer.passports.length === 0 ? t("addPassport") : t("confirmPassport")}
            </Link>
          ) : null}
          <span>{t("disclaimer")}</span>
        </div>
      </div>
    </details>
  );
}
