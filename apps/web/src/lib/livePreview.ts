import "server-only";
import { framingAllowed } from "@/lib/framing";

/** True when `url` (https only) answers and allows being framed. Checked at most daily per URL. */
export async function canPreview(url: string | null | undefined): Promise<boolean> {
  if (!url?.startsWith("https://")) return false;
  try {
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(4000), next: { revalidate: 86_400 } });
    await res.body?.cancel();
    return res.ok && framingAllowed(res.headers);
  } catch {
    return false;
  }
}
