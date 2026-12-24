import * as db from "@nesturelabs/db/admin";
import { auth } from "@/auth";
import { toCsv } from "@/lib/csv";

export async function GET() {
  if (!(await auth())?.user) return new Response("Unauthorized", { status: 401 });

  const subscribers = await db.listNewsletterSubscribers();
  const csv = toCsv([
    ["Email", "Signed up", "Source"],
    ...subscribers.map((s) => [s.email, s.createdAt.toISOString(), s.source]),
  ]);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="nesturelabs-newsletter-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
