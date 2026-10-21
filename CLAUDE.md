# Nesture Labs site — notes for Claude

Turborepo monorepo: `apps/web` (public site), `apps/admin` (CMS), `packages/db` (Prisma), `packages/content` (shared types + static fallback content), `packages/ui` (shared form primitives).

- `apps/web` must always build and render even with no `DATABASE_URL` — data fetchers in `apps/web/src/lib/data.ts` catch Prisma errors and fall back to `packages/content/src/default-content.ts`. Keep that fallback in sync with the DB schema shape.
- Both apps import the same `@nesturelabs/db` Prisma client; schema lives at `packages/db/prisma/schema.prisma`. After editing it, run `npm run db:generate` then `npm run db:push`.
- `apps/admin` uses Auth.js v5 (`next-auth@beta`) with a Credentials provider. `auth.config.ts` (edge-safe, no providers) is used by `middleware.ts`; `auth.ts` (full config with bcrypt/Prisma) is used everywhere else. Don't import `auth.ts` from `middleware.ts` — it drags Node-only deps into the Edge bundle.
- Design reference files live in `design/` (the original `.dc.html` exports) — not built directly; the homepage sections in `apps/web/src/components/sections` are a from-scratch React/Tailwind/Framer Motion port of that visual language (dark theme, red accent, scroll reveals), not a 1:1 port of the handwritten SVG "spider rig" animation in the original files.
- Package manager is npm (workspaces), not pnpm/yarn — this machine doesn't have pnpm installed.
