import { NextResponse } from "next/server";
import { z } from "zod";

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
    const { prisma } = await import("@nesturelabs/db");
    await prisma.contactSubmission.create({ data: parsed.data });
  } catch (err) {
    console.error("[contact] could not persist submission:", (err as Error).message);
  }

  return NextResponse.json({ ok: true });
}
