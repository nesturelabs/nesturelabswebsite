import * as db from "@nesturelabs/db/admin";
import { auth } from "@/auth";
import { toCsv } from "@/lib/csv";

export async function GET() {
  if (!(await auth())?.user) return new Response("Unauthorized", { status: 401 });

  const messages = await db.listContactSubmissions();
  const csv = toCsv([
    ["Received", "Name", "Email", "Source", "Message", "Status", "Follow up", "Notes"],
    ...messages.map((m) => [m.createdAt.toISOString(), m.name, m.email, m.source, m.message, m.status, m.followUpOn ?? "", m.notes]),
  ]);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="nesturelabs-messages-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
