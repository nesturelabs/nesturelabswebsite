// Self-check for canOptimize. Run: npx tsx apps/web/src/lib/images.check.ts
import assert from "node:assert/strict";
import { canOptimize } from "./images";

assert.equal(canOptimize("https://abc123.supabase.co/storage/v1/object/public/media/2026/12/x.jpg"), true);
assert.equal(canOptimize("/og-image.png"), true);
assert.equal(canOptimize("https://images.unsplash.com/photo.jpg"), false);
assert.equal(canOptimize("http://abc123.supabase.co/storage/v1/object/public/media/x.jpg"), false); // not https
assert.equal(canOptimize("https://abc123.supabase.co/storage/v1/object/sign/media/x.jpg"), false); // signed, not public
assert.equal(canOptimize("https://supabase.co.evil.com/storage/v1/object/public/x.jpg"), false);
assert.equal(canOptimize("https://evil.com/?q=.supabase.co/storage/v1/object/public/"), false);
assert.equal(canOptimize("//evil.com/x.jpg"), false);
assert.equal(canOptimize("not a url"), false);
assert.equal(canOptimize("data:image/gif;base64,R0lGOD"), false);

console.log("image checks: ok");
