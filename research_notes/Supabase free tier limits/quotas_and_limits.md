# Supabase Free Plan: Quotas and Resource Limits (as of 2026-12-24)

Source note: all official Supabase pages below were fetched on 2026-12-24. None of them shows a "last updated" date, so the date in each citation is the fetch date, not the publication date. The pricing page has no dated notices. The only dated official source used is the changelog entry from 2026-04-28. Third-party trackers (agentdeals.dev, read on 2026-12-15) found no change to the core Free plan quotas in 2026. Several 2026 "change" entries on those trackers were later retracted.

## Database size limit, and what happens when it's exceeded

### Takeaway
The Free plan allows 500 MB of database size per project, on a fixed 2 GB disk that does not autoscale. Going over 500 MB does not by itself make the database read-only. Instead it counts as quota overuse under the Fair Use Policy, which can lead to 402 responses. Read-only mode starts when disk usage reaches 95% of the 2 GB disk, and if the disk fills completely, Postgres shuts down.

### Cited Findings
- Database size: 500 MB per project on Free. — [Supabase Pricing](https://supabase.com/pricing); [Billing on Supabase](https://supabase.com/docs/guides/platform/billing-on-supabase)
- "Free Plan projects have a fixed disk size of 2 GB." "The disk does not autoscale." Pro starts at 8 GB and autoscales. — [Database size docs](https://supabase.com/docs/guides/platform/database-size)
- "Read-only mode depends on *disk usage*. The 500 MB *database size* quota does not trigger it." — [Database size docs](https://supabase.com/docs/guides/platform/database-size)
- The 500 MB quota is measured as the "average daily database size over the billing period, not the live size". Going over it can make the organization's requests return HTTP 402 under fair use. — [Database size docs](https://supabase.com/docs/guides/platform/database-size)
- "When disk usage reaches 95%, Supabase puts your database into read-only mode." Writes then fail with `cannot execute INSERT in a read-only transaction` (SQLSTATE 25006). Read-only mode turns off automatically when disk usage falls below 95%. You can also clear it manually with `set session characteristics as transaction read write; vacuum; set default_transaction_read_only = 'off';`, or by upgrading to Pro. — [Database size docs](https://supabase.com/docs/guides/platform/database-size)
- "If the disk becomes full, Postgres shuts down." It stays down until you upgrade to Pro, then restart the project and wait about 10 minutes. — [Database size docs](https://supabase.com/docs/guides/platform/database-size)
- Nano compute (the Free plan's compute) has a recommended maximum database size of 500 MB. — [Compute and disk docs](https://supabase.com/docs/guides/platform/compute-and-disk)

### Inferences
- There are two separate thresholds. One is a billing and fair-use threshold: 500 MB average database size, which can lead to 402s or pausing for the whole organization. The other is a physical threshold: 95% of the 2 GB disk triggers read-only mode, and 100% shuts Postgres down. On Free, the only way out of a full disk is to upgrade.
- Disk usage includes WAL, indexes and bloat, so a database can reach read-only mode on disk usage while still showing a small "database size". This is inferred from the docs separating disk usage from database size. The docs don't break disk usage down.

### Gaps
- The docs don't say how long the grace period lasts before fair-use restrictions apply to database size.

## File storage size, max upload file size, and storage egress / bandwidth

### Takeaway
Free includes 1 GB of file storage and a 50 MB maximum upload size, which cannot be raised on Free. Storage downloads count toward the shared 5 GB uncached egress quota and the separate 5 GB cached egress quota. Free gets only the basic CDN and has no image transformations.

### Cited Findings
- File storage: 1 GB. Max file upload size: 50 MB. CDN: basic, not Smart CDN. Image transformations: not included. — [Supabase Pricing](https://supabase.com/pricing)
- "For Free projects, the limit can't exceed 50 MB." Pro and Team go up to 500 GB per file. Per-bucket size and file-type limits can be set, but can't exceed the global limit. — [Storage file limits](https://supabase.com/docs/guides/storage/uploads/file-limits)
- "Storage images transformed" is listed as unavailable on Free. — [Billing on Supabase](https://supabase.com/docs/guides/platform/billing-on-supabase)
- If an organization is restricted for storage size, egress or cached egress, you can still list and delete objects and buckets. Downloads, uploads and other service requests return 402. — [Billing FAQ](https://supabase.com/docs/guides/platform/billing-faq)
- Storage egress is "data sent when retrieving files and other assets" and counts toward the unified egress quota. Cached egress is served from CDN cache hits, typically through Smart CDN for Storage. — [Egress docs](https://supabase.com/docs/guides/platform/manage-your-usage/egress)

### Inferences
- For a small marketing site serving uploaded images from Supabase Storage, egress (5 GB) is likely to run out long before storage size (1 GB). Without image transformations on Free, images should be resized before upload.

### Gaps
- The docs don't say how much basic-CDN traffic on Free counts as "cached" rather than uncached egress.

## Total egress / bandwidth allowance per month, and what happens past it

### Takeaway
Free gets 5 GB of uncached egress plus 5 GB of cached egress per month, shared across every service and every project in the organization. Free plans are never billed for overage. Going over triggers a notification and a grace period, then fair-use restrictions until the next billing cycle or an upgrade.

### Cited Findings
- Free quotas: 5 GB uncached egress and 5 GB cached egress. Pro and Team: 250 GB and 250 GB. — [Egress docs](https://supabase.com/docs/guides/platform/manage-your-usage/egress); [Supabase Pricing](https://supabase.com/pricing)
- Egress counted: Database (PostgREST), Shared Pooler (Supavisor, not double-counted with database egress), Auth, Storage, Edge Function responses, Realtime pushes, and Log Drains. "All services share one Unified Egress Quota." — [Egress docs](https://supabase.com/docs/guides/platform/manage-your-usage/egress)
- Quotas apply to the entire organization, not per project. — [Billing on Supabase](https://supabase.com/docs/guides/platform/billing-on-supabase)
- Paid overage: $0.09 per GB uncached and $0.03 per GB cached. No overage pricing exists for Free. — [Egress docs](https://supabase.com/docs/guides/platform/manage-your-usage/egress)
- Going over on Free: you get a notification at your billing email and a grace period under the Fair Use Policy. The restriction clears at the start of the next billing cycle, or right away if you upgrade. — [Egress docs](https://supabase.com/docs/guides/platform/manage-your-usage/egress)

### Inferences
- With two free projects in one organization, both share the single 5 GB plus 5 GB egress pool.

### Gaps
- The grace period length isn't stated in the docs.

## Compute: instance size, RAM/CPU, connection limits, shared or dedicated

### Takeaway
Free projects run on Nano compute: a shared CPU and up to 0.5 GB of RAM. Nano allows 60 direct Postgres connections, 200 pooler clients, and a default pool size of 15. Baseline disk throughput is low (5 MB/s, 250 IOPS) but can burst short-term to 261 MB/s and 11,800 IOPS. Supabase says Free compute "is subject to change".

### Cited Findings
- Free compute is "shared CPU with 500 MB RAM". The pricing page also lists a "Dedicated Postgres database" as included, meaning each project gets its own Postgres instance on shared CPU. — [Supabase Pricing](https://supabase.com/pricing)
- Nano (Free) row: CPU Shared, RAM "Up to 0.5 GB", recommended maximum database size 500 MB. Footnote: "Compute resources on the Free plan are subject to change." Paid plans can't launch Nano. — [Compute and disk docs](https://supabase.com/docs/guides/platform/compute-and-disk)
- Nano connection limits: Max Replication Slots 5, Max WAL Senders 5, Database Max Connections 60, Connection Pooler Max Clients 200, Default Pool Size 15. Micro has the same connection limits but 1 GB of RAM. — [Compute and disk docs](https://supabase.com/docs/guides/platform/compute-and-disk)
- Nano disk: baseline 5 MB/s and 250 IOPS, max (burst) 261 MB/s and 11,800 IOPS. Bursts last "for short periods of time" and draw on a disk IO budget. — [Compute and disk docs](https://supabase.com/docs/guides/platform/compute-and-disk)

### Inferences
- Serverless deployments such as Next.js on Vercel should connect through the pooler or PostgREST. Opening direct connections per function instance can quickly use up the 60-connection limit.
- Heavy IO jobs such as large imports or index builds can drain the burst budget and drop throughput to the 5 MB/s baseline.

### Gaps
- No burst budget length is published for Nano.

## Auth MAUs, Edge Function invocations, Realtime limits

### Takeaway
Free includes 50,000 Auth MAUs (and 50,000 third-party MAUs), 500,000 Edge Function invocations per month, and Realtime at 200 concurrent peak connections, 2 million messages per month and 100 messages per second. The constraint most likely to bite is the built-in Auth email limit of 2 emails per hour.

### Cited Findings
- Auth: 50,000 MAUs, 50,000 third-party MAUs, SSO (SAML) unavailable, Auth audit log retention 24 hours. Not included on Free: phone MFA, leaked-password protection, session timeouts, single session per user, and removal of Supabase branding from emails. Auth hooks are limited to custom access token and send custom email/SMS. — [Supabase Pricing](https://supabase.com/pricing)
- A third-party tracker reports that Free Auth audit log retention rose from 1 hour to 24 hours. The date is unconfirmed, but the 24-hour figure itself is confirmed on the official pricing page. — [agentdeals.dev (via search summary)](https://agentdeals.dev/vendor/supabase); [Supabase Pricing](https://supabase.com/pricing)
- Auth rate limits (defaults):
  - Built-in SMTP emails: 2 per hour, project-wide, on all plans. Raise it with custom SMTP or the Send Email hook.
  - SMS: 30 per hour.
  - Sign-up, OTP and magic link, recovery: 30 per 5 minutes per IP.
  - Token refresh and password sign-in: 150 per 5 minutes per IP.
  - Token verification: 30 per 5 minutes per IP.
  - Anonymous sign-ins: 30 per hour per IP.
  - MFA: 15 per minute per IP.
  - Per-user email interval: 60 seconds.
  - [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits)
- Edge Functions: 500,000 invocations per month on Free. — [Supabase Pricing](https://supabase.com/pricing); [Billing on Supabase](https://supabase.com/docs/guides/platform/billing-on-supabase)
- Edge Function runtime limits:
  - 256 MB memory.
  - Wall clock: 150 s on Free (400 s on Pro and above).
  - CPU time: 2 s per worker.
  - Request idle timeout: 150 s, after which the function returns 504.
  - Bundle size: 20 MB with the CLI, 5 MB with server-side bundling.
  - Functions per project: 100 on Free (1,000 on Pro).
  - Secrets: 100 per project.
  - Outbound ports 25 and 587 are blocked.
  - HTML is served as text/plain without a custom domain, and custom domains aren't available on Free.
  - [Edge Function limits](https://supabase.com/docs/guides/functions/limits); [Supabase Pricing](https://supabase.com/pricing)
- Realtime Free limits:
  - 200 concurrent connections. Over the limit, joins fail with `too_many_connections`.
  - 2 million messages per month.
  - 100 messages per second. Over the limit, clients are disconnected with `tenant_events`.
  - 100 channel joins per second (`too_many_joins`).
  - 100 channels per connection (`too_many_channels`).
  - 10 presence keys per object.
  - 20 presence messages per second.
  - 256 KB broadcast payload.
  - 1,024 KB Postgres-changes payload. Beyond that, only fields of 64 bytes or less are included.
  - [Realtime limits](https://supabase.com/docs/guides/realtime/limits); [Supabase Pricing](https://supabase.com/pricing)

### Inferences
- A site that relies on Supabase Auth emails (sign-up confirmations, password resets) needs custom SMTP in production. 2 emails per hour is effectively a development-only limit.
- Because outbound ports 25 and 587 are blocked, Edge Functions can't send mail over SMTP directly. They have to call an HTTP email API.

### Gaps
- The docs don't say whether the per-IP Auth limits differ by plan.

## Number of active free projects per organization/account

### Takeaway
You get two active free projects. The limit counts across every organization where you are an Owner or Admin. Paused projects don't count, and you can keep unlimited paused projects.

### Cited Findings
- "You are granted two free projects." "The project limit applies across all organizations where you are an Owner or Administrator." Paused projects don't count toward the limit. — [Billing on Supabase](https://supabase.com/docs/guides/platform/billing-on-supabase)
- Within an organization, the limit counts the free projects of all Owner and Admin members. If another Owner or Admin has used up their free quota, you can't launch another free project in that organization. The workarounds are to create another Free organization or to change that member's role. — [Billing FAQ](https://supabase.com/docs/guides/platform/billing-faq)
- Active projects: 2. "Unlimited paused projects." Free projects pause after 1 week of inactivity, and can be paused and unpaused manually. — [Supabase Pricing](https://supabase.com/pricing)
- Paused projects can be restored with one click from Studio for 1 year. Free projects move to the latest minor Postgres version when restored. After the window, you can still download the backup file and Storage objects from the dashboard. — [Upgrading docs](https://supabase.com/docs/guides/platform/upgrading)
- The "pause after 1 week" and "2 projects" terms appear unchanged since at least 2025-05-30, according to Internet Archive captures cited by a third-party tracker (unconfirmed). — [agentdeals.dev](https://agentdeals.dev/vendor/supabase)

### Inferences
- A production site on Free with little traffic, such as content read only at build time or through ISR, risks being paused after 7 days without activity. The site's fallback content in `apps/web` would hide this from visitors, but the admin CMS and contact form would break.

### Gaps
- No official source fetched defines what counts as "activity" for the inactivity pause (for example, API requests or dashboard visits).

## Backups and point-in-time recovery

### Takeaway
The Free plan has no automatic backups and no PITR. Supabase tells Free users to export their own data regularly with `supabase db dump`.

### Cited Findings
- Automatic backups: not included on Free. Point-in-time recovery: not included. — [Supabase Pricing](https://supabase.com/pricing)
- "We automatically back up all Pro, Team, and Enterprise Plan projects on a daily basis." Retention is 7 days on Pro, 14 on Team and up to 30 on Enterprise. PITR is an add-on for Pro, Team and Enterprise only. The docs recommend that "free tier plan projects regularly export their data" with the CLI `db dump` command. — [Backups docs](https://supabase.com/docs/guides/platform/backups)

### Inferences
- If you run a production site on Free, schedule your own `supabase db dump`, for example in a GitHub Action, and back up Storage objects separately.

### Gaps
- None material.

## Log retention and API rate limits

### Takeaway
API and database logs are kept for 1 day on Free, with 1 GB of log ingestion and 100 GB of log queries. Log drains aren't available. API requests are unlimited and the plan has no published PostgREST rate limit, but the Auth and Realtime rate limits above still apply. Separately, since 2026-10-30, new `public` tables need explicit GRANTs before the Data API can reach them.

### Cited Findings
- API and database log retention: 1 day. Log ingestion: 1 GB. Log query: 100 GB. Not included on Free: log drains, platform audit logs, metrics endpoint, and custom domains or vanity URLs. — [Supabase Pricing](https://supabase.com/pricing)
- API requests: unlimited. Total users: unlimited. Team members: unlimited. — [Supabase Pricing](https://supabase.com/pricing)
- Edge Function logs: 10,000-character maximum message length, and a threshold of 100 events per 10 seconds. — [Edge Function limits](https://supabase.com/docs/guides/functions/limits)
- Breaking change, published 2026-04-28: new tables in `public` are no longer exposed to the Data API or GraphQL until they get an explicit `GRANT`.
  - Timeline: became the default for new projects on 2026-05-30 and was enforced on all existing projects on 2026-10-30. `pg_graphql` stopped being enabled by default on 2026-05-18.
  - Existing tables keep their grants.
  - Missing grants return SQLSTATE 42501.
  - [Supabase changelog #45329](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically)
- The legacy `anon` and `service_role` keys are being deprecated in "early 2027". Earlier docs said end of 2026. This is quoted from Supabase's API keys docs by a third-party tracker; I didn't fetch the official page. — [agentdeals.dev](https://agentdeals.dev/vendor/supabase), citing [API keys docs](https://supabase.com/docs/guides/api/api-keys)

### Inferences
- "Unlimited API requests" still uses egress and Nano compute, so in practice the limits are 5 GB of egress and shared CPU, not a request count.

### Gaps
- I found no official documented per-IP rate limit for PostgREST or Storage on Free.
- I didn't verify on post-October 2026 sources whether the 2026-10-30 enforcement happened on schedule.

## What happens when usage exceeds the quota on Free

### Takeaway
Free is never billed for overage. Supabase sends a notification, then a grace period, then Fair Use Policy restrictions that apply to every project in the organization. Restrictions can include pausing projects, making the database read-only, blocking new project launches, or returning HTTP 402 to API requests. They lift at the next billing cycle or right away on upgrade to Pro. A second overage gets no new grace period.

### Cited Findings
- "You will be notified when you exceed the Free Plan quota." Restrictions under the Fair Use Policy can apply if you keep exceeding it. You're notified first, except in cases such as suspected abuse. — [Billing FAQ](https://supabase.com/docs/guides/platform/billing-faq)
- Possible restrictions:
  - Pausing projects
  - Switching databases to read-only mode
  - Disabling new project launches or transfers
  - Returning HTTP 402 to API requests
  - These generally apply to all projects in the restricted organization. — [Billing FAQ](https://supabase.com/docs/guides/platform/billing-faq)
- Grace period rules:
  - A grace period follows the first overage.
  - If you go over again, there is no new grace period and the organization is restricted.
  - The dashboard notice clears only after you stay under the limits for multiple billing cycles.
  - Support can't extend grace periods.
  - [Billing FAQ](https://supabase.com/docs/guides/platform/billing-faq)
- Restrictions lift when the quota refills at the start of the next billing cycle, possibly after a short delay, or right away on upgrade to Pro. Pausing or deleting a project doesn't remove usage already counted in the current cycle. — [Billing FAQ](https://supabase.com/docs/guides/platform/billing-faq)
- Paid plans with the Spend Cap disabled pay for overage. Free has no overage billing. — [Egress docs](https://supabase.com/docs/guides/platform/manage-your-usage/egress)

### Inferences
- The main risk for a small production site is a traffic spike that uses up egress. The whole organization, including the admin CMS project if it is in the same organization, could then get 402s until the next billing cycle. Upgrading to Pro is the only immediate fix.

### Gaps
- The docs don't state the grace period length in days.
- The docs don't define the exact trigger for "continually exceeding".
