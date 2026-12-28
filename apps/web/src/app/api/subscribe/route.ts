import { NextResponse } from "next/server";
import { z } from "zod";
import { subscribeToNewsletter } from "@nesturelabs/db";
import { clientIp, createRateLimiter, tooManyRequests } from "@/lib/rateLimit";
import { readJson } from "@/lib/readJson";

const schema = z.object({
  email: z.string().trim().email().max(254),
  // Where the form sat; anything unexpected is stored as plain "website".
  source: z.enum(["footer", "blog"]).catch("footer"),
});

// One person signs up once; this only stops a script filling the list.
const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60_000 });

export async function POST(req: Request) {
  const limit = limiter.check(clientIp(req.headers));
  if (!limit.ok) return tooManyRequests("Too many signups from here. Please try again in a few minutes.", limit.retryAfter);

  const parsed = schema.safeParse(await readJson(req, 32_768));
  if (!parsed.success) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });

  try {
    await subscribeToNewsletter(parsed.data.email, parsed.data.source);
  } catch (err) {
    console.error("[subscribe] could not save:", (err as Error).message);
    return NextResponse.json({ error: "Signups aren't working right now. Please try again later." }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
