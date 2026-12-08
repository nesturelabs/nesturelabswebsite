import type { MascotPath, PathPoint } from "./path";

export interface Trace extends MascotPath {
  /** Cumulative length at each vertex. */
  cum: number[];
  /** SVG `d` attribute. */
  d: string;
}

/**
 * An orthogonal (PCB-style) polyline mapped to scroll. Vertical runs track
 * document y 1:1; each horizontal run is given its own scroll window centred
 * on its y, so it draws progressively instead of snapping across at once.
 * `dAtY` therefore maps a scroll playhead (document y) to drawn length.
 *
 * `introPointCount` is how many of the leading `raw` points belong to the
 * spider's intro walk-in (not scroll-gated, driven by its own timer in
 * MascotOverlay) rather than the trunk proper — see the reveal-compression
 * block below for why this needs to be tracked separately.
 */
export function buildTrace(raw: [number, number][], revealFrom = -Infinity, introPointCount = 0): Trace {
  const pts: [number, number][] = [];
  let introPtsOut = 0;
  for (let ri = 0; ri < raw.length; ri++) {
    const [x, y] = raw[ri];
    const prev = pts[pts.length - 1];
    const yy = prev ? Math.max(y, prev[1]) : y;
    if (!(prev && prev[0] === x && prev[1] === yy)) pts.push([x, yy]);
    if (ri < introPointCount) introPtsOut = pts.length;
  }

  const cum: number[] = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]));
  }
  const length = cum[cum.length - 1] ?? 0;

  // Scroll key per vertex: vertical vertices sit at their own y; a horizontal
  // run [a,b] spans [y - w/2, y + w/2] so the preceding vertical arrives early.
  const keys: number[] = pts.map(([, y]) => y);
  for (let i = 1; i < pts.length; i++) {
    const dx = Math.abs(pts[i][0] - pts[i - 1][0]);
    if (dx > 0 && pts[i][1] === pts[i - 1][1]) {
      const w = Math.max(80, Math.min(280, dx * 0.4));
      keys[i - 1] = pts[i][1] - w / 2;
      keys[i] = pts[i][1] + w / 2;
    }
  }
  for (let i = 1; i < keys.length; i++) keys[i] = Math.max(keys[i], keys[i - 1] + 1);

  // Nothing may be drawn before `revealFrom` (the playhead at first paint), or
  // the trace would already be partly lit before the reader scrolls. Vertices
  // above it are spread across the gap up to the next one, so the run out of
  // the spider draws as soon as scrolling starts and the rest stays in place.
  if (Number.isFinite(revealFrom) && keys[0] < revealFrom) {
    let k = 0;
    while (k < keys.length - 1 && keys[k + 1] < revealFrom) k++;
    // If that stopped right at the START of a widened horizontal-run pair
    // (see the loop above) whose END already sits above `revealFrom` on its
    // own, pull that far end into the sweep too. Left split across the
    // sweep/no-sweep boundary, the compression below snaps the start's new
    // key right up against the end's already-fixed one, collapsing that
    // entire run's arc-length into a near-zero-width window — a long first
    // lane-cross would then visibly snap almost instantly once reached,
    // rather than walking it.
    if (k + 1 < pts.length && pts[k][1] === pts[k + 1][1] && k + 1 < keys.length - 1) k++;
    const next = k + 1 < keys.length ? keys[k + 1] - 1 : Infinity;
    // The window's own size used to be a flat 260px regardless of how much
    // arc-length it had to carry. That's fine for a short early run, but the
    // trunk's first "cross" into a lane can easily be 1000px+ of pure
    // horizontal travel (the hero anchor to the lane edge) while still
    // qualifying as "under revealFrom" - flattened into a fixed 260px window,
    // that's still most of a 1000px+ walk resolving within a couple of
    // scroll ticks. Scale the cap with `cum[k]` (how much is actually being
    // compressed) instead, so a long sweep gets proportionally more room;
    // still bounded by `next` so it can never run into the next vertex's own
    // (already-correct) key.
    const desiredSpan = Math.min(520, Math.max(160, (cum[k] || 0) * 0.22));
    const end = Math.max(revealFrom, Math.min(next, revealFrom + desiredSpan));
    const span = end - revealFrom;

    // The intro's own points (a short, fixed arc-length) often fall in this
    // same swept range as the hero anchor's first bit of trunk — which, the
    // moment the trunk takes its first "cross" into a lane, can have a much
    // LONGER arc-length (that horizontal run's full width) despite also
    // being under `revealFrom`. Pooling both proportionally by raw cum/total
    // let the intro's few points get squeezed into a sliver of the span,
    // leaving the rest of it (and therefore most of that lane-cross) to
    // resolve within the next few pixels of scroll — the trunk would then
    // visibly snap across most of the lane change in one step right as the
    // reader started scrolling. Giving the intro its own fixed share first
    // keeps that handoff itself gradual, however much further trunk shares
    // the bucket.
    const introBoundary = introPointCount > 0 ? Math.max(0, Math.min(k, introPtsOut - 1)) : -1;
    if (introBoundary >= 0 && introBoundary < k) {
      const introSpan = Math.min(span * 0.4, 110);
      const trunkSpan = span - introSpan;
      const introTotal = cum[introBoundary] || 1;
      for (let i = 0; i <= introBoundary; i++) keys[i] = revealFrom + (cum[i] / introTotal) * introSpan;
      const trunkBase = cum[introBoundary];
      const trunkTotal = cum[k] - trunkBase || 1;
      for (let i = introBoundary + 1; i <= k; i++) {
        keys[i] = revealFrom + introSpan + ((cum[i] - trunkBase) / trunkTotal) * trunkSpan;
      }
    } else {
      const total = cum[k] || 1;
      for (let i = 0; i <= k; i++) keys[i] = revealFrom + (cum[i] / total) * span;
    }
  }

  function at(dist: number): PathPoint {
    if (pts.length === 0) return { x: 0, y: 0, a: Math.PI / 2 };
    if (pts.length === 1) return { x: pts[0][0], y: pts[0][1], a: Math.PI / 2 };
    const dd = Math.max(0, Math.min(length, dist));
    let i = 1;
    while (i < cum.length - 1 && cum[i] < dd) i++;
    const seg = cum[i] - cum[i - 1];
    const t = seg > 0 ? (dd - cum[i - 1]) / seg : 0;
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, a: Math.atan2(y1 - y0, x1 - x0) };
  }

  function dAtY(y: number): number {
    if (pts.length < 2 || y <= keys[0]) return 0;
    if (y >= keys[keys.length - 1]) return length;
    let i = 1;
    while (i < keys.length - 1 && keys[i] < y) i++;
    const t = (y - keys[i - 1]) / (keys[i] - keys[i - 1]);
    return cum[i - 1] + (cum[i] - cum[i - 1]) * Math.max(0, Math.min(1, t));
  }

  const d = pathD(pts);

  return { at, dAtY, length, points: pts, cum, d };
}

/** Renders a point list as an SVG `M…L…` path string. */
export function pathD(pts: readonly [number, number][]): string {
  return pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
}
