const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function seg(p: number, a: number, b: number) {
  return clamp01((p - a) / (b - a));
}

/**
 * Crossfade fraction (0 = the walking rig owns the page, 1 = the footer
 * perch has it) for the last stretch of scroll. Rule 6: "the last 600px of
 * scroll has no new motion" — so this only ever fades opacity, it never
 * changes the rig's position or gait. Shared by SpiderRig (fades itself
 * out) and FooterPerch (fades itself in) so the two can't disagree.
 */
export function footerHandoverFraction(scrollY: number): number {
  const doc = document.documentElement;
  const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
  return seg(scrollY, maxScroll - 480, maxScroll - 60);
}
