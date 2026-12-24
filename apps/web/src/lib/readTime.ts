/** "6 min read", from a post body at ~200 words a minute; never less than a minute. */
export function readTime(body: string): string {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}
