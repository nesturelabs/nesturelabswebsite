import { after, NextResponse } from "next/server";
import { z } from "zod";
import { submitContactMessage } from "@nesturelabs/db";
import { emailLead } from "@/lib/leadEmail";
import { clientIp, createRateLimiter, tooManyRequests } from "@/lib/rateLimit";
import { readJson } from "@/lib/readJson";

const schema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  message: z.string().min(1).max(4000),
});

// A real person sends one message; this only stops floods filling the inbox.
const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60_000 });

export async function POST(req: Request) {
  const limit = limiter.check(clientIp(req.headers));
  if (!limit.ok) return tooManyRequests("You've sent several messages already. Please wait a few minutes before sending another.", limit.retryAfter);

  const body = await readJson(req, 32_768);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid submission" }, { status: 400 });
  }

  try {
    await submitContactMessage(parsed.data);
  } catch (err) {
    // Surface the failure so the form shows its error state, rather than
    // telling the visitor it was sent when the lead was actually lost.
    console.error("[contact] could not save submission:", (err as Error).message);
    return NextResponse.json({ error: "Could not send your message right now" }, { status: 503 });
  }

  // After the response, so a slow or failing mail provider never delays or fails the form.
  after(() => emailLead(parsed.data, { autoReply: true }));
  return NextResponse.json({ ok: true });
}
