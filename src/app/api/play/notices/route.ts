import { createRemoteJWKSet, jwtVerify } from "jose";
import { NextResponse, type NextRequest } from "next/server";
import { reportError } from "@/lib/errors";
import { noticeToken } from "@/lib/play-billing";
import { refreshPurchase } from "@/lib/play-purchases";
import { playSettings } from "@/lib/play-store";

export const dynamic = "force-dynamic";

const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

/** Whether Google's Pub/Sub sent this, as the service account set for it. Without the settings, nothing gets in. */
async function fromGoogle(request: NextRequest) {
  const audience = process.env.PLAY_NOTICES_AUDIENCE?.trim();
  const email = process.env.PLAY_NOTICES_EMAIL?.trim();
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!audience || !email || !token) return false;
  try {
    const { payload } = await jwtVerify(token, googleKeys, { audience, issuer: ["https://accounts.google.com", "accounts.google.com"], algorithms: ["RS256"] });
    return payload.email === email && payload.email_verified === true;
  } catch {
    return false;
  }
}

/**
 * News from Google Play about a subscription: renewed, canceled, refunded and so on. The message only says which
 * purchase to look up again, so an old or repeated one does no harm.
 */
export async function POST(request: NextRequest) {
  const play = playSettings();
  if (!play || !(await fromGoogle(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { message?: { data?: unknown } } | null;
  const data = body?.message?.data;
  const token = typeof data === "string" ? noticeToken(data, play.packageName) : null;
  if (!token) return new NextResponse(null, { status: 204 });
  try {
    await refreshPurchase(token);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    reportError("play", error, "Could not handle a message from Google Play");
    // Pub/Sub sends it again later.
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
