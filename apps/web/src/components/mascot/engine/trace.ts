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
 */
export function buildTrace(raw: [number, number][], revealFrom = -Infinity): Trace {
  const pts: [number, number][] = [];
  for (const [x, y] of raw) {
    const prev = pts[pts.length - 1];
    const yy = prev ? Math.max(y, prev[1]) : y;
    if (prev && prev[0] === x && prev[1] === yy) continue;
    pts.push([x, yy]);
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
    const next = k + 1 < keys.length ? keys[k + 1] - 1 : Infinity;
    const end = Math.max(revealFrom, Math.min(next, revealFrom + 260));
    const span = end - revealFrom;
    const total = cum[k] || 1;
    for (let i = 0; i <= k; i++) keys[i] = revealFrom + (cum[i] / total) * span;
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
