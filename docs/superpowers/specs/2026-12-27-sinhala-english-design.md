# Sinhala / English toggle — design

## Intent

Visitors in Sri Lanka can read the site in Sinhala. The owner gets the Sinhala text drafted by AI, reviews it in the admin and saves it. English stays the default and is never broken by a missing or outdated translation.

## Decided by the user (2026-12-27)

- **Scope: site copy only.** Every string from Site Content (hero, pillars, sections, services, why-us, process, stats labels, CTA, nav, footer, SEO, FAQ fallback copy, estimator/apps/newsletter labels…). Blog posts, case studies, project records and the FAQ table stay English.
- **Translation: AI draft + human check.** An admin "Translate with AI" fills Sinhala drafts; nothing is live until the owner saves.
- **URLs: `/si/...`.** `nesturelabs.com/si/services`; English stays at `/services`. hreflang links both ways.

## Goals / non-goals / anti-goals

- Goals: every Site Content string can have a Sinhala version; `/si` pages render it; a header toggle switches language on the same page; Google sees both (hreflang, sitemap).
- Non-goals: translating records (blog, case studies, projects, FAQ table), the legal pages (Privacy/Terms are hard-coded English and pending legal review), the AI chat (Claude answers in the language the visitor writes), hard-coded UI strings outside Site Content (they stay English; moving them into Site Content is separate work).
- Anti-goals: an English page that breaks or changes because of translation work; a stale Sinhala string shown after the English one changed (e.g. a new phone number or price); the web key gaining any new write.

## Approaches considered

**Routing**
1. *Chosen:* move the pages under `app/[lang]/` (`lang` ∈ `en`,`si`, `dynamicParams = false`) and let `next.config` rewrite every non-`/si` page path to `/en/...` internally; `/en/...` itself redirects to the clean URL. Pages stay statically generated / ISR exactly as today, and each page knows its language from `params`.
2. Middleware rewrite + request header: no file moves, but reading the header makes every page dynamic (loses ISR caching and the 3 s DB fallback benefits).
3. Cookie toggle: rejected by the user (not indexable).

**Storing translations**
1. *Chosen:* a flat map in the same Site Content JSON: `translations.si = { "<path>": { en: "<English it was made from>", si: "<Sinhala>" } }`, e.g. `"services.2.title"`. A translation is used only while its `en` still equals the current English at that path; otherwise the page shows English and the admin marks it "outdated". Saved through `saveSiteContent()`, so history/undo covers it. No migration.
2. A full second SiteContent copy in Sinhala: drifts whenever a list item is added/reordered, and stale strings can't be detected.
3. A new table: needs a migration plus degrade path, for no gain.

## Design

**Content (`packages/content`)**
- `translations: { si: Record<string, { en: string; si: string }> }` added to `siteContentSchema` with `.default({ si: {} })`; not in the admin's `SECTIONS`, so the general editor never shows it.
- `translatableStrings(content) → { path, text }[]`: every non-empty string leaf except a denylist (URLs/hrefs/links, emails, phone/whatsapp, icons, ids/keys, `auto`, numbers/prices/currency, `since`, booking URL, the company name, social links) and values that look like a URL, path, `#`, or number. Self-checked.
- `localize(content, "si") → SiteContent`: deep copy with each fresh translation applied; `"en"` returns the content unchanged. Self-checked (fresh applied, stale ignored, unknown path ignored, non-translatable path never overwritten).

**Web (`apps/web`)**
- Routes move under `app/[lang]/` (homepage, about, services(+slug), portfolio(+slug), blog(+slug), apps, contact, book, estimate, privacy, terms, testimonial). `app/api`, `sitemap.ts`, `robots.ts` stay at the root. A catch-all `app/[lang]/[...rest]/page.tsx` calls `notFound()` so unknown URLs still get the branded 404.
- `getContent(lang)` = `localize(getSiteContent(), lang)`; every page/section reads content through it.
- `LangProvider` (client context) set in `[lang]/layout.tsx`; `LocalLink` / `localPath(lang, href)` prefixes internal paths with `/si` on Sinhala pages. All ~20 hard-coded internal links and the content-driven links (nav, footer, CTA, estimator, apps) go through it. External, `#`, `mailto:`, `tel:` and `/admin` links are untouched.
- `<html lang>`: the root layout keeps `<html>`; on `/si` a tiny client effect sets `lang="si"` (plus the server-rendered `lang` attribute on the page wrapper).
- Font: Noto Sans Sinhala via `next/font`, appended to every font stack so Latin keeps Poppins/Inter and Sinhala glyphs fall back to it.
- Header toggle: "සිං" / "EN" link to the same page in the other language.
- SEO: `alternates.languages` (`en`, `si`, `x-default` → English) and a `/si` canonical on site-copy pages; blog posts and case studies on `/si` keep their English canonical (their text is English). Sitemap lists both languages for site-copy pages. While `translations.si` is empty, `/si` pages are `noindex` and left out of the sitemap, so Google never indexes an all-English copy.
- Robot spider: homepage detection treats `/si` like `/`; guide navigation keeps the current language prefix. Page hints key on the full path (unchanged behaviour). VisitTracker records `/si/...` paths as they are (analytics can tell languages apart).

**Admin (`apps/admin`)**
- New page **Sinhala** (sidebar): a table of every translatable string — English, Sinhala (editable), status (missing / outdated / ok). Filters: missing, outdated, all.
- **Translate with AI**: translates missing + outdated strings in batches (Claude via structured output; brand/tech terms kept in English, placeholders like `{title}` preserved, natural Sinhala). Fills the inputs; **Save** stores them through `saveSiteContent()`. Same key/refusal/error handling as the AI writer; never throws.

## Left to the builder

- Exact denylist entries once the full content tree is listed; batch size for AI translation (fits comfortably in one structured response).
- Visual placement of the toggle on mobile.

## Rollout

Ships with an empty `translations.si`: `/si` pages show English until the owner translates and saves, so nothing visible changes for English visitors. No migration.
