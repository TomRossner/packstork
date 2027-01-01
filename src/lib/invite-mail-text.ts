/* What people typed, made fit for an email to someone else. No database here, so it is unit-tested (invite-mail-text.test.ts). */

const MAX_LENGTH = 80;

/** Mail apps turn these into links by themselves: "https://…", "www.…" and "name.com". */
const LINK = /:\/\/|www\.|[\p{L}\p{N}-]\.\p{L}{2,}/iu;

/**
 * A person's or trip's name for an invitation, on one line and not too long. Null when it's empty or holds a web
 * address, so nobody can have Packstork send a stranger their link.
 */
export function nameForMail(value: string | null | undefined) {
  const text = (value ?? "").replace(/[\s\p{C}]+/gu, " ").trim();
  if (!text || LINK.test(text)) return null;
  const letters = [...text];
  return letters.length > MAX_LENGTH ? `${letters.slice(0, MAX_LENGTH - 1).join("").trimEnd()}…` : text;
}
