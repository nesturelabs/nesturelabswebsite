import Link from "next/link";
import { Card } from "@nesturelabs/ui";
import type { CountRow, PageViewStats } from "@nesturelabs/db";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

/** page_view_stats() leaves out days with no traffic; put them back as zeros so the chart has no gaps. */
function everyDay(daily: PageViewStats["daily"], days: number) {
  const byDay = new Map(daily.map((d) => [d.day, d]));
  const today = new Date();
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - (days - 1 - i)));
    const day = date.toISOString().slice(0, 10);
    return { day, visits: byDay.get(day)?.visits ?? 0, views: byDay.get(day)?.views ?? 0 };
  });
}

function countryName(code: string): string {
  if (code === "Unknown") return code;
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
}

export const RANGES = [7, 30, 90];

export function AnalyticsView({ stats, days }: { stats: PageViewStats; days: number }) {
  const daily = everyDay(stats.daily, days);
  const peak = Math.max(1, ...daily.map((d) => d.visits));

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Analytics</h1>
          <p className="mt-1 text-sm text-muted">Cookieless and anonymous: no IPs, no identifiers. Days are in UTC. Visits older than 13 months are deleted automatically.</p>
        </div>
        <nav className="flex gap-1 rounded-full border border-border p-1">
          {RANGES.map((r) => (
            <Link
              key={r}
              href={`/analytics?days=${r}`}
              aria-current={r === days ? "page" : undefined}
              className={`rounded-full px-3.5 py-1.5 text-xs ${r === days ? "bg-[#1A1A1D] text-foreground" : "text-muted hover:text-foreground"}`}
            >
              {r} days
            </Link>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label="Visits" value={stats.visits.toLocaleString()} />
        <Stat label="Page views" value={stats.views.toLocaleString()} />
        <Stat label="Pages per visit" value={stats.visits ? (stats.views / stats.visits).toFixed(1) : "—"} />
      </div>

      {stats.views === 0 ? (
        <Card className="mt-4">
          <p className="text-sm text-muted">
            No visits recorded in this period. Views are only recorded on the production site, and only once the
            page_views migration has been applied.
          </p>
        </Card>
      ) : (
        <>
          <Card className="mt-4">
            <div className="mb-4 font-mono text-[10px] tracking-[0.18em] text-muted">VISITS PER DAY</div>
            <div className="flex h-40 items-end gap-[2px]" role="img" aria-label={`Visits per day over the last ${days} days`}>
              {daily.map((d) => (
                <div
                  key={d.day}
                  title={`${d.day}: ${d.visits} visits, ${d.views} page views`}
                  className="flex-1 rounded-t-sm bg-accent/80 hover:bg-accent-bright"
                  style={{ height: d.visits ? `${Math.max(2, (d.visits / peak) * 100)}%` : "0" }}
                />
              ))}
            </div>
            <div className="mt-2 flex justify-between font-mono text-[10px] text-muted">
              <span>{daily[0].day}</span>
              <span>peak {peak}</span>
              <span>{daily[daily.length - 1].day}</span>
            </div>
          </Card>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Breakdown title="Top pages" unit="views" rows={stats.pages} />
            <Breakdown title="Where visits come from" unit="visits" rows={stats.referrers} />
            <Breakdown title="Campaigns (?from= tag on the link)" unit="visits" rows={stats.campaigns} />
            <Breakdown
              title="Countries"
              unit="visits"
              rows={stats.countries.map((c) => ({ ...c, label: countryName(c.label) }))}
            />
            <Breakdown
              title="Devices"
              unit="visits"
              rows={stats.devices.map((d) => ({ ...d, label: d.label.charAt(0).toUpperCase() + d.label.slice(1) }))}
            />
          </div>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <div className="font-mono text-[10px] tracking-[0.18em] text-muted">{label.toUpperCase()}</div>
      <div className="mt-3 text-3xl font-semibold">{value}</div>
    </Card>
  );
}

function Breakdown({ title, unit, rows }: { title: string; unit: string; rows: CountRow[] }) {
  const top = Math.max(1, ...rows.map((r) => r.count));
  return (
    <Card>
      <div className="mb-3 font-mono text-[10px] tracking-[0.18em] text-muted">{title.toUpperCase()}</div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">Nothing yet.</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {rows.map((r) => (
            <li key={r.label} className="relative overflow-hidden rounded-md px-2.5 py-1.5 text-sm">
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 bg-accent/15"
                style={{ width: `${(r.count / top) * 100}%` }}
              />
              <span className="relative flex justify-between gap-3">
                <span className="truncate">{r.label}</span>
                <span className="flex-none text-muted" title={`${r.count} ${unit}`}>
                  {r.count.toLocaleString()}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
