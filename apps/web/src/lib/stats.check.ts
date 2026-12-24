// Run: npx tsx apps/web/src/lib/stats.check.ts
import assert from "node:assert/strict";
import { statValue } from "./stats";

const data = {
  projects: [
    { kind: "product" as const, stack: ["Kotlin", "ML Kit"] },
    { kind: "client" as const, stack: ["Next.js", " kotlin "] },
    { stack: ["Next.js", ""] }, // no kind (pre-migration rows) counts as client work
  ],
  blogPosts: 3,
  year: 2026,
};
const s = (auto: string, value = "", since = "") => statValue({ label: "x", value, auto, since } as never, data);

assert.equal(s("none", "98%"), "98%", "off shows the typed value");
assert.equal(s("projects"), "3");
assert.equal(s("projects", "+"), "3+", "typed value becomes a suffix");
assert.equal(s("clientProjects"), "2");
assert.equal(s("products"), "1");
assert.equal(s("technologies"), "3", "deduplicated, case- and space-insensitive, blanks ignored");
assert.equal(s("blogPosts"), "3");
assert.equal(s("years", "+", "2021"), "5+");
assert.equal(s("years", "", "2026"), "1", "never shows 0 years");
assert.equal(s("years", "6", ""), "6", "no start year: falls back to the typed value");
assert.equal(s("years", "6", "20xx"), "6");
assert.equal(s("years", "6", "2099"), "6", "future year is ignored");
console.log("stats checks passed");
