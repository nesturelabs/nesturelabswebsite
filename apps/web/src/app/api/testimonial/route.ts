import { NextResponse } from "next/server";
import { z } from "zod";
import { submitTestimonial } from "@nesturelabs/db";
import { clientIp, createRateLimiter, tooManyRequests } from "@/lib/rateLimit";
import { readJson } from "@/lib/readJson";

// Same limits as the database function enforces, so the visitor gets a clear message instead of a failure.
const schema = z.object({
  token: z.string().min(20).max(200),
  quote: z.string().trim().min(10).max(1000),
  clientName: z.string().trim().min(1).max(120),
  role: z.string().trim().max(120),
  company: z.string().trim().max(120),
  rating: z.coerce.number().int().min(1).max(5),
});

// Each invite works once; this only slows down guessing at links.
const limiter = createRateLimiter({ limit: 10, windowMs: 10 * 60_000 });

export async function POST(req: Request) {
  const limit = limiter.check(clientIp(req.headers));
  if (!limit.ok) return tooManyRequests("Too many attempts. Please try again in a few minutes.", limit.retryAfter);

  const parsed = schema.safeParse(await readJson(req, 32_768));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please fill in your name and a testimonial of at least 10 characters." }, { status: 400 });
  }
  const { token, ...testimonial } = parsed.data;
  try {
    const saved = await submitTestimonial(token, testimonial);
    if (!saved) return NextResponse.json({ error: "This link has expired or was already used." }, { status: 410 });
  } catch (err) {
    console.error("[testimonial] could not save:", (err as Error).message);
    return NextResponse.json({ error: "We couldn't save that right now. Please try again later." }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
