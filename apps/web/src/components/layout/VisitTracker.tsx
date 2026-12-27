"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { langOf, localPath, stripLang } from "@/lib/i18n";

function sameSite(referrer: string): boolean {
  try {
    return new URL(referrer).host === window.location.host;
  } catch {
    return false;
  }
}

/**
 * Sends one cookieless beacon per page view. Nothing identifying leaves the browser: just the path, and on landing,
 * the referrer and the campaign tag (?from=) — only that one parameter, never the rest of the query string.
 */
export function VisitTracker() {
  const raw = usePathname();
  // The address as the visitor sees it: never the internal /en prefix.
  const pathname = localPath(langOf(raw), stripLang(raw));
  const firstView = useRef(true);

  useEffect(() => {
    // Only a page load's first view can be a landing: client-side navigations keep the original document.referrer.
    // Settled before any early return, so "first" can't drift onto a later view.
    const isFirst = firstView.current;
    firstView.current = false;

    // Dev shares the production database, so local browsing would pollute the numbers.
    if (process.env.NODE_ENV !== "production") return;
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (nav.doNotTrack === "1" || nav.globalPrivacyControl) return;

    const referrer = isFirst ? document.referrer : "";
    const entry = isFirst && !sameSite(referrer);

    const from = entry ? new URLSearchParams(window.location.search).get("from") : null;
    const landing = from ? `${pathname}?from=${encodeURIComponent(from)}` : undefined;
    navigator.sendBeacon("/api/track", JSON.stringify({ path: pathname, referrer, entry, landing }));
  }, [pathname]);

  return null;
}
