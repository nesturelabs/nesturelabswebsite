// Run: npx tsx packages/content/src/translations.check.ts
import assert from "node:assert/strict";
import { defaultSiteContent } from "./default-content";
import { siteContentSchema } from "./types";
import { hasSinhala, localize, mergeTranslations, serviceSlug, translatableStrings, translationRows } from "./translations";

const base = structuredClone(defaultSiteContent);
const paths = translatableStrings(base).map((s) => s.path);

// Copy is translatable; identifiers, links, contact details, prices and tech names are not.
for (const p of ["hero.headline", "hero.typedWords.0", "services.0.title", "nav.links.0.label", "seo.home.title", "company.tagline", "chatSpider.greeting", "estimator.projectTypes.0.name"]) {
  assert.ok(paths.includes(p), `translatable: ${p}`);
}
for (const p of ["nav.links.0.href", "services.0.icon", "services.0.index", "company.name", "company.email", "company.whatsapp", "company.social.linkedin", "techStack.0.label", "booking.url", "estimator.currency", "estimator.timelines.0.multiplier", "chatSpider.enabled", "leadEmails.autoReplyBody"]) {
  assert.ok(!paths.includes(p), `not translatable: ${p}`);
}
assert.ok(!paths.some((p) => p.startsWith("translations")), "the translations themselves are not translatable");

// Content saved before this feature still parses, with no translations.
const old = structuredClone(base) as Record<string, unknown>;
delete old.translations;
assert.deepEqual(siteContentSchema.parse(old).translations, { si: {} });
assert.equal(hasSinhala(base), false);

const content = structuredClone(base);
content.translations.si = {
  "hero.headline": { en: content.hero.headline, si: "අපි හදනවා" },
  "services.0.title": { en: content.services[0].title, si: "වෙබ් සංවර්ධනය" },
  "hero.subcopy": { en: "something older", si: "පරණ" },
  "company.email": { en: content.company.email, si: "hack@example.com" },
  "no.such.path": { en: "x", si: "y" },
};
const si = localize(content, "si");
assert.equal(si.hero.headline, "අපි හදනවා", "a fresh translation is applied");
assert.equal(si.hero.subcopy, content.hero.subcopy, "an outdated one shows English");
assert.equal(si.company.email, content.company.email, "a non-translatable path is never overwritten");
assert.equal(si.services[0].title, "වෙබ් සංවර්ධනය");
assert.equal(serviceSlug(si.services[0]), "web-development", "service URLs stay English");
assert.equal(serviceSlug(base.services[0]), "web-development");
assert.equal(content.hero.headline, base.hero.headline, "the input is not changed");
assert.equal(localize(content, "en"), content, "English is the content itself");
assert.equal(hasSinhala(content), true);

const rows = translationRows(content);
assert.equal(rows.find((r) => r.path === "hero.headline")?.status, "ok");
assert.equal(rows.find((r) => r.path === "hero.subcopy")?.status, "outdated");
assert.equal(rows.find((r) => r.path === "hero.eyebrow")?.status, "missing");

const merged = mergeTranslations(content, [
  { path: "hero.eyebrow", en: content.hero.eyebrow, si: "  නව  " },
  { path: "hero.headline", en: content.hero.headline, si: "" },
  { path: "no.such.path", en: "x", si: "y" },
]);
assert.deepEqual(merged.si["hero.eyebrow"], { en: content.hero.eyebrow, si: "නව" });
assert.equal(merged.si["hero.headline"], undefined, "blank removes it");
assert.equal(merged.si["no.such.path"], undefined, "unknown paths are dropped");
assert.ok(merged.si["services.0.title"], "untouched entries stay");

console.log("translation checks passed");
