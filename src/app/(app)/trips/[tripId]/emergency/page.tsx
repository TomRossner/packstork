import Link from "next/link";
import { HeartPulse, Landmark, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { AllergiesDialog, EmbassyDialog } from "@/components/emergency-dialogs";
import { CopyButton } from "@/components/copy-button";
import { CountryFlag } from "@/components/country-flag";
import { MemberTag } from "@/components/member-tag";
import { PageHeader } from "@/components/page-header";
import { getT } from "@/i18n/server";
import { telHref, type EmergencyLine } from "@/lib/emergency";
import { canManageGuest } from "@/lib/guests";
import { googleMapsPlaceUrl } from "@/lib/place-links";
import { placesConfigured } from "@/lib/places";
import { requireTrip } from "@/lib/trip-access";
import { tripEmergency } from "@/lib/trip-emergency";
import { cn } from "@/lib/utils";
import { navTitle } from "@/lib/page-title";

export const generateMetadata = () => navTitle("emergency");

const cardClass = "grid gap-4 rounded-3xl bg-card p-4 shadow-soft ring-1 ring-foreground/[0.05] sm:p-5";
const linkClass = "font-medium text-primary underline-offset-4 hover:underline";

function CallButton({ phone, label }: { phone: string; label: string }) {
  return (
    <a
      href={telHref(phone)}
      aria-label={label}
      className="tone-red inline-flex min-h-11 w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-85"
    >
      <Phone className="size-4 shrink-0 text-[var(--tone-icon)]" aria-hidden />
      <span dir="ltr" className="tabular-nums">{phone}</span>
    </a>
  );
}

export default async function EmergencyPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const { trip, user, membership } = await requireTrip(tripId);
  const [t, tNav] = await Promise.all([getT("emergency"), getT("nav")]);
  const { countries, policies, travelers } = await tripEmergency(trip, t.locale);
  const viewer = { id: user.id, admin: membership.role === "ADMIN" };
  const list = new Intl.ListFormat(t.locale, { type: "conjunction" });
  const canSearch = placesConfigured();
  const serviceNames = (line: EmergencyLine) =>
    line.services === "all" ? t("numbers.all") : line.services.map((service) => t(`numbers.${service}`)).join(" · ");
  const own = travelers.find((traveler) => traveler.id === user.id);
  // The viewer first, then those with something to know.
  const people = [...travelers].sort(
    (a, b) => Number(b.id === user.id) - Number(a.id === user.id) || Number(Boolean(b.allergies)) - Number(Boolean(a.allergies)),
  );

  return (
    <div className="grid gap-6">
      <PageHeader as="h2" title={t("title")} description={t("intro")} />

      <div className="grid gap-4">
        {countries.length === 0 ? <p className={cn(cardClass, "text-sm text-muted-foreground")}>{t("numbers.noCountries")}</p> : null}
        {countries.map((country) => (
          <section key={country.code} className={cardClass}>
            <h3 className="flex items-center gap-2 font-heading text-lg font-semibold">
              <CountryFlag code={country.code} />
              {country.name}
            </h3>
            {country.lines.length > 0 ? (
              <ul className="grid gap-2 sm:grid-cols-3">
                {country.lines.map((line) => (
                  <li key={line.number} className={line.services === "all" ? "sm:col-span-3" : undefined}>
                    <a
                      href={telHref(line.number)}
                      aria-label={t("numbers.call", { number: line.number, service: serviceNames(line) })}
                      className="tone-red flex h-full items-center gap-3 rounded-2xl px-4 py-3 transition-opacity hover:opacity-85"
                    >
                      <Phone className="size-5 shrink-0 text-[var(--tone-icon)]" aria-hidden />
                      <span className="grid min-w-0">
                        <span dir="ltr" className={cn("w-fit font-heading font-semibold tabular-nums", line.services === "all" ? "text-3xl" : "text-xl")}>
                          {line.number}
                        </span>
                        <span className="text-sm">{serviceNames(line)}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">{t("numbers.missing")}</p>
            )}
            {country.embassies.length > 0 ? (
              <ul className="grid gap-2">
                {country.embassies.map((embassy) => {
                  const map = embassy.contact?.address ? googleMapsPlaceUrl({ name: embassy.contact.name, address: embassy.contact.address }) : null;
                  return (
                    <li key={embassy.forCountry} data-found={`embassy-${country.code}-${embassy.forCountry}`} className="grid gap-2 rounded-2xl bg-surface p-3 sm:p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <Landmark className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                          <div className="grid min-w-0 gap-0.5">
                            <p className="font-medium">{t("embassy.title", { country: embassy.forName })}</p>
                            <p className="text-sm text-muted-foreground">{t("embassy.for", { names: list.format(embassy.travelers) })}</p>
                          </div>
                        </div>
                        <EmbassyDialog
                          tripId={tripId}
                          country={{ code: country.code, name: country.name }}
                          forCountry={{ code: embassy.forCountry, name: embassy.forName }}
                          contact={embassy.contact}
                          canSearch={canSearch}
                        />
                      </div>
                      {embassy.contact ? (
                        <div className="grid gap-2 sm:ps-6.5">
                          <p className="text-sm font-medium break-words"><bdi>{embassy.contact.name}</bdi></p>
                          {embassy.contact.address ? (
                            <p className="flex items-start gap-1.5 text-sm">
                              <MapPin className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                              {map ? (
                                <a href={map} target="_blank" rel="noopener noreferrer" title={t("embassy.map")} className={cn(linkClass, "break-words")}>
                                  <bdi>{embassy.contact.address}</bdi>
                                </a>
                              ) : null}
                            </p>
                          ) : null}
                          {embassy.contact.phone ? (
                            <CallButton
                              phone={embassy.contact.phone}
                              label={t("numbers.call", { number: embassy.contact.phone, service: embassy.contact.name })}
                            />
                          ) : null}
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </section>
        ))}
        {countries.length > 0 ? <p className="text-xs text-muted-foreground">{t("numbers.hint")}</p> : null}
        {countries.length > 0 && own && !own.hasPassport ? (
          <p className="text-sm text-muted-foreground">
            {t("embassy.noPassport")}{" "}
            <Link href="/profile#passports" className={linkClass}>
              {t("embassy.setPassport")}
            </Link>
          </p>
        ) : null}
      </div>

      <section className={cardClass}>
        <h3 className="flex items-center gap-2 font-heading text-lg font-semibold">
          <ShieldCheck className="size-5 text-muted-foreground" aria-hidden />
          {tNav("insurance")}
        </h3>
        {policies.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t("insurance.none")}{" "}
            <Link href={`/trips/${tripId}/insurance`} className={linkClass}>
              {t("insurance.addPolicy")}
            </Link>
          </p>
        ) : (
          <ul className="grid gap-2">
            {policies.map((policy) => (
              <li key={policy.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-3 sm:p-4">
                <div className="grid min-w-0 gap-1">
                  <p className="font-medium break-words"><bdi>{policy.provider}</bdi></p>
                  <MemberTag userId={policy.user.id} name={policy.user.name} imageKey={policy.user.imageKey} className="text-sm" />
                  {policy.policyNumber ? (
                    <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
                      {t("insurance.number")}
                      <span dir="ltr" className="font-mono font-medium tracking-wider text-foreground">{policy.policyNumber}</span>
                      <CopyButton value={policy.policyNumber} />
                    </p>
                  ) : null}
                </div>
                {policy.hotline ? (
                  <CallButton phone={policy.hotline} label={t("numbers.call", { number: policy.hotline, service: policy.provider })} />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {t("insurance.noHotline")}{" "}
                    <Link href={`/trips/${tripId}/insurance`} className={linkClass}>
                      {t("insurance.addHotline")}
                    </Link>
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={cardClass}>
        <div className="grid gap-0.5">
          <h3 className="flex items-center gap-2 font-heading text-lg font-semibold">
            <HeartPulse className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            {t("allergies.title")}
          </h3>
          <p className="text-sm text-muted-foreground">{t("allergies.hint")}</p>
        </div>
        <ul className="grid gap-2">
          {people.map((person) => {
            const mine = person.id === user.id;
            const canEdit = mine || canManageGuest(viewer, person);
            return (
              <li key={person.id} className="flex items-start justify-between gap-3 rounded-2xl bg-surface p-3 sm:p-4">
                <div className="grid min-w-0 gap-1">
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                    <Avatar name={person.name} userId={person.id} imageKey={person.imageKey} />
                    <bdi>{mine ? t("you") : person.name}</bdi>
                  </span>
                  <p className={cn("text-sm break-words whitespace-pre-wrap", !person.allergies && "text-muted-foreground")}>
                    {person.allergies ? <bdi>{person.allergies}</bdi> : t("allergies.empty")}
                  </p>
                </div>
                {canEdit ? (
                  <AllergiesDialog
                    name={person.name}
                    value={person.allergies}
                    guest={person.guestTripId ? { tripId, id: person.id } : undefined}
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
