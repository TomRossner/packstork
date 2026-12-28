import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";

/** Remembers a guest's browser, so they can change their vote later. Set only when they vote. */
const COOKIE = "packstork-voter";
const DAY = 60 * 60 * 24;

const keyFor = (code: string, planId: string) => createHash("sha256").update(`${planId}:${code}`).digest("hex");

/** This browser's key on a plan's votes, or null when it hasn't voted on anything. */
export async function voterKey(planId: string) {
  const code = (await cookies()).get(COOKIE)?.value;
  return code ? keyFor(code, planId) : null;
}

/** The same, giving the browser its code first when it has none. Only in a server action. */
export async function ensureVoterKey(planId: string) {
  const jar = await cookies();
  const code = jar.get(COOKIE)?.value ?? randomBytes(24).toString("base64url");
  jar.set(COOKIE, code, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && !process.env.AUTH_URL?.startsWith("http://"), path: "/vote", maxAge: 180 * DAY });
  return keyFor(code, planId);
}
