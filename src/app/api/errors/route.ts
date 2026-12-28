import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { recordError } from "@/lib/errors";
import { takeRateLimit } from "@/lib/rate-limit";
import { clientAddress } from "@/lib/request-address";

const BrowserError = z.object({
  message: z.string().max(2000),
  stack: z.string().max(8000).nullish(),
  digest: z.string().max(80).nullish(),
  path: z.string().max(500),
});

/** Counts an error from someone's browser. Open to signed-out visitors, so it's limited by address. */
export async function POST(request: NextRequest) {
  if (request.headers.get("sec-fetch-site") !== "same-origin") return new NextResponse(null, { status: 403 });
  if (!takeRateLimit(`browser-error:${await clientAddress()}`, 20, 60 * 60 * 1000).ok) return new NextResponse(null, { status: 429 });
  const parsed = BrowserError.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new NextResponse(null, { status: 400 });
  const { message, stack, digest, path } = parsed.data;
  await recordError("browser", message, { route: path, digest, stack });
  return new NextResponse(null, { status: 204 });
}
