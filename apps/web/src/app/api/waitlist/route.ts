import { NextResponse } from "next/server";
import { z } from "zod";
import { joinAppWaitlist } from "@nesturelabs/db";
import { isAppSlug } from "@nesturelabs/content";
import { getApps } from "@/lib/apps";
import { clientIp, createRateLimiter, tooManyRequests } from "@/lib/rateLimit";
import { readJson } from "@/lib/readJson";

const schema = z.object({
  email: z.string().trim().email().max(254),
  app: z.string().refine(isAppSlug),
});

// One person signs up for a handful of apps at most; this only stops a script filling the lists.
const limiter = createRateLimiter({ limit: 10, windowMs: 10 * 60_000 });

export async function POST(req: Request) {
  const limit = limiter.check(clientIp(req.headers));
  if (!limit.ok) return tooManyRequests("Too many signups from here. Please try again in a few minutes.", limit.retryAfter);

  const parsed = schema.safeParse(await readJson(req, 32_768));
  if (!parsed.success) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });

  // Only an app that is listed and not out yet takes signups.
  const app = (await getApps()).find((a) => a.slug === parsed.data.app && !a.released);
  if (!app) return NextResponse.json({ error: "That app isn't taking signups." }, { status: 400 });

  try {
    await joinAppWaitlist(app.slug, parsed.data.email);
  } catch (err) {
    console.error("[waitlist] could not save:", (err as Error).message);
    return NextResponse.json({ error: "Signups aren't working right now. Please try again later." }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
