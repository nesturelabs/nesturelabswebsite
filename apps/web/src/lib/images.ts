/**
 * Whether next/image may optimise this URL. Must match images.remotePatterns in
 * next.config.ts: our own files and Supabase Storage's public URLs only. Anything
 * else an editor pastes renders as a plain <img> — next/image throws in dev and
 * 400s in production on hosts the config doesn't allow.
 */
export function canOptimize(src: string): boolean {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const url = new URL(src);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".supabase.co") &&
      url.pathname.startsWith("/storage/v1/object/public/")
    );
  } catch {
    return false;
  }
}
