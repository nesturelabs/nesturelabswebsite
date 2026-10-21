import { prisma } from "@nesturelabs/db";
import { Card } from "@nesturelabs/ui";
import { deleteMessage } from "@/lib/actions";

export default async function MessagesPage() {
  const messages = await prisma.contactSubmission.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Contact messages</h1>
      <div className="flex flex-col gap-3">
        {messages.map((m) => (
          <Card key={m.id} className="flex items-start justify-between gap-4">
            <div>
              <div className="font-medium">
                {m.name} · <span className="text-muted">{m.email}</span>
              </div>
              <p className="mt-2 max-w-xl text-sm text-muted">{m.message}</p>
              <div className="mt-2 text-xs text-muted">{m.createdAt.toLocaleString()}</div>
            </div>
            <form action={deleteMessage.bind(null, m.id)}>
              <button type="submit" className="text-sm text-muted hover:text-red-400">
                Delete
              </button>
            </form>
          </Card>
        ))}
        {messages.length === 0 && <p className="text-sm text-muted">No messages yet.</p>}
      </div>
    </div>
  );
}
