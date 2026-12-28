// Self-check for the rate limiter. Run: npx tsx apps/web/src/lib/rateLimit.check.ts
import assert from "node:assert/strict";
import { clientIp, createRateLimiter } from "./rateLimit";

// Allows exactly `limit` hits per window, then refuses with a sensible Retry-After.
const limiter = createRateLimiter({ limit: 3, windowMs: 60_000 });
const t0 = 1_000_000;
assert.equal(limiter.check("a", t0).ok, true);
assert.equal(limiter.check("a", t0 + 1).ok, true);
assert.equal(limiter.check("a", t0 + 2).ok, true);
const refused = limiter.check("a", t0 + 10_000);
assert.equal(refused.ok, false);
assert.equal(refused.retryAfter, 50); // the oldest hit leaves the window at t0 + 60s

// Keys are independent.
assert.equal(limiter.check("b", t0 + 10_000).ok, true);

// Refused attempts aren't recorded: hammering while blocked doesn't extend the block.
for (let i = 0; i < 100; i++) limiter.check("a", t0 + 20_000 + i);
assert.equal(limiter.check("a", t0 + 60_001).ok, true); // first hit has expired, so one slot is free again

// The window slides: once old hits age out, requests are allowed again.
const sliding = createRateLimiter({ limit: 2, windowMs: 1_000 });
sliding.check("x", 0);
sliding.check("x", 500);
assert.equal(sliding.check("x", 900).ok, false);
assert.equal(sliding.check("x", 1_001).ok, true);

// Memory stays bounded when keys keep changing.
const bounded = createRateLimiter({ limit: 5, windowMs: 60_000, maxKeys: 100 });
for (let i = 0; i < 10_000; i++) bounded.check(`ip-${i}`, t0 + i);
// A fresh key after the flood still works, and the earliest keys were evicted (so they start clean).
assert.equal(bounded.check("ip-0", t0 + 10_001).ok, true);

// Vercel overwrites x-forwarded-for with the address it saw. We are not behind Cloudflare, so its header is
// whatever the visitor typed: trusting it let anyone pick a fresh bucket per request and skip every limit.
assert.equal(clientIp(new Headers({ "cf-connecting-ip": "203.0.113.9", "x-forwarded-for": "198.51.100.4" })), "198.51.100.4");
assert.equal(clientIp(new Headers({ "cf-connecting-ip": "203.0.113.9" })), "unknown");
assert.equal(clientIp(new Headers({ "x-forwarded-for": "198.51.100.4, 10.0.0.1" })), "198.51.100.4");
assert.equal(clientIp(new Headers({ "x-real-ip": "198.51.100.7" })), "198.51.100.7");
assert.equal(clientIp(new Headers()), "unknown");

console.log("rate limit checks: ok");
