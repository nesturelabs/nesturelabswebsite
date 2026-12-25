// Run: npx tsx packages/content/src/apps.check.ts
import assert from "node:assert/strict";
import { isAppSlug, MAX_SCREENSHOTS, parseScreenshots, storeLink } from "./apps";

// Store links: https only, so an editor's paste can't become a javascript: or http: link.
assert.equal(storeLink("https://play.google.com/store/apps/details?id=lk.nesture.app"), "https://play.google.com/store/apps/details?id=lk.nesture.app");
assert.equal(storeLink("  https://apps.apple.com/app/id1  "), "https://apps.apple.com/app/id1");
for (const bad of ["", "   ", null, undefined, "#", "http://play.google.com/x", "javascript:alert(1)", "play.google.com/x", "https://"]) {
  assert.equal(storeLink(bad), null, `refuses ${String(bad)}`);
}

// Screenshots: one per line, blanks skipped, https URLs or our own /paths.
assert.deepEqual(parseScreenshots("https://x.supabase.co/a.png\n\n  /apps/b.png  \r\n"), { ok: true, value: ["https://x.supabase.co/a.png", "/apps/b.png"] });
assert.deepEqual(parseScreenshots(""), { ok: true, value: [] });
assert.equal(parseScreenshots("http://x.com/a.png").ok, false, "http refused");
assert.equal(parseScreenshots("//evil.com/a.png").ok, false, "protocol-relative refused");
assert.equal(parseScreenshots("javascript:alert(1)").ok, false);
assert.equal(parseScreenshots("a.png").ok, false, "bare name refused");
assert.equal(parseScreenshots(`https://x.co/${"a".repeat(600)}.png`).ok, false, "too long");
const many = (n: number) => Array.from({ length: n }, (_, i) => `/s${i}.png`).join("\n");
assert.equal(parseScreenshots(many(MAX_SCREENSHOTS)).ok, true, "at the limit");
assert.equal(parseScreenshots(many(MAX_SCREENSHOTS + 1)).ok, false, "over the limit");

// Waitlist app ids are case-study slugs.
assert.equal(isAppSlug("docscan-pro"), true);
for (const bad of ["", "DocScan", "a b", "a/b", "x".repeat(81), "../x"]) assert.equal(isAppSlug(bad), false, `bad slug ${bad}`);

console.log("apps checks passed");
