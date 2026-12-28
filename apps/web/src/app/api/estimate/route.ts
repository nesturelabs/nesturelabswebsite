import { after, NextResponse } from "next/server";
import { z } from "zod";
import { submitContactMessage } from "@nesturelabs/db";
import { getSiteContent } from "@/lib/data";
import { estimateRange, estimatorReady, formatMoney } from "@/lib/estimate";
import { emailLead } from "@/lib/leadEmail";
import { clientIp, createRateLimiter, tooManyRequests } from "@/lib/rateLimit";
import { readJson } from "@/lib/readJson";

const schema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  notes: z.string().trim().max(2000).optional().default(""),
  choice: z.object({
    type: z.number().int().min(0).max(50),
    features: z.array(z.number().int().min(0).max(50)).max(50),
    timeline: z.number().int().min(0).max(20),
  }),
});

// Same budget as the contact form: one person asks for one quote.
const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60_000 });

export async function POST(req: Request) {
  const limit = limiter.check(clientIp(req.headers));
  if (!limit.ok) return tooManyRequests("You've sent several requests already. Please wait a few minutes.", limit.retryAfter);

  const parsed = schema.safeParse(await readJson(req, 32_768));
  if (!parsed.success) return NextResponse.json({ error: "Please add your name and a valid email address." }, { status: 400 });

  const { estimator } = await getSiteContent();
  // The range is worked out again here from Site Content: whatever the browser showed is not trusted.
  const range = estimatorReady(estimator) ? estimateRange(parsed.data.choice, estimator) : null;
  if (!range) return NextResponse.json({ error: "That option isn't available any more. Please refresh the page." }, { status: 400 });

  const { choice, name, email, notes } = parsed.data;
  const picked = [...new Set(choice.features)].map((i) => estimator.features[i]?.name).filter(Boolean);
  const message = [
    "Quote request from the cost estimator.",
    `Project: ${estimator.projectTypes[choice.type].name}`,
    `Features: ${picked.length ? picked.join(", ") : "none selected"}`,
    `Timeline: ${estimator.timelines[choice.timeline]?.name ?? "not chosen"}`,
    `Estimated range shown: ${formatMoney(range.min, estimator.currency)} – ${formatMoney(range.max, estimator.currency)}`,
    ...(notes ? ["", notes] : []),
  ].join("\n");

  try {
    await submitContactMessage({ name, email, message, source: "estimator" });
  } catch (err) {
    console.error("[estimate] could not save:", (err as Error).message);
    return NextResponse.json({ error: "Could not send your request right now." }, { status: 503 });
  }
  after(() => emailLead({ name, email, message, source: "estimator" }, { autoReply: true }));
  return NextResponse.json({ ok: true });
}
