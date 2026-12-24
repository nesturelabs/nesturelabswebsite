# Supabase paid plans and when to upgrade from Free

All official pages below were fetched on 2026-12-24. The pricing page carries no "last updated" date, so "as of 2026-12-24" is the only date I can put on the prices. All amounts are USD.

## 1. Pro plan: price, what's included, overage prices

### Takeaway
Pro still costs **$25/month per organization** (no change recorded in 2026). It includes $10/month of compute credits, which covers one Micro instance, so a one-project Pro organization usually costs exactly $25. Quotas are organization-wide: 8 GB disk per project, 100 GB storage, 250 GB uncached plus 250 GB cached egress, and 100k MAUs. Usage past a quota is billed per unit, but only when the spend cap is off.

### Cited Findings
- Plan prices (as of 2026-12-24): Free $0, Pro "From $25", Team "From $599", Enterprise custom — [Supabase pricing](https://supabase.com/pricing)
- Free vs Pro inclusions (as of 2026-12-24):
  - Database: Free 500 MB, Pro 8 GB disk per project
  - File storage: Free 1 GB, Pro 100 GB
  - Egress: Free 5 GB uncached + 5 GB cached, Pro 250 GB + 250 GB
  - MAUs: Free 50,000, Pro 100,000
  - Edge Function invocations: Free 500k, Pro 2M
  - Realtime: Free 200 concurrent / 2M messages, Pro 500 / 5M
  - Pro compute credits: $10/month, covering one Micro instance
  - Free is limited to 2 active projects. On Pro the first project is included, and more cost "from $10/mo plus compute"

  Source: [Supabase pricing](https://supabase.com/pricing)
- Pro overage prices (as of 2026-12-24):
  - Disk $0.125/GB over 8 GB
  - Storage $0.0213/GB over 100 GB
  - Uncached egress $0.09/GB and cached egress $0.03/GB, each over 250 GB
  - MAU $0.00325 each over 100k
  - Edge Functions $2 per million over 2M
  - Realtime $10 per 1,000 concurrent connections over 500, and $2.50 per million messages over 5M
  - Image transformations $5 per 1,000 origin images over 100
  - Log ingestion $0.50/GB over 20 GB
  - Custom domain $10/month per project
  - PITR $100/month per 7 days of retention
  - Advanced MFA (phone) $75/month for the first project
  - Log drains $60 per drain per month, plus usage

  Source: [Supabase pricing](https://supabase.com/pricing)
- Egress covers data returned by PostgREST, the shared pooler, Auth, Storage downloads, Edge Function responses, Realtime and log drains. "Cached egress is egress that is served from our CDN via cache hits," and it has its own quota and price — [Egress docs](https://supabase.com/docs/guides/platform/manage-your-usage/egress)
- Image transformations are billed per distinct origin image per billing cycle, not per transformation. Pro and Team include 100 origin images. The doc lists no Free plan quota — [Image transformation docs](https://supabase.com/docs/guides/platform/manage-your-usage/storage-image-transformations)
- Quotas apply to the whole organization: "The quota is applied to your entire organization, independent of how many projects you launch within that organization" — [About billing](https://supabase.com/docs/guides/platform/billing-on-supabase)
- Pro disk autoscaling:
  - The 8 GB disk grows by 50% once the database reaches 90% of the allocated size
  - Expansions are limited to one every 4 hours and four per rolling 24 hours
  - At 95% disk use the database goes read-only

  Source: [Database size docs](https://supabase.com/docs/guides/platform/database-size)
- **Pricing changes in 2026.** The official changelog URL for the logs change returned 404, so the dates below are when the third-party tracker detected each change:
  - Log ingestion became metered (Free 1 GB, Pro/Team 20 GB included, then $0.50/GB), detected 2026-09-28. Search results show an official changelog titled "Logs usage-based pricing", dated 2026-09-25 according to a tracker
  - Pipelines (ETL) moved from a flat $39/pipeline/month to $0.053/pipeline-hour, detected 2026-07-20
  - Pro and Team were reframed as "additional projects $10/mo" (2026-05-05), with a "compute from $0.01/hr" subtitle (2026-04-13)
  - Free plan auth audit log retention went from 1 hour to 24 hours (2026-11-15)
  - No change was recorded to the $25 Pro or $599 Team price

  Sources: [PricingSaaS Supabase history](https://pricingsaas.com/companies/supabase) (third-party tracker; tracking began 2026-03-15); [UsagePricing logs entry](https://www.usagepricing.com/blueprint/activity/supabase-2026-09-25-logs-ingest-pricing) (third-party)
- Some third-party 2026 guides claim the Pro price has stayed at $25/month since 2021 — [SaaS Price Pulse](https://www.saaspricepulse.com/blog/supabase-pricing-history) (third-party, not verified against primary sources)

### Inferences
- For a single production project on Micro, the real monthly bill is $25. The $10 credit cancels the Micro charge.
- The cheapest real upgrade beyond that is a second project (for example staging) at about $35/month, or a custom domain at +$10.
- There is no paid tier between Free and $25 Pro.

### Gaps
- No "last updated" date is shown on the pricing page.
- The official logs-pricing changelog page returned 404, so its exact date comes only from third-party trackers.
- I did not check whether plan changes are prorated. The billing FAQ only says cancellations leave non-expiring credits for unused time.

## 2. How the spend cap works on Pro

### Takeaway
The spend cap is **on by default** and applies only to Pro. With it on, usage-based items stop at quota for the rest of the billing cycle and you pay no overage. With it off, projects keep running and overage is billed per unit. Compute and other opt-in add-ons are never capped.

### Cited Findings
- Items the cap covers:
  - Disk size and storage size
  - Egress
  - Edge Function invocations
  - Logs ingest and logs query
  - MAUs, SSO MAUs and third-party MAUs
  - Realtime messages and peak connections
  - Image transformations

  Source: [Cost control docs](https://supabase.com/docs/guides/platform/cost-control)
- Items the cap does **not** cover: compute (including branching and read-replica compute), custom domain, extra IOPS and throughput, IPv4, log drains, phone MFA and PITR. These are excluded because they are "predictable and explicitly opted into" — [Cost control docs](https://supabase.com/docs/guides/platform/cost-control)
- Cap on and quota exceeded: further usage of that item is blocked until the next billing cycle, with no overage charge. Repeatedly exceeding quotas can still lead to Fair Use restrictions — [Cost control docs](https://supabase.com/docs/guides/platform/cost-control)
- Cap off: "Your projects will continue to operate after exceeding the quota for a usage item," and overage is billed at the listed unit prices — [Cost control docs](https://supabase.com/docs/guides/platform/cost-control)
- The cap gives no per-item budgets and no alerts at cost thresholds. It can be set when you create a Pro organization or later under Billing → Cost Control — [Cost control docs](https://supabase.com/docs/guides/platform/cost-control)
- The cap is on by default. When the Pro quota is exceeded you can "switch off the Spend Cap to pay for additional usage." Storage-quota restrictions return 402 on downloads and uploads, while list and delete still work — [Billing FAQ](https://supabase.com/docs/guides/platform/billing-faq)
- Compute hours are "**not** covered by the Spend Cap" — [Compute usage docs](https://supabase.com/docs/guides/platform/manage-your-usage/compute)

### Inferences
- For a small business site, leaving the cap on keeps the bill predictable at $25 plus add-ons.
- The risk of leaving it on is an outage (402s on Storage or the API) if, say, egress spikes. With the cap off, 100 GB of uncached egress over quota would cost only $9, so turning it off is a cheap way to protect uptime once real usage is understood.

### Gaps
- The docs don't say exactly what end users see when the cap blocks database egress, as opposed to Storage requests. Behaviour is documented only for Storage (402).

## 3. Compute add-ons and per-project billing

### Takeaway
Every project is its own Postgres instance, billed hourly. Paid plans give $10/month of credit once per organization, which pays for one Micro (or Nano) project. Each further project, and each upsize, is billed in full.

### Cited Findings
- Compute sizes, hourly and approximate monthly prices (as of 2026-12-24):

  | Size | Hourly | ~Monthly | CPU | RAM | Direct / pooler connections |
  |---|---|---|---|---|---|
  | Nano (Free only) | $0 | $0 | Shared | ≤0.5 GB | — |
  | Micro | $0.01344 | ~$10 | Shared | 1 GB | 60 / 200 |
  | Small | $0.0206 | ~$15 | Shared | 2 GB | 90 / 400 |
  | Medium | $0.0822 | ~$60 | Shared | 4 GB | 120 / 600 |
  | Large | $0.1517 | ~$110 | 2 dedicated vCPU | 8 GB | 160 / 800 |
  | XL | — | ~$210 | 4 vCPU | 16 GB | 240 / 1,000 |
  | 2XL | — | ~$410 | 8 vCPU | 32 GB | 380 / 1,500 |

  The range continues up to 16XL at ~$3,730/month (64 vCPU, 256 GB). Connection counts come from the pricing page. Sources: [Compute add-ons docs](https://supabase.com/docs/guides/platform/compute-add-ons); [Supabase pricing](https://supabase.com/pricing)
- "In paid organizations, Nano Compute is billed at the same price as Micro Compute," and "You cannot launch Nano instances on paid plans, only Micro and above." Projects upgraded from Free can stay on Nano. Sizes are not upgraded automatically because a resize causes downtime — [Compute add-ons docs](https://supabase.com/docs/guides/platform/compute-add-ons); [Compute usage docs](https://supabase.com/docs/guides/platform/manage-your-usage/compute)
- How compute credits work:
  - The $10 credit "cover[s] one project running on Nano or Micro Compute size"
  - It goes to the organization monthly, doesn't roll over and doesn't apply to read-replica or branching compute
  - Partial hours are billed as full hours
  - Paused projects incur no compute

  Source: [Compute usage docs](https://supabase.com/docs/guides/platform/manage-your-usage/compute)
- Official worked example: Pro at $25 plus three Small projects at $15 each, minus $10 credit, comes to **$60/month** — [Compute usage docs](https://supabase.com/docs/guides/platform/manage-your-usage/compute)
- "Each project you launch increases your monthly Compute costs." Add-ons such as compute, read replicas, PITR and custom domains are bought per project — [About billing](https://supabase.com/docs/guides/platform/billing-on-supabase)

### Inferences
- Pro does include a compute instance in practice: the credit makes the first Micro free.
- Example totals:
  - Prod plus staging on Micro: about $35/month
  - Prod on Small: about $30/month
  - Prod on Small with PITR (7 days): about $130/month
- A low-traffic CMS site should fit on Micro (1 GB RAM). Nothing in the docs suggests it needs a larger size.

### Gaps
- I found no official sizing guidance that maps traffic to compute size for a site like this.

## 4. Does Pro remove pausing? Backups, PITR, logs, support

### Takeaway
Yes. Pro projects are never paused for inactivity, and Pro adds 7 days of daily backups, 7-day log retention and email support. PITR is a paid add-on from $100/month. Free has no automatic backups.

### Cited Findings
- Pausing: Free projects are paused "after 1 week of inactivity," while Pro, Team and Enterprise are "Never" paused — [Supabase pricing](https://supabase.com/pricing)
- "Projects under a paid plan cannot be paused" — [Project pausing docs](https://supabase.com/docs/guides/platform/free-project-pausing)
- Upgrading means "no projects in your Pro Plan organization will be paused" — [About billing](https://supabase.com/docs/guides/platform/billing-on-supabase)
- Free pausing details:
  - The trigger is not enough "user database activity over the past week"
  - Activity includes dashboard visits, API calls and app requests. "A few user requests to the database each day" is typically enough
  - A warning email goes out about a week before the pause, and a confirmation after it

  Source: [Project pausing docs](https://supabase.com/docs/guides/platform/free-project-pausing)
- Restore window after a pause: the official pausing doc says **1 year** from the pause date — [Project pausing docs](https://supabase.com/docs/guides/platform/free-project-pausing). A search-result summary quoted a 90-day window, which conflicts with the doc I fetched. Treat the docs page as authoritative but potentially recently changed.
- Backups:
  - Pro: "the last 7 days of daily backups"
  - Team: 14 days
  - Enterprise: up to 30 days
  - Free: none. Free projects are told to export regularly with `supabase db dump`

  Source: [Backups docs](https://supabase.com/docs/guides/platform/backups)
- "Database backups do not include objects you store via the Storage API." Uploaded images are not restored by a database backup — [Backups docs](https://supabase.com/docs/guides/platform/backups)
- PITR:
  - Add-on for Pro, Team and Enterprise
  - "Available on all compute sizes"
  - Price: 7 days ~$100/month, 14 days ~$200, 28 days ~$400
  - Enabling PITR stops daily backups

  Source: [Backups docs](https://supabase.com/docs/guides/platform/backups)
- Log retention (API and database): Free 1 day, Pro 7, Team 28, Enterprise 90. Support: Free community, Pro email, Team priority email with SLAs, Enterprise 24×7 with a TAM and uptime SLAs — [Supabase pricing](https://supabase.com/pricing)

### Inferences
- If no outage from pausing and some automatic backup are must-haves for a business site, Pro at $25 is the minimum that delivers them.
- Images in Storage need their own backup strategy on any plan.

### Gaps
- Pro email support has no published response time. The billing FAQ gives none.
- I recall older docs requiring Small compute for PITR. The current doc says all sizes, so this may be a recent change, but I couldn't confirm a date.

## 5. Team and Enterprise, and per-project vs per-organization surprises

### Takeaway
Team ($599/month) is mainly for compliance and governance: SOC 2, ISO 27001, HIPAA add-on, dashboard SSO, 14-day backups, 28-day logs and SLAs. Enterprise is custom. A small business site has no reason to go past Pro. The surprises for small teams come from billing per organization and per project.

### Cited Findings
- What Team adds over Pro:
  - SOC 2 and ISO 27001
  - HIPAA as a paid add-on
  - Dashboard SSO
  - 14-day backups and 28-day log retention
  - Priority email with SLAs

  Its usage quotas are the same as Pro's (8 GB, 100 GB, 250 GB, 100k MAU). Source: [Supabase pricing](https://supabase.com/pricing)
- What Enterprise adds: custom quotas, 90-day logs, 24×7 support, TAM, private Slack, uptime SLAs and security questionnaires — [Supabase pricing](https://supabase.com/pricing)
- In 2026 Enterprise dropped BYO Cloud support (detected 2026-08-31), and "Designated Support manager" became "Technical Account Management" (2026-10-19) — [PricingSaaS](https://pricingsaas.com/companies/supabase) (third-party tracker)
- Organization billing rules:
  - "Supabase bills separately for each organization." Each organization has its own plan, payment method and invoices
  - You can't mix plans inside one organization
  - A paid plan applies to every project in its organization

  Source: [About billing](https://supabase.com/docs/guides/platform/billing-on-supabase)
- The 2 free projects are counted across every organization where you are Owner or Admin. Paused projects don't count toward that limit — [About billing](https://supabase.com/docs/guides/platform/billing-on-supabase)
- One tracker entry (2026-02-04) claims "a new plan was added." I found nothing official to support it, and the current pricing page lists only Free, Pro, Team and Enterprise — [CostBench](https://www.costbench.com/changelog/supabase-plan-added-2026-02/) (third-party; unverified)

### Inferences
- Surprises a small team can hit:
  - **Two Pro organizations means two $25 fees.** An agency running each client in its own organization pays the plan fee per client.
  - **Projects in a Pro organization are all paid.** Putting a hobby project there adds about $10/month of compute, with no free Nano.
  - **Add-ons are billed per project.** Custom domain, PITR and IPv4 each attach to one project.
  - **Compute isn't capped.** It keeps billing even with the spend cap on.
- A practical setup is one Pro organization holding production, with dev or staging kept in a separate Free organization.

### Gaps
- I couldn't verify the claimed February 2026 "new plan."

## 6. Upgrade triggers for this site (CMS, contact form, blog, image uploads, first-party analytics; hundreds to a few thousand visits a day)

### Takeaway
At this traffic, pausing is not the risk, because daily visits produce database activity. The Free limits most likely to bite are the **5 GB egress quota**, if images are served straight from Supabase Storage, and, over a year or more, **500 MB of database space** filled by the `page_views` table. The strongest reason to upgrade is not any limit. It's that Free has **no automatic backups** of CMS content and contact leads, and no recourse if Fair Use restrictions kick in.

### Cited Findings
- Free egress is 5 GB uncached plus 5 GB cached per month, shared across all services including Storage downloads and PostgREST responses — [Egress docs](https://supabase.com/docs/guides/platform/egress) and [Egress docs](https://supabase.com/docs/guides/platform/manage-your-usage/egress)
- Free storage is 1 GB and the Free database quota is 500 MB — [Supabase pricing](https://supabase.com/pricing)
- Going over a Free quota:
  - A notice, then a grace period
  - Then Fair Use restrictions that can include pausing projects, "Switching databases to read-only mode," and 402 responses
  - There is no second grace period
  - Restrictions lift at the next cycle or immediately on upgrade

  Source: [Billing FAQ](https://supabase.com/docs/guides/platform/billing-faq)
- The 500 MB quota doesn't itself trigger read-only mode; that happens at 95% disk use. Exceeding it can bring a Fair Use restriction based on average daily database size, and shrinking the database doesn't lift it right away — [Database size docs](https://supabase.com/docs/guides/platform/database-size)
- "A few user requests to the database each day" is usually enough to avoid pausing — [Project pausing docs](https://supabase.com/docs/guides/platform/free-project-pausing)
- Free has no automatic backups, and database backups never include Storage objects — [Backups docs](https://supabase.com/docs/guides/platform/backups)
- This repo's analytics table (`supabase/migrations/20261224020000_page_views.sql`) stores one row per page view with no retention or cleanup, plus an index on `created_at`. The admin reads aggregates through the `page_view_stats()` RPC rather than downloading raw rows (repository file, read 2026-12-24).
- Some independent commentators call Free fine for dev and staging, but recommend paid plans for production because of guaranteed uptime — [Medium guide](https://medium.com/@reliabledataengineering/making-the-most-of-supabases-free-tier-a-practical-guide-ef4817d84a26) (third-party opinion, not fetched in full)

### Inferences
These are my own estimates, not sourced figures.
- **Database growth from `page_views`.** I assumed roughly 120–150 bytes per row including tuple overhead and the `created_at` index. On that basis:
  - 1,000 views/day comes to about 45–55 MB/year
  - 5,000 views/day comes to about 220–270 MB/year
  - At a few thousand visits a day with several views each, the 500 MB quota could be reached in about 1–2 years

  Adding a retention job (deleting raw rows older than N months) or rolling up into daily aggregates would postpone this indefinitely.
- **Egress, the most likely first limit.** Suppose CMS and blog images are served straight from Supabase Storage URLs. At 1,000 visits/day and about 1 MB of uncached images per visit, that's about 30 GB/month, six times Free's 5 GB. If images go through an image optimizer or CDN that caches them (for example Next.js `next/image` on the host), Supabase egress shrinks to occasional origin fetches, which likely fits in 5 GB. API egress from text CMS rows, page-view inserts and contact inserts is tiny by comparison.
- **Storage.** 1 GB holds very roughly 2,000–5,000 web-optimized images, so it's unlikely to bind first for a small business site.
- **MAUs, Edge Functions and Realtime.** At this traffic these are irrelevant: admin logins use Auth.js with an `admin_users` table rather than Supabase Auth, and the public site makes no Realtime calls.
- **Pausing.** Not a practical risk while the site gets traffic and each visit inserts a `page_views` row. It *is* a risk for staging or preview projects nobody visits.
- **Concrete triggers to move to Pro ($25/month):**
  1. The site is the business's live lead channel, and contact submissions plus CMS content must survive operator error. Free has no backups. This alone justifies Pro.
  2. Monthly egress in the usage dashboard passes about 3–4 GB (around 70% of 5 GB), or images are served straight from Storage at any real traffic.
  3. Database size passes about 350 MB (around 70% of 500 MB), most likely from `page_views` growth.
  4. Any Fair Use warning or grace-period notice arrives. There is no second grace period, so upgrade then.
  5. You need more than 1 day of logs to debug, or want email support.
- **When to stay on Free:** pre-launch or staging, low traffic, images served through a caching layer, regular `supabase db dump` exports, and the `apps/web` fallback content makes a database outage non-fatal.
- **After upgrading:** leave the spend cap on at first. Consider PITR ($100/month) only if losing a day of contact leads would matter more than the cost; for most small sites, Pro's daily backups are enough.

### Gaps
- I found no independent, dated case studies of a small business site actually hitting a specific Free limit. The developer reports I found were either 404 pages (a dev.to article) or promotional keep-alive tool pages, so they weren't used.
- The row-size and egress estimates above are back-of-envelope figures. Real numbers should come from the project's Usage page in the Supabase dashboard.
