# Nesture Labs — Monorepo

SEO-optimized, animated Next.js marketing site with a database-backed admin panel, built as a Turborepo monorepo and ready to deploy on Vercel.

## Structure

```
apps/
  web/      Public marketing site (Next.js 15 App Router, Tailwind v4, Framer Motion)
  admin/    Content admin panel (Next.js 15, Auth.js credentials login)
packages/
  db/       Prisma schema + client, shared by both apps
  content/  Shared types, zod schemas and default/fallback content
  ui/       Shared UI primitives (Button, Input, Card, Badge) used by the admin forms
design/     Original design handoff files (reference only, not built)
```

Both apps read/write the **same Postgres database** through `@nesturelabs/db`. The admin app edits:
- Site content singleton (hero copy, services, why-us cards, process steps, tech stack, stats, CTA, company info) — `SiteSettings`
- Portfolio projects — `Project`
- Testimonials — `Testimonial`
- FAQ — `FaqItem`
- Contact form submissions — `ContactSubmission`

The public site falls back to the static defaults in `packages/content/src/default-content.ts` whenever the database is unset or unreachable, so `apps/web` always builds and renders — even before you provision a database.

## Local setup

```bash
npm install

# 1. Provision a Postgres database (see "Database" below) and set DATABASE_URL
#    in packages/db/.env (copy from packages/db/.env.example)

npm run db:generate      # generate the Prisma client
npm run db:push          # create tables from prisma/schema.prisma
npm run db:seed          # seed an admin user + starter content

# 2. Copy env files
cp apps/web/.env.example apps/web/.env.local
cp apps/admin/.env.example apps/admin/.env.local
# fill in DATABASE_URL (same DB) and AUTH_SECRET for admin

npm run dev:web          # http://localhost:3000
npm run dev:admin        # http://localhost:3001 (set PORT or pass -p)
```

Default seeded admin login is `admin@nesturelabs.com` / `ChangeMe123!` unless you set `ADMIN_EMAIL` / `ADMIN_PASSWORD` before seeding — **change the password immediately** by re-running the seed with new env values, or add a "change password" flow before going live.

## Database

Any Postgres works. For Vercel deploys, the simplest options are:
- **Neon** (https://neon.tech) — free tier, works great with Vercel
- **Vercel Postgres** (powered by Neon) — provision directly from the Vercel dashboard

Copy the pooled connection string into `DATABASE_URL` for both apps (and into `packages/db/.env` for local `prisma` CLI commands).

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
| `nesturelabs-web` | `apps/web` | `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL` |
| `nesturelabs-admin` | `apps/admin` | `DATABASE_URL`, `AUTH_SECRET`, `NEXTAUTH_URL` |

Vercel auto-detects the npm workspaces + `turbo.json` at the repo root and runs the install/build for the selected app's dependency graph — no custom install/build command needed. Point `nesturelabs-admin` at a subdomain (e.g. `admin.nesturelabs.com`) and keep it out of search engines (already set via `robots: { index: false }` in its metadata, and it requires login via middleware).

Run `npm run db:push` and `npm run db:seed` once (locally, or via a one-off script) against the production `DATABASE_URL` before the first deploy so the admin login and starter content exist.

## Scripts

- `npm run dev` — run both apps via Turborepo
- `npm run build` — build both apps
- `npm run lint` / `npm run typecheck` — across all workspaces
- `npm run db:generate` / `db:push` / `db:seed` / `db:studio` (`npm run studio --workspace=@nesturelabs/db`)
