/**
 * Packstork used to be called Duffle, and its cookies started with "duffle-". The server still reads a value saved
 * under the old name, and the browser moves it to the new one on the next visit (src/components/cookie-rename.tsx).
 * The old cookies last a year, so all of this can go in 2028.
 */
const PREFIX = "packstork-";
const OLD_PREFIX = "duffle-";
const RENAMED = ["cookie-notice", "locale", "theme", "money-tab", "schedule-layout"];

const YEAR = 60 * 60 * 24 * 365;

/** A cookie's value, from its old name when the browser hasn't moved it yet. */
export function savedCookie(jar: { get(name: string): { value: string } | undefined }, name: string) {
  return (jar.get(name) ?? jar.get(name.replace(PREFIX, OLD_PREFIX)))?.value;
}

/** What to assign to document.cookie, one by one, to move the old cookies in it to their new names. */
export function cookieRenames(cookie: string) {
  const saved = new Map(
    cookie.split("; ").map((entry) => {
      const at = entry.indexOf("=");
      return [entry.slice(0, at), entry.slice(at + 1)] as const;
    }),
  );
  return RENAMED.flatMap((name) => {
    const value = saved.get(OLD_PREFIX + name);
    if (value === undefined) return [];
    const remove = `${OLD_PREFIX}${name}=; path=/; max-age=0; samesite=lax`;
    // A choice made since the rename wins.
    if (saved.has(PREFIX + name)) return [remove];
    return [`${PREFIX}${name}=${value}; path=/; max-age=${YEAR}; samesite=lax`, remove];
  });
}
