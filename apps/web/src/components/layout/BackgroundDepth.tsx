/**
 * Fixed, full-viewport ambient background: a faint PCB-grid plus a few slow
 * glow layers at different drift speeds, standing in for depth-of-field
 * planes. `position: fixed` means content scrolls over a static backdrop —
 * the parallax-depth read comes for free, no scroll listener needed.
 *
 * Stacking: z-[-2], one level behind MascotOverlay's z-index:-1 trace layer,
 * both behind all section content (which is unpositioned/z-index:auto) and
 * above the `html` element's own background color. See CLAUDE.md's mascot
 * section and `app/globals.css`'s "No body background" comment for why that
 * ordering exists. `pointer-events: none` and `aria-hidden` keep this purely
 * decorative — it never intercepts input or affects layout/reading order.
 * All motion is plain CSS `animation`, so the global
 * `@media (prefers-reduced-motion: reduce)` rule in globals.css already
 * freezes it — no separate reduced-motion handling needed here.
 */
export function BackgroundDepth() {
  return (
    <div aria-hidden className="nl-bg-depth pointer-events-none fixed inset-0 z-[-2] overflow-hidden">
      <div className="nl-bg-grid absolute inset-0" />
      <div className="nl-bg-glow-a absolute -left-[10%] top-[8%] h-[46vw] w-[46vw] max-h-[620px] max-w-[620px] rounded-full" />
      <div className="nl-bg-glow-b absolute -right-[14%] top-[38%] h-[52vw] w-[52vw] max-h-[680px] max-w-[680px] rounded-full" />
      <div className="nl-bg-glow-c absolute left-[18%] top-[72%] h-[38vw] w-[38vw] max-h-[520px] max-w-[520px] rounded-full" />
    </div>
  );
}
