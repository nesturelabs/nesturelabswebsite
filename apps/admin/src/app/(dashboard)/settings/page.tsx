import * as db from "@nesturelabs/db/admin";
import { Card } from "@nesturelabs/ui";
import { defaultSiteContent, siteContentSchema } from "@nesturelabs/content";
import type { SiteContentVersion } from "@nesturelabs/db/admin";
import { SettingsForm } from "@/components/SettingsForm";
import { restoreSiteVersion } from "@/lib/actions";

/** null before the history migration runs: the page still works, just without the list. */
async function historyIfPresent(): Promise<SiteContentVersion[] | null> {
  try {
    return await db.listSiteSettingsHistory();
  } catch (err) {
    if (/schema cache|does not exist/i.test((err as Error).message)) return null;
    throw err;
  }
}

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ restored?: string }> }) {
  const [{ restored }, stored, history] = await Promise.all([searchParams, db.getSiteSettings(), historyIfPresent()]);
  const parsed = stored ? siteContentSchema.safeParse(stored) : null;
  const initial = parsed?.success ? parsed.data : defaultSiteContent;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Site content</h1>
      {restored && (
        <p role="status" className="max-w-3xl rounded-lg border border-[#4ADE80]/30 bg-[#4ADE80]/5 px-4 py-3 text-sm text-[#4ADE80]">
          Earlier version restored. What it replaced is now at the top of the history below, if you need it back.
        </p>
      )}
      {/* Keyed so a restore remounts the editor with the restored content instead of keeping what was on screen. */}
      <SettingsForm key={restored ?? "current"} initial={initial} />

      <Card className="max-w-3xl">
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wider text-muted">History</h2>
        <p className="mb-4 text-sm text-muted">
          Each save keeps the version it replaced — the last 20. Restoring is safe: the current version is kept too.
        </p>
        {history === null ? (
          <p className="text-sm text-muted">
            History starts once the migration supabase/migrations/20261224040000_site_settings_history.sql is applied.
          </p>
        ) : history.length === 0 ? (
          <p className="text-sm text-muted">No earlier versions yet. They&apos;ll appear here after the next save.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {history.map((v) => (
              <li key={v.id} className="flex items-center justify-between gap-4 py-2.5">
                <div className="text-sm">
                  Replaced {v.replacedAt.toLocaleString()}
                  {v.replacedBy && <span className="text-muted"> by {v.replacedBy}</span>}
                </div>
                <form action={restoreSiteVersion.bind(null, v.id)}>
                  <button type="submit" className="text-sm text-accent hover:text-accent-bright">
                    Restore
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
