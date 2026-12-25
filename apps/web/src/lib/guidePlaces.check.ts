// Run: npx tsx apps/web/src/lib/guidePlaces.check.ts
import assert from "node:assert/strict";
import { guidePlaces, isGuidePlace } from "./guidePlaces";

const places = guidePlaces({
  services: [{ title: "Web Development" }],
  projects: [{ title: "DocScan" }],
  posts: [{ slug: "x" }],
});
for (const p of ["/", "/about", "/services", "/portfolio", "/blog", "/contact", "/#process", "/#portfolio", "/portfolio/docscan", "/services/web-development", "/blog/x"]) {
  assert.ok(isGuidePlace(p, places), `allowed: ${p}`);
}
for (const p of ["/portfolio/nope", "https://evil.com", "//evil.com", "/admin", "/portfolio/docscan?x=1", ""]) {
  assert.equal(isGuidePlace(p, places), false, `refused: ${p}`);
}
// The estimator is a place only once it is live (priced).
assert.equal(isGuidePlace("/estimate", places), false, "estimator not live: not a place");
const live = guidePlaces({ services: [], projects: [], posts: [], estimate: true });
assert.ok(isGuidePlace("/estimate", live), "estimator live: a place");
console.log("guidePlaces checks passed");
