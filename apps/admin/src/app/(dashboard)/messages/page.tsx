import * as db from "@nesturelabs/db/admin";
import { Badge, Card } from "@nesturelabs/ui";
import { deleteMessage } from "@/lib/actions";

export default async function MessagesPage() {
  const messages = await db.listContactSubmissions();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Contact messages</h1>
        <a href="/messages/export" className="text-sm text-muted hover:text-foreground">
          Export CSV
        </a>
      </div>
      <div className="flex flex-col gap-3">
        {messages.map((m) => (
          <Card key={m.id} className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 font-medium">
                <span>
                  {m.name} · <span className="text-muted">{m.email}</span>
                </span>
                {m.source === "chatbot" && <Badge className="border-[#E50914]/50 text-[#F5F5F5]">AI chat</Badge>}
              </div>
              <p className="mt-2 max-w-xl whitespace-pre-wrap text-sm text-muted">{m.message}</p>
              <div className="mt-2 text-xs text-muted">{m.createdAt.toLocaleString()}</div>
            </div>
            <div className="flex flex-none items-center gap-4">
              <a
                href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your enquiry")}`}
                className="text-sm text-muted hover:text-foreground"
              >
                Reply
              </a>
              <form action={deleteMessage.bind(null, m.id)}>
                <button type="submit" className="text-sm text-muted hover:text-red-400">
                  Delete
                </button>
              </form>
            </div>
          </Card>
        ))}
        {messages.length === 0 && <p className="text-sm text-muted">No messages yet.</p>}
      </div>
    </div>
  );
}
