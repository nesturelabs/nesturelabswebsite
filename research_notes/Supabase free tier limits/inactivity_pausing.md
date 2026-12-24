# Supabase Free-plan inactivity pausing and restoring

Research date: 2026-12-24. Official Supabase pages show "last updated" dates in late 2026 where a date is given (KB FAQ 2026-10-27; troubleshooting pages 2026-11-03). Pages with no date are flagged.

## After how many days of inactivity is a Free project paused, and what counts as "activity"?

### Takeaway
A Free project gets paused if it has too little "user database activity" over a rolling 7-day window. Supabase does not publish an exact threshold. Opening the project in the dashboard, or real requests from your app, both count. Officially, "a few requests a day" is usually enough, but Supabase says that is not a guarantee.

### Cited Findings
- "A Free plan project is considered inactive if it does not receive sufficient user database activity over the past week." (no page date) — [Supabase Docs: Project Pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- "Typically a few user requests to the database each day over the previous week is enough" to avoid a pause. To head off a pause after a warning, the page suggests visiting the project in the dashboard or generating API/app activity — [Supabase Docs: Project Pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- "If a Free project gets too little database activity over a week, Supabase pauses it." "Opening the project in the dashboard or sending real requests from your app both count as activity." "A few requests a day is usually enough to keep a project running, though that isn't a guarantee." (last updated 2026-10-27) — [Supabase KB FAQ: Do Supabase projects pause when they're inactive?](https://supabase.com/kb/faqs/platform/free-project-pausing)
- Projects on Pro, Team and Enterprise "are never paused for inactivity" — [Supabase KB FAQ](https://supabase.com/kb/faqs/platform/free-project-pausing). The docs say "Projects under a paid plan cannot be paused and are not subject to automatic pausing for inactivity" — [Supabase Docs: Project Pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- A third-party write-up (2026-12-14) says Supabase does not publicly define activity. It quotes the pricing rule as "Free projects are paused after 1 week of inactivity" — [Fastero blog](https://fastero.com/blog/supabase-free-tier)
- Vendor guidance (Crontap, which sells cron services, so it has a commercial interest; 2026-12-14):
  - Queries that reach Postgres, such as a Data API `/rest/v1/...` read of one row, count.
  - An Edge Function that returns without querying "isn't database activity".
  - Auth/Storage calls are "not documented" as counting.
  - An Auth health check can return 200 without running a query, so it should not be relied on.
  - pg_cron jobs inside the project are not documented as counting, and they stop when the project pauses.
  - Source: [Crontap blog](https://crontap.com/blog/keep-supabase-from-pausing)
- **Conflict:** some third-party guides say "no amount of dashboard browsing counts" and only REST API calls do. The official KB FAQ (2026-10-27) says dashboard visits do count — [search summary of third-party guides, e.g. nikolagp.com](https://nikolagp.com/posts/stop-supabase-from-pausing-your-project) vs [Supabase KB FAQ](https://supabase.com/kb/faqs/platform/free-project-pausing)

### Inferences
- For a low-traffic or bursty marketing site, a quiet week, such as a holiday period, can trigger a pause. This matters most if pages are statically generated or cached, because then visitor traffic may never reach the database.
- The safest activity signal is a real query against a real table through PostgREST. It is not a health endpoint, a function that returns a constant, or an Edge Function that never touches Postgres.

### Gaps
- No official numeric threshold (requests per day or per week) exists. Supabase also does not say whether Auth or Storage API calls count. I found no staff statement that clarifies either.

## Does Supabase send warning emails before pausing, and how far in advance?

### Takeaway
Yes. The owner gets a warning email roughly one week before the pause, and a confirmation email once the project is paused.

### Cited Findings
- Supabase sends "A warning email roughly one week before the pause takes effect" and "A confirmation email once the project has been paused." — [Supabase Docs: Project Pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- "You get an email about a week before a pause, and another once it happens." (2026-10-27) — [Supabase KB FAQ](https://supabase.com/kb/faqs/platform/free-project-pausing)

### Inferences
- The emails go to the project/org owner. If that mailbox is not watched, the site can lose its database without anyone noticing. The 7-day window plus about 7 days of warning suggests a project with zero activity could be paused roughly two weeks after it goes quiet. I did not find this sequence spelled out officially.

### Gaps
- The docs do not say whether the warning goes to all org members or only owners. They also do not say whether activity after the warning reliably cancels the pause; the docs only imply it does.

## What happens to data, storage files and the API while paused?

### Takeaway
Data and settings are kept. The project cannot serve any requests: API calls return Supabase's custom HTTP status **540 "Project paused"** until the owner resumes it. Paused projects are not billed and do not count toward the 2-active-free-projects quota.

### Cited Findings
- "A paused project keeps all of its data and settings." — [Supabase KB FAQ](https://supabase.com/kb/faqs/platform/free-project-pausing)
- On resume, the project "will return to its previous state, including data and configurations." — [Supabase Docs: Project Pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- HTTP 540: "The project the request was being made against has been paused." "The project cannot process requests until it is un-paused by the owner." 54X codes are Supabase platform codes that indicate project state. Free projects "may be paused due to inactivity, on request by the owner, or in rare instances, due to abuse." (last updated 2026-11-03) — [Supabase Docs: HTTP status codes](https://supabase.com/docs/guides/troubleshooting/http-status-codes)
- "Paused projects do not count towards your quota." "No, we do not charge for paused projects." (no page date) — [Supabase Billing FAQ](https://supabase.com/docs/guides/platform/billing-faq)
- Anecdotal: a project stuck mid-pause ("Pausing project" state) returned 544/400/502 errors, which is different from a clean 540 — [AnswerOverflow thread](https://www.answeroverflow.com/m/1397984345758765229)
- Anecdotal: a user reported a table empty after an automatic pause and restore (Oct 2025). A community collaborator (GaryAustin1) replied that "Supabase/postgres would not delete or lose a single table or data during that process" and suggested the table was deleted earlier. No confirmed Supabase staff answer was given. Free projects have no automatic backups (comment, Dec 2026) — [GitHub discussion #39271](https://github.com/orgs/supabase/discussions/39271)

### Inferences
- For this repo: `apps/web` falls back to `packages/content` static content when DB calls throw (per CLAUDE.md). A paused project should therefore degrade to fallback content on the public site rather than crash, as long as a 540 surfaces as an error to the data fetchers. Contact-form inserts, chat, analytics and the whole admin CMS (Auth.js lookup in `admin_users`) would fail until the project is resumed.
- pg_cron, Realtime and Storage file serving all stop while paused, since the project instance is not running.

### Gaps
- The official docs do not explicitly describe Storage public URLs while paused. Most likely they also fail, but I found no source that confirms this.

## How is a paused project restored, how long does it take, and is there a time limit?

### Takeaway
To restore, click **Resume project** in the dashboard. A Management API restore endpoint also exists, but I could not confirm it in the official reference. The dashboard says it will be "ready in a few minutes". Projects can be restored in place for **up to 1 year** after pausing; this was extended from 90 days in mid-2026. After that, you can only download the last logical backup plus Storage objects, and rebuild in a new project. Once the project is deleted, everything, including backups, is gone permanently.

### Cited Findings
- To restore, open the organization, then the project, then click **Resume project** and confirm. "There is a 1-year window to restore the project on the platform from within Supabase Studio," because "backups are only retained for a limited period, and platform changes may not be backward compatible with older backups." — [Supabase Docs: Project Pausing](https://supabase.com/docs/guides/platform/free-project-pausing) ([.md version](https://supabase.com/docs/guides/platform/free-project-pausing.md) agrees: 1 year)
- "Projects paused for more than 1 year can no longer be restored through Supabase Studio." The database `.backup` and Storage objects can be downloaded from Project Overview "before the project is deleted". "Once a project is deleted, all associated data including backups is permanently removed and cannot be recovered."
  - Recovery steps: download the backup and Storage files, create a new project, restore with `psql` over the Session pooler (expect some "object already exists" errors), copy Storage with the CLI, and copy config via the Management API.
  - Last updated 2026-11-03. The URL slug still says "90-days".
  - Source: [Supabase Troubleshooting: Restore a project paused for more than 1 year](https://supabase.com/docs/guides/troubleshooting/restore-project-after-90-days-pause)
- **Policy history:** before 2024-06-24, "paused projects could be restored indefinitely". From 2024-06-24 the window was 90 days, and after it expired the restore option was replaced by a download of the logical backup "taken right before the project is paused" plus all Storage objects — [Supabase Changelog, 2024-06-24](https://supabase.com/changelog/27497-paused-free-plan-projects-are-restorable-for-90-days)
- The extension from 90 days to 1 year is attributed to a dashboard change in a GitHub commit dated 2026-07-24 ("Extended the paused-project restore window from 90 days to up to 1 year"). I did not verify the commit itself. — [Fastero blog, 2026-12-14](https://fastero.com/blog/supabase-free-tier)
- Restore duration: after clicking Resume, the dashboard reportedly shows "Restoring project, project will be ready in a few minutes." — [Fastero blog](https://fastero.com/blog/supabase-free-tier)
- Anecdotal (Sep 2025): a resume stalled for over an hour. A community collaborator pointed to a regional incident (ap-south-1 could not create or restore projects at the time), suggested trying another browser/device/VPN, and otherwise contacting support — [GitHub discussion #38950](https://github.com/orgs/supabase/discussions/38950)
- A third-party integration describes a Management API "restore project" call that brings the project back with its data and settings. A paused project is listed as INACTIVE, and a restored project counts again toward the free-project limit. This is not official documentation. — [Reportei toolkit](https://reportei.com/connect/en/toolkit/supabase/tool/restore-project)
- Restoring requires a free active-project slot, since free orgs get two active free projects and paused ones don't count — [Supabase Billing FAQ](https://supabase.com/docs/guides/platform/billing-faq)

### Inferences
- In practice, recovery is a manual click by the owner, followed by a few minutes of downtime. Automated recovery is possible via the Management API with a personal access token; the community script [AndiF1208/supabase-keepalive](https://github.com/AndiF1208/supabase-keepalive) claims to restore paused projects, but this is unverified.
- **Outdated-source warning:** many blog posts, older threads and AI-generated answers still say 90 days. As of December 2026 the official docs consistently say 1 year.

### Gaps
- I could not find the official Management API reference entry for the restore endpoint or the CLI equivalent. I believe there is no `supabase projects restore` CLI command, but that is unconfirmed. I also found no official SLA for how long a restore takes.
- I could not find an official changelog post for the 1-year extension; it is only cited secondhand.

## Do keep-alive approaches work, and do the ToS/fair-use rules say anything?

### Takeaway
Scheduled pings (GitHub Actions, Vercel cron, external cron services) are widely used and generally work, as long as they run a real database query. Supabase's docs implicitly accept generating "API calls or a connected application" activity. The Acceptable Use Policy does not mention pausing or keep-alive pings. The officially recommended way to avoid pausing is a paid plan.

### Cited Findings
- The official docs list generating activity "through API calls or a connected application" as a way to prevent a pause, and recommend upgrading to a paid plan to prevent pausing entirely — [Supabase Docs: Project Pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- The AUP (no date/version shown) has no mention of pausing, inactivity or keep-alive. The closest clauses:
  - §3.2 Denial of Service: "Inundating a target with requests…"
  - §1.1: use that "materially degrades, disrupts, or interferes with the Services…"
  - §3.3: proxies "used to bypass… IP-based rate limits"
  - Source: [Supabase Acceptable Use Policy](https://supabase.com/aup)
- The Billing FAQ lists "Pausing projects" as a possible Fair Use restriction for orgs that continually exceed Free Plan quota. This is a separate mechanism from inactivity pausing. — [Supabase Billing FAQ](https://supabase.com/docs/guides/platform/billing-faq)
- Community tools: a GitHub Actions/cron pinger [travisvn/supabase-pause-prevention](https://github.com/travisvn/supabase-pause-prevention), a Bash cron script that restores paused projects and sends a real PostgREST read [AndiF1208/supabase-keepalive](https://github.com/AndiF1208/supabase-keepalive), and a GitHub Actions guide [DEV Community](https://dev.to/krishna-builds-dev/how-to-keep-your-supabase-free-project-active-no-cost-cron-with-github-actions-1nnd)
- Anecdotal (Nov 2026): a keep-alive that called a DB function returning `true` 2–4 times a day had 87 successful calls over 4 weeks, but still got a pause warning. Others recommended querying a real table instead. — [Fastero blog](https://fastero.com/blog/supabase-free-tier). Crontap also says Supabase has not publicly explained a similar case of a project pausing despite high request counts — [Crontap blog](https://crontap.com/blog/keep-supabase-from-pausing)
- Anecdotal pitfall: a keep-alive selected a non-existent column, so every call returned a 502 without anyone noticing and the project still paused — [budgetmind PR #8](https://github.com/agiannelli/budgetmind/pull/8)
- Vendor advice: ping a table through the Data API a few times a day using the publishable key with RLS enabled. The same post quotes Supabase: "If people rely on what you're building, even with light traffic, upgrade the project to a paid plan." I did not find that quote on the official pages I fetched. — [Crontap blog](https://crontap.com/blog/keep-supabase-from-pausing)

### Inferences
- A daily or twice-daily `GET /rest/v1/<published_table>?select=id&limit=1` with the publishable (anon) key fits this repo's privilege model, because it needs no secret key. It is low-volume, nowhere near the AUP's DoS language, and counts as a real Postgres query. The job should alert when the response is not 200 (a 540 means it is already paused), so that silent failures get caught.
- GitHub Actions scheduled workflows are auto-disabled after 60 days without repository activity (general GitHub behaviour; not verified in this research). A pinger in a dormant repo could therefore stop by itself.
- Keep-alive is best-effort. Supabase can change the undefined "sufficient activity" threshold at any time. For a production client site, the Pro plan (about $25/month minimum, per a community comment in [#39271](https://github.com/orgs/supabase/discussions/39271)) is the only guarantee, and it also adds backups.

### Gaps
- I found no official Supabase staff statement that explicitly endorses or forbids keep-alive pings. I did not read the full Terms of Service (only the AUP).

## Are there reports of the policy changing recently?

### Takeaway
Yes, the restore window has changed twice. It was unlimited until June 2024, 90 days from 24 June 2024, and up to 1 year since about July 2026. The 7-day inactivity trigger and the one-week warning email appear unchanged.

### Cited Findings
- Before 2024-06-24, projects could be restored indefinitely; from that date the window was 90 days — [Supabase Changelog](https://supabase.com/changelog/27497-paused-free-plan-projects-are-restorable-for-90-days)
- Since July 2026 the window is up to one year, per a dashboard commit dated 2026-07-24 (secondhand) — [Fastero blog](https://fastero.com/blog/supabase-free-tier)
- Current official docs say 1 year — [Supabase Docs: Project Pausing](https://supabase.com/docs/guides/platform/free-project-pausing); [Troubleshooting page, 2026-11-03](https://supabase.com/docs/guides/troubleshooting/restore-project-after-90-days-pause)
- **Conflict:** one search-engine summary of the HTTP status-codes page quoted "up to 90 days". The live page fetched on 2026-12-24 states no restore window, so the snippet was probably stale. — [Supabase Docs: HTTP status codes](https://supabase.com/docs/guides/troubleshooting/http-status-codes)

### Inferences
- Treat any "90 days" source as pre-July-2026 and outdated.

### Gaps
- I found no primary Supabase announcement (changelog/blog) for the 1-year change. I also found no evidence of a change to the 7-day threshold or to the definition of activity.
