// Run: npx tsx apps/web/src/components/robospider/guide.check.ts
import assert from "node:assert/strict";
import { guideTarget } from "./guide";

assert.deepEqual(guideTarget("/portfolio", "docscan"), { path: "/portfolio", hash: null, selector: 'a[href="/portfolio/docscan"]' });
assert.deepEqual(guideTarget("/#process"), { path: "/", hash: "process", selector: "#process" });
assert.deepEqual(guideTarget("/about"), { path: "/about", hash: null, selector: "h1" });
assert.deepEqual(guideTarget("/portfolio/docscan"), { path: "/portfolio/docscan", hash: null, selector: "h1" });

// Only this site's own paths, and slugs that can't break out of the selector.
for (const bad of ["//evil.com", "https://x.com", "javascript:alert(1)", "portfolio", "", "/a b"]) {
  assert.equal(guideTarget(bad), null, `refused: ${bad}`);
}
assert.equal(guideTarget("/portfolio", 'a"]'), null, "selector-breaking slug");
assert.equal(guideTarget("/#a b"), null, "odd hash");

console.log("guide checks passed");

// On the Sinhala site the robot stays in Sinhala.
assert.deepEqual(guideTarget("/portfolio", "docscan", "si"), { path: "/si/portfolio", hash: null, selector: 'a[href="/si/portfolio/docscan"]' });
assert.deepEqual(guideTarget("/#process", undefined, "si"), { path: "/si", hash: "process", selector: "#process" });
console.log("guide language checks passed");
