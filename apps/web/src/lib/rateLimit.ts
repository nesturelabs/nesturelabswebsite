// The limiter itself lives in packages/content: the admin login uses it too.
export { clientIp, createRateLimiter, type RateLimiter } from "@nesturelabs/content";

/** The 429 the API routes send, with a Retry-After header. */
export function tooManyRequests(message: string, retryAfter: number): Response {
  return Response.json({ error: message }, { status: 429, headers: { "Retry-After": String(retryAfter) } });
}
