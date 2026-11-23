# Nesture Labs — Monorepo

SEO-optimized, animated Next.js marketing site with a Supabase-backed admin panel, built as a Turborepo monorepo — frontend and backend in one repository — and ready to deploy on Vercel.

## Structure

```
apps/
  web/      Public marketing site (Next.js 15 App Router, Tailwind v4, Framer Motion, AI chat widget)
  admin/    Content admin panel (Next.js 15, Auth.js credentials login)
packages/
  db/       Supabase data layer shared by both apps (typed queries + seed script)
  content/  Shared types, zod schemas and default/fallback content
  ui/       Shared UI primitives (Button, Input, Card, Badge) used by the admin forms
supabase/
  migrations/  Database schema, row-level security and grants, as versioned SQL
  config.toml  Supabase CLI project config
design/     Original design handoff files (reference only, not built)
```

Both apps talk to the **same Supabase project** through `@nesturelabs/db`, at two privilege levels:

| Import | Key | Used by | Can do |
|---|---|---|---|
| `@nesturelabs/db` | publishable (`sb_publishable_…`) | `apps/web` | Read published content, submit the contact form — enforced by RLS |
| `@nesturelabs/db/admin` | secret (`sb_secret_…`) | `apps/admin` (server only) | Everything — bypasses RLS, gated by the admin login |

The admin app edits:
- Site content singleton (hero copy, services, why-us cards, process steps, tech stack, stats, CTA, company info) — `site_settings`
- Portfolio projects — `projects`
- Testimonials — `testimonials`
- FAQ — `faq_items`
- Contact form submissions — `contact_submissions`

Admin logins live in `admin_users` (bcrypt hashes, no RLS policies — only the secret key can read it).

The public site falls back to the static defaults in `packages/content/src/default-content.ts` whenever Supabase is unset or unreachable, so `apps/web` always builds and renders — even before the backend exists.

## Local setup

```bash
npm install

# 1. Env files (copy the examples, then fill in your Supabase project's values
#    from Supabase dashboard → Project Settings → API)
cp apps/web/.env.example apps/web/.env.local          # SUPABASE_URL + publishable key
cp apps/admin/.env.example apps/admin/.env.local      # SUPABASE_URL + secret key + AUTH_SECRET
cp packages/db/.env.example packages/db/.env.local    # SUPABASE_URL + secret key + first admin login

# 2. Create the schema — either paste supabase/migrations/*.sql into the
#    dashboard's SQL editor, or link the CLI once and push:
npx supabase login      # once per machine (opens the browser)
npm run db:link          # pick the project; asks for its database password
npm run db:push

# 3. Seed the first admin login + starter content (safe to re-run)
npm run db:seed

npm run dev:web          # http://localhost:3000
npm run dev:admin        # http://localhost:3001 (set PORT or pass -p)
```

There is no default admin password: set `ADMIN_EMAIL` / `ADMIN_PASSWORD` (12+ characters) in `packages/db/.env.local` before seeding. Re-running `npm run db:seed` with a new `ADMIN_PASSWORD` resets that admin's password.

## Backend (Supabase)

- **Schema changes** are new files in `supabase/migrations/` (never edit an applied one). Apply with `npm run db:push`, then run `npm run db:types` to regenerate `packages/db/src/database.types.ts` and update the camelCase mappers in `packages/db/src/records.ts`.
- **Every table gets RLS** plus explicit grants in its migration. The publishable key is only granted what the public site needs; anything else goes through the secret key in the admin app.
- **Never** put the secret key in `apps/web`, in a `NEXT_PUBLIC_*` variable, or in client code.

## SEO

- Per-page `generateMetadata` with title templates, OpenGraph/Twitter cards, canonical URL
- `app/sitemap.ts` and `app/robots.ts` (served at `/sitemap.xml` and `/robots.txt`)
- JSON-LD `Organization` structured data in the root layout
- `next/font` self-hosted Google Fonts (Poppins, Inter, JetBrains Mono) — no font request waterfall
- Semantic headings, `next/image` for project artwork, animated content still server-rendered (text is in the initial HTML; Framer Motion only animates opacity/transform on top of it)

Replace `/apps/web/public/og-image.png` (1200×630) with a real share image before launch, and set `NEXT_PUBLIC_SITE_URL` to the production domain.

## Deploying to Vercel

Create **two** Vercel projects from this one repository:

| Project | Root Directory | Env vars |
|---|---|---|
| `nesturelabs-web` | `apps/web` | `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `ANTHROPIC_API_KEY` |
| `nesturelabs-admin` | `apps/admin` | `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `AUTH_SECRET`, `NEXTAUTH_URL` |

Vercel auto-detects the npm workspaces + `turbo.json` at the repo root and runs the install/build for the selected app's dependency graph — no custom install/build command needed. Point `nesturelabs-admin` at a subdomain (e.g. `admin.nesturelabs.com`) and keep it out of search engines (already set via `robots: { index: false }` in its metadata, and it requires login via middleware).

The public homepage re-renders at most once a minute (`revalidate = 60`), so admin edits reach the live site within a minute without a redeploy.

## Scripts

- `npm run dev` — run both apps via Turborepo
- `npm run build` — build both apps
- `npm run lint` / `npm run typecheck` — across all workspaces
- `npm run db:link` / `db:push` / `db:types` — Supabase CLI: link the project, apply migrations, regenerate types
- `npm run db:seed` — first admin login + starter content
