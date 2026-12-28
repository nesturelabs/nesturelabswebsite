// Run: npx tsx apps/web/src/lib/readJson.check.ts
import assert from "node:assert/strict";
import { readJson } from "./readJson";

const post = (body: string) => new Request("http://x", { method: "POST", body });

async function main() {
  assert.deepEqual(await readJson(post('{"a":1}'), 100), { a: 1 });
  assert.equal(await readJson(post("not json"), 100), null);
  assert.equal(await readJson(post(""), 100), null);
  assert.equal(await readJson(new Request("http://x"), 100), null, "no body");
  // Oversized is refused before it is parsed: Zod would walk every element of a huge array.
  assert.equal(await readJson(post(JSON.stringify({ a: "x".repeat(200) })), 100), null);
  console.log("readJson checks passed");
}
void main();
