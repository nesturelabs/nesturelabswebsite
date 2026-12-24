/**
 * Sliding-window rate limiting, keyed by client IP, for the public endpoints.
 *
 * shortcut: in-memory, so each server instance counts on its own and counts
 * reset on deploy — solid on one long-running server, best-effort across many
 * serverless instances. If abuse gets past it there, move this module onto a
 * shared store (Upstash Redis or a Postgres counter); callers won't change.
 *
 * IPs are held in memory only, for at most one window, and never written anywhere.
 */
export interface RateLimiter {
  /** Records a hit if allowed. `retryAfter` is in seconds and only meaningful when `ok` is false. */
  check(key: string, now?: number): { ok: boolean; retryAfter: number };
}

export function createRateLimiter({
  limit,
  windowMs,
  maxKeys = 10_000,
}: {
  limit: number;
  windowMs: number;
  maxKeys?: number;
}): RateLimiter {
  const hits = new Map<string, number[]>();

  function prune(now: number) {
    for (const [key, times] of hits) {
      if (times[times.length - 1] <= now - windowMs) hits.delete(key);
    }
    // Still over after dropping idle keys (an attacker rotating IPs): evict the oldest-touched.
    for (const key of hits.keys()) {
      if (hits.size <= maxKeys) break;
      hits.delete(key);
    }
  }

  return {
    check(key, now = Date.now()) {
      const recent = (hits.get(key) ?? []).filter((t) => t > now - windowMs);
      if (recent.length >= limit) {
        // A refused request isn't recorded, so retrying can't extend the block or grow this list.
        hits.set(key, recent);
        return { ok: false, retryAfter: Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000)) };
      }
      recent.push(now);
      hits.delete(key); // re-insert so Map order tracks recency for eviction
      hits.set(key, recent);
      if (hits.size > maxKeys) prune(now);
      return { ok: true, retryAfter: 0 };
    },
  };
}

/** The client's IP as reported by the host's proxy: Cloudflare, then a single-value proxy header, then the first X-Forwarded-For hop. */
export function clientIp(headers: Headers): string {
  return (
    headers.get("cf-connecting-ip")?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

/** The 429 the API routes send, with a Retry-After header. */
export function tooManyRequests(message: string, retryAfter: number): Response {
  return Response.json({ error: message }, { status: 429, headers: { "Retry-After": String(retryAfter) } });
}
