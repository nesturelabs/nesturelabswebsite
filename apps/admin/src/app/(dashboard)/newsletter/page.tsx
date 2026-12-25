import * as db from "@nesturelabs/db/admin";
import type { AppWaitlistEntry, NewsletterSubscriber } from "@nesturelabs/db";
import { Card } from "@nesturelabs/ui";
import { BASE_PATH } from "@/lib/basePath";
import { removeAppWaitlistEntry, removeNewsletterSubscriber } from "@/lib/actions";

const MIGRATION = "supabase/migrations/20261225000000_case_studies_and_newsletter.sql";
const APPS_MIGRATION = "supabase/migrations/20261228000000_our_apps.sql";

export default async function NewsletterPage() {
  let subscribers: NewsletterSubscriber[] | null;
  try {
    subscribers = await db.listNewsletterSubscribers();
  } catch (err) {
    if (!/schema cache|does not exist/i.test((err as Error).message)) throw err;
    subscribers = null;
  }
  let waitlist: AppWaitlistEntry[] | null;
  try {
    waitlist = await db.listAppWaitlist();
  } catch (err) {
    if (!/schema cache|does not exist/i.test((err as Error).message)) throw err;
    waitlist = null;
  }
  const byApp = new Map<string, AppWaitlistEntry[]>();
  for (const w of waitlist ?? []) byApp.set(w.app, [...(byApp.get(w.app) ?? []), w]);

  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Newsletter</h1>
        {subscribers && subscribers.length > 0 && (
          <a href={`${BASE_PATH}/newsletter/export`} className="text-sm text-muted hover:text-foreground">
            Export CSV
          </a>
        )}
      </div>
      <p className="mb-6 text-sm text-muted">
        People who signed up in the footer or under a blog post. Export the list to send from your email tool; remove anyone who
        asks to unsubscribe. The box&apos;s wording is under Site Content → Newsletter.
      </p>

      {subscribers === null ? (
        <Card>
          <p className="text-sm text-muted">
            Signups need the newsletter migration ({MIGRATION}). Until it&apos;s applied, the signup form on the site reports an
            error and nothing is stored.
          </p>
        </Card>
      ) : subscribers.length === 0 ? (
        <p className="text-sm text-muted">No subscribers yet.</p>
      ) : (
        <div className="divide-y divide-[#26262B] rounded-2xl border border-[#26262B] bg-[#121214]/80">
          <div className="px-5 py-3 text-xs text-muted">{subscribers.length} subscribed</div>
          {subscribers.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <div className="min-w-0">
                <div className="text-sm">{s.email}</div>
                <div className="text-xs text-muted">
                  {s.createdAt.toLocaleDateString()} · {s.source}
                </div>
              </div>
              <form action={removeNewsletterSubscriber.bind(null, s.id)}>
                <button type="submit" className="text-sm text-muted hover:text-red-400">
                  Remove
                </button>
              </form>
            </div>
          ))}
        </div>
      )}

      <h2 className="mb-1 mt-12 text-lg font-semibold">App launch alerts</h2>
      <p className="mb-6 text-sm text-muted">
        People who asked to hear when one of our apps (on /apps) launches. Email them once it&apos;s out, then remove them.
      </p>
      {waitlist === null ? (
        <Card>
          <p className="text-sm text-muted">
            Launch alerts need the apps migration ({APPS_MIGRATION}). Until it&apos;s applied, the notify-me box on /apps reports an
            error and nothing is stored.
          </p>
        </Card>
      ) : byApp.size === 0 ? (
        <p className="text-sm text-muted">No signups yet.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {[...byApp].map(([app, entries]) => (
            <div key={app} className="divide-y divide-[#26262B] rounded-2xl border border-[#26262B] bg-[#121214]/80">
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <div className="text-sm font-medium">
                  {app} <span className="text-xs font-normal text-muted">· {entries.length} waiting</span>
                </div>
                <a href={`mailto:?bcc=${entries.map((e) => encodeURIComponent(e.email)).join(",")}`} className="text-sm text-muted hover:text-foreground">
                  Email all (Bcc)
                </a>
              </div>
              {entries.map((w) => (
                <div key={w.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <div className="text-sm">{w.email}</div>
                    <div className="text-xs text-muted">{w.createdAt.toLocaleDateString()}</div>
                  </div>
                  <form action={removeAppWaitlistEntry.bind(null, w.id)}>
                    <button type="submit" className="text-sm text-muted hover:text-red-400">
                      Remove
                    </button>
                  </form>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
