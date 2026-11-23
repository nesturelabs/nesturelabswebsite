export interface PathPoint {
  x: number;
  y: number;
  a: number;
}

export interface MascotPath {
  at(d: number): PathPoint;
  dAtY(y: number): number;
  length: number;
  points: readonly [number, number][];
}

/**
 * Straight-segment polyline through document-space waypoints. `y` must be
 * monotonically non-decreasing across `pts` — the lane/waypoint builders are
 * responsible for enforcing that (see engine/waypoints.ts), since `dAtY`
 * assumes it to invert document scroll position into arc-length.
 */
export function mkPath(pts: readonly [number, number][]): MascotPath {
  const cum: number[] = [0];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    cum.push(cum[i - 1] + Math.hypot(x1 - x0, y1 - y0));
  }
  const length = cum[cum.length - 1] ?? 0;

  function at(d: number): PathPoint {
    if (pts.length === 0) return { x: 0, y: 0, a: 0 };
    if (pts.length === 1) return { x: pts[0][0], y: pts[0][1], a: 0 };
    const dd = Math.max(0, Math.min(length, d));
    let i = 1;
    while (i < cum.length - 1 && cum[i] < dd) i++;
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const segLen = cum[i] - cum[i - 1];
    const t = segLen > 0 ? (dd - cum[i - 1]) / segLen : 0;
    return {
      x: x0 + (x1 - x0) * t,
      y: y0 + (y1 - y0) * t,
      a: Math.atan2(y1 - y0, x1 - x0),
    };
  }

  function dAtY(y: number): number {
    if (pts.length < 2) return 0;
    let i = 1;
    while (i < pts.length - 1 && pts[i][1] < y) i++;
    const [, y0] = pts[i - 1];
    const [, y1] = pts[i];
    const segLen = cum[i] - cum[i - 1];
    const dy = y1 - y0;
    const t = dy !== 0 ? (y - y0) / dy : 0;
    const clampedT = Math.max(0, Math.min(1, t));
    return cum[i - 1] + segLen * clampedT;
  }

  return { at, dAtY, length, points: pts };
}
