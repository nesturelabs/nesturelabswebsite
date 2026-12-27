// Run: npx tsx apps/web/src/lib/i18n.check.ts
import assert from "node:assert/strict";
import { alternatesFor, asLang, langOf, localPath, stripLang } from "./i18n";

assert.equal(asLang("si"), "si");
assert.equal(asLang("en"), "en");
assert.equal(asLang("fr"), "en");

assert.equal(langOf("/si"), "si");
assert.equal(langOf("/si/about"), "si");
assert.equal(langOf("/sitemap"), "en", "only the whole segment counts");
assert.equal(langOf("/en/about"), "en");

// The server sees the rewritten /en path, the browser the clean one: both must give the same answer.
assert.equal(stripLang("/en"), "/");
assert.equal(stripLang("/en/about"), "/about");
assert.equal(stripLang("/about"), "/about");
assert.equal(stripLang("/si/portfolio/docscan"), "/portfolio/docscan");
assert.equal(stripLang("/english-course"), "/english-course");

assert.equal(localPath("en", "/about"), "/about");
assert.equal(localPath("si", "/about"), "/si/about");
assert.equal(localPath("si", "/"), "/si");
assert.equal(localPath("si", "/#faq"), "/si#faq");
assert.equal(localPath("si", "/si/about"), "/si/about", "never prefixed twice");
for (const href of ["#cta", "https://x.com/a", "mailto:a@b.c", "tel:+94", "//evil.com", "/admin", "/api/track", ""]) {
  assert.equal(localPath("si", href), href, `left alone: ${href}`);
}

assert.deepEqual(alternatesFor("en", "/about", false), { canonical: "/about" });
assert.deepEqual(alternatesFor("si", "/about", false), { canonical: "/about" }, "an untranslated /si page is a copy of the English one");
assert.deepEqual(alternatesFor("si", "/about", true), {
  canonical: "/si/about",
  languages: { en: "/about", si: "/si/about", "x-default": "/about" },
});
assert.equal(alternatesFor("en", "/", true).canonical, "/");

console.log("i18n checks passed");
