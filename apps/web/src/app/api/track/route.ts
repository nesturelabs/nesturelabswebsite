import { after } from "next/server";
import { recordPageView } from "@nesturelabs/db";
import { campaignTag, cleanPath, countryFrom, deviceFrom, isBot, referrerHost } from "@/lib/visits";
import { clientIp, createRateLimiter } from "@/lib/rateLimit";

const MAX_BODY = 2000;
// Far above what a person clicking around produces; a flood past it is dropped so it can't inflate the numbers.
const limiter = createRateLimiter({ limit: 120, windowMs: 60_000 });

/**
 * Receives the beacon VisitTracker sends on each page view. Always 204: the
 * beacon never reads the reply, and nothing here may ever surface to a visitor.
 * This is a public endpoint, so the body is untrusted — every field is
 * re-derived or validated, and only non-identifying values are kept.
 */
export async function POST(req: Request) {
  const done = new Response(null, { status: 204 });

  const userAgent = req.headers.get("user-agent");
  if (isBot(userAgent)) return done;
  if (!limiter.check(clientIp(req.headers)).ok) return done;

  const text = await req.text().catch(() => "");
  if (!text || text.length > MAX_BODY) return done;
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object") return done;
    body = parsed as Record<string, unknown>;
  } catch {
    return done;
  }

  const path = cleanPath(body.path);
  if (!path) return done;
  const isEntry = body.entry === true;
  const view = {
    path,
    referrerHost: isEntry ? referrerHost(body.referrer, req.headers.get("host")) : null,
    // Same rule as the referrer: a tag on an inner page view is not a landing.
    campaignTag: isEntry ? campaignTag(body.landing) : null,
    country: countryFrom(req.headers),
    device: deviceFrom(userAgent!),
    isEntry,
  };

  // After the reply: a slow or unreachable database shouldn't hold the request open.
  after(async () => {
    try {
      await recordPageView(view);
    } catch (err) {
      if (process.env.NODE_ENV !== "production") console.warn("[track] not recorded:", (err as Error).message);
    }
  });
  return done;
}
