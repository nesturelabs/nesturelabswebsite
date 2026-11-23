import { NextResponse } from "next/server";
import { z } from "zod";
import { submitContactMessage } from "@nesturelabs/db";

const schema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  message: z.string().min(1).max(4000),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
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

  return NextResponse.json({ ok: true });
}
