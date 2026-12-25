import { BASE_PATH } from "@/lib/basePath";
import Link from "next/link";
import * as db from "@nesturelabs/db/admin";
import { Badge, Card, Input } from "@nesturelabs/ui";
import type { ContactSubmission } from "@nesturelabs/db";
import { archiveMessage, deleteMessage, markMessageRead } from "@/lib/actions";
import { LeadPipelineForm } from "@/components/LeadPipelineForm";
import { isFollowUpDue, LEAD_STATUSES } from "@/lib/pipeline";

// shortcut: one business time zone (Sri Lanka) decides what "due today" means; make it a setting if admins work elsewhere.
const todayInColombo = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
const formatDay = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const title = (s: string) => s[0].toUpperCase() + s.slice(1);

const action = "text-sm text-muted hover:text-foreground";

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ view?: string; q?: string; status?: string }> }) {
  const { view, q = "", status: statusParam = "" } = await searchParams;
  const archived = view === "archived";
  const today = todayInColombo();

  // Before the pipeline migration runs there's no status/notes/follow-up: hide those controls and say why.
  let pipeline = true;
  let dueCount = 0;
  try {
    dueCount = await db.countDueFollowUps(today);
  } catch (err) {
    if (!/schema cache|does not exist/i.test((err as Error).message)) throw err;
    pipeline = false;
  }
  const due = pipeline && view === "due";
  const status = pipeline && !archived && !due && (LEAD_STATUSES as readonly string[]).includes(statusParam) ? statusParam : undefined;

  // Before the inbox migration runs there's no read/archive state: show every message, without those controls.
  let messages: ContactSubmission[];
  let inbox = true;
  try {
    messages = await db.listContactSubmissions({ archived, q, status, dueBy: due ? today : undefined });
  } catch (err) {
    if (!/(read_at|archived_at).*does not exist/i.test((err as Error).message)) throw err;
    messages = await db.listContactSubmissions();
    inbox = false;
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Contact messages</h1>
        <a href={`${BASE_PATH}/messages/export`} className={action}>
          Export CSV
        </a>
      </div>

      {inbox ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <nav className="flex gap-1 rounded-full border border-border p-1">
            {[
              { href: "/messages", label: "Inbox", on: !archived && !due },
              ...(pipeline ? [{ href: "/messages?view=due", label: `Follow-ups due${dueCount ? ` (${dueCount})` : ""}`, on: due }] : []),
              { href: "/messages?view=archived", label: "Archived", on: archived },
            ].map((t) => (
              <Link
                key={t.href}
                href={t.href}
                aria-current={t.on ? "page" : undefined}
                className={`rounded-full px-3.5 py-1.5 text-xs ${t.on ? "bg-[#1A1A1D] text-foreground" : "text-muted hover:text-foreground"}`}
              >
                {t.label}
              </Link>
            ))}
          </nav>
          <form className="w-full sm:w-72" role="search">
            {(archived || due) && <input type="hidden" name="view" value={archived ? "archived" : "due"} />}
            {status && <input type="hidden" name="status" value={status} />}
            <Input name="q" defaultValue={q} placeholder="Search name, email or message" aria-label="Search messages" />
          </form>
        </div>
      ) : null}

      {inbox && pipeline && !archived && !due && (
        <nav aria-label="Filter by status" className="mb-5 flex flex-wrap gap-1.5">
          {[undefined, ...LEAD_STATUSES].map((s) => (
            <Link
              key={s ?? "all"}
              href={s ? `/messages?status=${s}` : "/messages"}
              aria-current={status === s ? "page" : undefined}
              className={`rounded-full border px-3 py-1 text-xs ${status === s ? "border-accent text-foreground" : "border-border text-muted hover:text-foreground"}`}
            >
              {s ? title(s) : "All"}
            </Link>
          ))}
        </nav>
      )}

      {inbox && !pipeline && (
        <Card className="mb-4">
          <p className="text-sm text-muted">
            Lead status, notes and follow-up reminders need the pipeline migration
            (supabase/migrations/20261227000000_lead_pipeline.sql). Until it&apos;s applied, messages work as before.
          </p>
        </Card>
      )}

      {!inbox && (
        <Card className="mb-4">
          <p className="text-sm text-muted">
            Read/unread, archive and search need the inbox migration
            (supabase/migrations/20261224030000_messages_inbox.sql). Until it&apos;s applied, every message is listed here.
          </p>
        </Card>
      )}

      <div className="flex flex-col gap-3">
        {messages.map((m) => {
          const unread = inbox && !m.readAt;
          return (
            <Card key={m.id} className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className={`flex flex-wrap items-center gap-2 ${unread ? "font-semibold" : "font-medium"}`}>
                  {unread && <span aria-label="Unread" className="h-2 w-2 flex-none rounded-full bg-[#E50914]" />}
                  <span>
                    {m.name} · <span className="font-normal text-muted">{m.email}</span>
                  </span>
                  {m.source === "chatbot" && <Badge className="border-[#E50914]/50 text-[#F5F5F5]">AI chat</Badge>}
                  {m.source === "estimator" && <Badge className="border-[#E50914]/50 text-[#F5F5F5]">Estimate</Badge>}
                  {pipeline && <Badge>{title(m.status)}</Badge>}
                  {pipeline && m.followUpOn && (
                    <span className={`text-xs font-normal ${isFollowUpDue(m, today) ? "text-red-400" : "text-muted"}`}>
                      Follow up {formatDay(m.followUpOn)}
                    </span>
                  )}
                </div>
                <p className="mt-2 max-w-xl whitespace-pre-wrap text-sm text-muted">{m.message}</p>
                <div className="mt-2 text-xs text-muted">{m.createdAt.toLocaleString()}</div>
                {pipeline && (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm text-muted hover:text-foreground">
                      {m.notes ? `Pipeline · ${m.notes.slice(0, 60)}${m.notes.length > 60 ? "…" : ""}` : "Pipeline"}
                    </summary>
                    <LeadPipelineForm id={m.id} status={m.status} notes={m.notes} followUpOn={m.followUpOn} />
                  </details>
                )}
              </div>
              <div className="flex flex-none flex-wrap items-center justify-end gap-x-4 gap-y-1">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your enquiry")}`} className={action}>
                  Reply
                </a>
                {inbox && (
                  <>
                    <form action={markMessageRead.bind(null, m.id, !m.readAt)}>
                      <button type="submit" className={action}>
                        {m.readAt ? "Mark unread" : "Mark read"}
                      </button>
                    </form>
                    <form action={archiveMessage.bind(null, m.id, !archived)}>
                      <button type="submit" className={action}>
                        {archived ? "Move to inbox" : "Archive"}
                      </button>
                    </form>
                  </>
                )}
                <form action={deleteMessage.bind(null, m.id)}>
                  <button type="submit" className="text-sm text-muted hover:text-red-400">
                    Delete
                  </button>
                </form>
              </div>
            </Card>
          );
        })}
        {messages.length === 0 && (
          <p className="text-sm text-muted">
            {!inbox ? "No messages yet." : q ? "No messages match that search." : archived ? "Nothing archived." : due ? "No follow-ups due." : status ? `No ${status} leads.` : "No messages yet."}
          </p>
        )}
      </div>
    </div>
  );
}
