// Run: npx tsx apps/web/src/lib/estimate.check.ts
import assert from "node:assert/strict";
import { estimateRange, estimatorReady, formatMoney, parsePrice } from "./estimate";

const config = {
  currency: "LKR",
  projectTypes: [
    { name: "Website", min: "150,000", max: "300000" },
    { name: "Mobile app", min: "", max: "" }, // not priced yet: not offered
  ],
  features: [
    { name: "Admin panel", min: "50000", max: "80000" },
    { name: "Payments", min: "40000", max: "60000" },
    { name: "Unpriced", min: "abc", max: "" },
  ],
  timelines: [
    { name: "Standard", multiplier: "1" },
    { name: "Fast", multiplier: "1.25" },
  ],
};

assert.equal(parsePrice("150,000"), 150000);
assert.equal(parsePrice(" 2 500 "), 2500);
assert.equal(parsePrice(""), null);
assert.equal(parsePrice("abc"), null);
assert.equal(parsePrice("-5"), null, "no negative prices");

assert.equal(estimatorReady(config), true, "one priced project type is enough");
assert.equal(estimatorReady({ ...config, projectTypes: [{ name: "Website", min: "", max: "" }] }), false, "nothing priced: hidden");

// Base + features, then the timeline multiplier, rounded to a clean figure.
assert.deepEqual(estimateRange({ type: 0, features: [0, 1], timeline: 0 }, config), { min: 240000, max: 440000 });
assert.deepEqual(estimateRange({ type: 0, features: [0], timeline: 1 }, config), { min: 250000, max: 475000 });
// Unknown or unpriced choices are ignored, never trusted from the browser.
assert.deepEqual(estimateRange({ type: 0, features: [2, 99, -1], timeline: 0 }, config), { min: 150000, max: 300000 });
assert.equal(estimateRange({ type: 1, features: [], timeline: 0 }, config), null, "unpriced type");
assert.equal(estimateRange({ type: 5, features: [], timeline: 0 }, config), null, "missing type");
// A max below the min is treated as the min (admin typo), so the range never runs backwards.
assert.deepEqual(estimateRange({ type: 0, features: [], timeline: 0 }, { ...config, projectTypes: [{ name: "W", min: "300000", max: "100000" }] }), { min: 300000, max: 300000 });
// A bad multiplier falls back to 1.
assert.deepEqual(estimateRange({ type: 0, features: [], timeline: 0 }, { ...config, timelines: [{ name: "X", multiplier: "fast" }] }), { min: 150000, max: 300000 });

assert.match(formatMoney(240000, "LKR"), /240,000/);
assert.match(formatMoney(1500, "usd"), /1,500/, "bad currency code still formats");

console.log("estimate checks passed");
