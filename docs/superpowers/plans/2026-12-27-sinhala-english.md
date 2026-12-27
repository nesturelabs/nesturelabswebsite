# Sinhala / English toggle — implementation plan

**Goal:** `/si/...` renders the site copy in Sinhala; the admin drafts it with AI, the owner checks and saves.

**Spec:** `docs/superpowers/specs/2026-12-27-sinhala-english-design.md`

**Execution:** native, on `feat/sinhala`, one commit per task. No merge or push without approval.

## Rulings (where this differs from the spec)

- The root layout lives at `app/[lang]/layout.tsx`, so `<html lang>` is server-rendered; no client effect.
- No `LangProvider`: client code reads the language from `usePathname()` (same answer on server and client).
- The toggle is hidden while there are no translations, so nothing changes for English visitors.
- No `dynamicParams = false` on `[lang]`: it would also stop new blog posts rendering on demand. The rewrites only ever produce `en` or `si`.
- `leadEmails` and `techStack.*.label` are not translatable (never shown translated / used to pick logos).
- Service URLs stay English: `localize` records each service's English `slug`.
- A Site Content save keeps the stored translations, so a stale editor tab can't wipe them.

## Task 1: content (`packages/content`)

Files: `src/translations.ts` (+ `translations.check.ts`), `src/types.ts`, `src/index.ts`.

- `translations: { si: Record<path, { en, si }> }`, default empty; `serviceSchema.slug` optional.
- `translatableStrings(content): { path, text }[]`
- `localize(content, "en" | "si"): SiteContent`
- `hasSinhala(content): boolean`
- `translationRows(content): { path, en, si, status: "missing" | "outdated" | "ok" }[]`
- `mergeTranslations(content, edits: { path, en, si }[]): SiteContent["translations"]` (unknown paths dropped, blank removes).

## Task 2: web path helpers

Files: `apps/web/src/lib/i18n.ts` (+ `i18n.check.ts`), `components/robospider/guide.ts` (+ check).

- `Lang`, `asLang`, `langOf(pathname)`, `stripLang(pathname)`, `localPath(lang, href)`, `alternatesFor(lang, path, translated)`.
- `guideTarget(place, highlight?, lang = "en")` localises `path` and the project-link selector.

## Task 3: web routing and pages

- Move every page (and `layout.tsx`, `not-found.tsx`) under `app/[lang]/`; add `[lang]/[...rest]/page.tsx`.
- `next.config.ts`: afterFiles rewrites to `/en`, redirects away from `/en`.
- `getContent(lang)` in `lib/data.ts`; `components/ui/LocalLink.tsx` for every internal link; `redirect()`s localised.
- Header language link, Noto Sans Sinhala, grapheme-safe `TypingWord`, robot spider home detection and guide.
- SEO: `pageMetadata(lang, page)`, `noindex` on `/si` while untranslated, sitemap, robots.

Verify: `npm run typecheck`, `npm run lint`, `next build`, then curl: `/`, `/si`, `/about`, `/si/services/web-development`, `/en/about` (308), `/nope` and `/si/nope` (404), `/sitemap.xml`.

## Task 4: admin

- `lib/translate.ts` (+ check): `batches(items)`, `translationPrompt(items)`, `acceptTranslations(items, output)` (keeps `{placeholders}`).
- `lib/translator.ts`: Claude, same model/fallback/error handling as `aiWriter.ts`; never throws.
- Actions `translateBatch`, `saveTranslations`; `updateSiteSettings` keeps stored translations.
- `(dashboard)/sinhala/page.tsx` + `components/TranslationsForm.tsx`; sidebar link.

## Task 5: docs and verification

CLAUDE.md section; visual check of `/si` with temporary sample translations (never written to the database).

## Review focus

- English page text or URLs change because of translation work.
- A Sinhala string outlives the English it came from.
- A translated string used as an identifier (slug, logo, category).
- An internal link on `/si` that drops back to English.
- Hydration mismatch from the rewritten pathname.
