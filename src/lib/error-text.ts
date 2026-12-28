/*
 * What an error record may keep. Error messages and addresses can carry emails, names, links and codes, so
 * they're cleaned before they're saved. Pure, so it can be tested (error-text.test.ts).
 */

const MAX_MESSAGE = 400;
const MAX_STACK = 2000;

/** Ids and codes: 16 or more letters, digits, "-" and "_" with a digit among them. */
const CODE = /(?=[\w-]*\d)[\w-]{16,}/g;

/** The page an address opens, without what identifies a trip, a person or a link: "/trips/[id]/packing". */
export function cleanRoute(address: string | null | undefined): string | null {
  if (!address) return null;
  let path = address.trim();
  try {
    path = new URL(path, "https://app.invalid").pathname;
  } catch {
    return null;
  }
  const parts = path.split("/").filter(Boolean).slice(0, 8);
  const clean = parts.map((part, index) => {
    // These links work for anyone who has them, so their code is never kept, whatever it looks like.
    if (["share", "vote", "invite", "join", "calendar"].includes(parts[index - 1])) return "[token]";
    if (/^[a-z][a-z-]{0,30}$/.test(part)) return part;
    return "[id]";
  });
  return `/${clean.join("/")}`;
}

function clean(text: string) {
  return text
    // A link keeps its site only: the rest can hold a search or a key.
    .replace(/(https?:\/\/)(?:[^\s/@"']*@)?([^\s/?#"'<>]+)[^\s"'<>)]*/g, "$1$2/…")
    .replace(/(postgres(?:ql)?:\/\/)\S+/g, "$1…")
    .replace(/[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+/g, "[email]")
    .replace(CODE, "[id]")
    // Long quoted text is often what someone typed.
    .replace(/"[^"\n]{40,}"/g, '"…"')
    .replace(/'[^'\n]{40,}'/g, "'…'");
}

export function errorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : typeof error === "string" ? error : "Unknown error";
  const lines = raw.split("\n").map((line) => line.trim()).filter(Boolean);
  // Prisma prints the whole call, with the values in it, before saying what went wrong on the last line.
  const text = /Invalid [`'].*invocation/.test(raw) ? (lines.at(-1) ?? "Database error") : lines.join(" ");
  return clean(text).slice(0, MAX_MESSAGE) || "Unknown error";
}

/** The first calls of a stack trace, without the message line, which errorMessage cleans. */
export function errorStack(stack: string | null | undefined): string | null {
  if (!stack) return null;
  const calls = stack.split("\n").map((line) => line.trim()).filter((line) => /^at |@.*:\d+/.test(line)).slice(0, 8);
  return calls.length > 0 ? calls.map((line) => line.replace(/\?[^\s:)]*/g, "")).join("\n").slice(0, MAX_STACK) : null;
}

/** The same error on the same page gives the same text, whatever numbers are in its message. */
export function errorIdentity(source: string, route: string | null, message: string) {
  return [source, route ?? "", message.replace(/\d+/g, "#")].join("|");
}
