// Self-check for the CSV export. Run: npx tsx apps/admin/src/lib/csv.check.ts
import assert from "node:assert/strict";
import { toCsv } from "./csv";

const out = toCsv([
  ["name", "message"],
  ["Ann", 'She said "hi", then left'],
  ["Bob", "line one\nline two"],
  ["=HYPERLINK(\"http://evil\")", "+1 call me"],
  ["-2+3", "@SUM(A1)"],
]);

assert.ok(out.startsWith("\uFEFF"), "BOM for Excel");
const lines = out.slice(1).split("\r\n");
assert.equal(lines[0], '"name","message"');
assert.equal(lines[1], '"Ann","She said ""hi"", then left"');
assert.equal(lines[2], '"Bob","line one\nline two"'); // newline stays inside the quoted field
assert.equal(lines[3], `"'=HYPERLINK(""http://evil"")","'+1 call me"`);
assert.equal(lines[4], `"'-2+3","'@SUM(A1)"`);
assert.equal(out.endsWith("\r\n"), true);

console.log("csv checks: ok");
