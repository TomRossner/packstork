import { isLocale } from "@/i18n/config";
import { getLocale, translatorFor } from "@/i18n/server";
import { formatDateRange } from "@/lib/dates";
import { nameForMail } from "@/lib/invite-mail-text";
import { appOrigin, deliverAuthMail } from "@/lib/mail";
import { takeRateLimit } from "@/lib/rate-limit";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Invitation emails in a day. They share the mail provider's daily limit with sign-up and password reset emails. */
const DAILY = { perInviter: 20, perAddress: 3, everyone: 60 };

function withinLimits(inviterId: string, to: string) {
  return (
    takeRateLimit(`invite-mail:from:${inviterId}`, DAILY.perInviter, DAY_MS).ok &&
    takeRateLimit(`invite-mail:to:${to}`, DAILY.perAddress, DAY_MS).ok &&
    takeRateLimit("invite-mail", DAILY.everyone, DAY_MS).ok
  );
}

/**
 * Emails someone their personal invitation link, in their account's language, or else the inviter's. Returns an
 * error when it didn't go out; the link itself still works.
 */
export async function sendInviteMail({
  to,
  token,
  inviter,
  trip,
  savedLocale,
}: {
  to: string;
  token: string;
  inviter: { id: string; name?: string | null };
  trip: { name: string; startDate: Date; endDate: Date };
  savedLocale?: string | null;
}) {
  if (!withinLimits(inviter.id, to)) return { error: "limit" } as const;
  const locale = isLocale(savedLocale) ? savedLocale : await getLocale();
  const t = translatorFor(locale, "mail");
  const name = nameForMail(inviter.name) ?? t("invite.someone");
  const tripName = nameForMail(trip.name);
  const subject = tripName ? t("invite.subject", { name, trip: tripName }) : t("invite.subjectPlain", { name });
  return deliverAuthMail({
    to,
    locale,
    subject,
    heading: subject,
    paragraphs: [t("invite.body", { dates: formatDateRange(trip.startDate, trip.endDate, locale) })],
    action: { label: t("invite.action"), url: `${appOrigin()}/invite/${token}` },
    note: t("invite.note", { email: to }),
  });
}
