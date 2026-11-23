/**
 * The spider web + bug-catching set-piece, ported from the original design
 * file's `buildWeb`/`buildBugs`/scene-3 tick logic (see design/*.dc.html).
 * Pure geometry/progress math — rendering lives in MascotOverlay.
 */

export interface WebGeometry {
  cx: number;
  cy: number;
  R: number;
  /** Octagon frame outline, as an SVG path `d` + its length. */
  frame: { d: string; len: number };
  /** One spoke per anchor point, each from the hub out to the frame. */
  spokes: { d: string; len: number }[];
  /** The capture spiral — the dense inward spiral that reads as "the web". */
  capture: { d: string; len: number };
}

function pathLen(pts: readonly [number, number][]): number {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  return len;
}

function toD(pts: readonly [number, number][], close = false): string {
  return pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("") + (close ? "Z" : "");
}

/** Builds the web once; reveal is driven separately by `webRevealD`. */
export function buildWeb(cx: number, cy: number, R: number, radialCount: number): WebGeometry {
  const hub = R * 0.09;
  const anchors: [number, number][] = [];
  for (let i = 0; i < radialCount; i++) {
    const a = (i / radialCount) * Math.PI * 2 - Math.PI / 2;
    anchors.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]);
  }
  const framePts = [...anchors, anchors[0]];
  const frameD = toD(framePts);

  const spokes = anchors.map((p) => {
    const hubPt: [number, number] = [cx, cy];
    const pts = [hubPt, p];
    return { d: toD(pts), len: pathLen(pts) };
  });

  const loops = 7;
  const steps = loops * radialCount;
  const capturePts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = -Math.PI / 2 - t * Math.PI * 2 * loops;
    const rr = R * 0.97 - t * (R * 0.97 - (hub + 10));
    capturePts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }

  return {
    cx,
    cy,
    R,
    frame: { d: frameD, len: pathLen(framePts) },
    spokes,
    capture: { d: toD(capturePts), len: pathLen(capturePts) },
  };
}

function seg(p: number, a: number, b: number): number {
  return Math.max(0, Math.min(1, (p - a) / (b - a)));
}

export interface WebRevealState {
  frameOffset: number;
  spokeOffsets: number[];
  captureOffset: number;
  /** Overall opacity envelope — fades the whole web in/out at the edges of its scroll range. */
  opacity: number;
}

/** Progressive build: frame, then each spoke in turn, then the capture spiral. */
export function webReveal(geo: WebGeometry, p: number): WebRevealState {
  const frameP = seg(p, 0, 0.22);
  const spokeOffsets = geo.spokes.map((s, i) => {
    const n = geo.spokes.length;
    const t = seg(p, 0.22 + (i / n) * 0.38, 0.3 + (i / n) * 0.38);
    return s.len * (1 - t);
  });
  const captureP = seg(p, 0.62, 1);
  const opacity = Math.min(1, p * 6) * (1 - Math.max(0, p - 1) / 0.25);
  return {
    frameOffset: geo.frame.len * (1 - frameP),
    spokeOffsets,
    captureOffset: geo.capture.len * (1 - captureP),
    opacity: Math.max(0, Math.min(1, opacity)),
  };
}

export interface CocoonState {
  /** Per-ring dashoffset, 0–100 (percent of its circumference via `pathLength`). */
  ringOffsets: number[];
  /** Currently mid-wrap — not yet finished, past its start. */
  active: boolean;
  done: boolean;
}

/**
 * The "Problems We Solve" grid: one cocoon icon per problem, each spun from
 * the inside ring out, one at a time — the spider working its way across the
 * grid, wrapping each catch in turn before moving to the next.
 */
export function computeCocoonGrid(count: number, ringsPerCocoon: number, p: number): CocoonState[] {
  const out: CocoonState[] = [];
  for (let i = 0; i < count; i++) {
    const start = i / count;
    const progress = seg(p, start, start + (1 / count) * 0.82);
    const ringOffsets = Array.from({ length: ringsPerCocoon }, (_, r) => {
      const t = seg(progress, r / ringsPerCocoon, (r + 1) / ringsPerCocoon);
      return 100 * (1 - t);
    });
    out.push({ ringOffsets, active: progress > 0.001 && progress < 0.999, done: progress >= 0.999 });
  }
  return out;
}

export interface BugState {
  x: number;
  y: number;
  caught: boolean;
  opacity: number;
  scale: number;
}

/**
 * One bug per problem, flying in from far outside the web to a fixed point
 * on its rim, in sequence, each with a short "impact" jolt on arrival —
 * ported from the source's scene-3 tick (fly/hit/vibrate).
 */
export function computeBugs(geo: WebGeometry, count: number, p: number): BugState[] {
  const out: BugState[] = [];
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (i / count) * Math.PI * 2 + 0.24;
    const tx = geo.cx + Math.cos(a) * geo.R * 0.72;
    const ty = geo.cy + Math.sin(a) * geo.R * 0.72;
    const sx = geo.cx + Math.cos(a) * geo.R * 2.6;
    const sy = geo.cy + Math.sin(a) * geo.R * 2.6;
    const pImpact = 0.1 + i * (0.8 / count);
    const fly = seg(p, pImpact - 0.14, pImpact);
    const hit = p >= pImpact;
    const eased = 1 - Math.pow(1 - fly, 3);
    const x = sx + (tx - sx) * eased;
    const y = sy + (ty - sy) * eased;
    const tau = hit ? (p - pImpact) / 0.06 : 0;
    const vib = hit && tau < 3 ? Math.exp(-3.4 * tau) * Math.sin(tau * 13) : 0;
    out.push({
      x: x + vib * 7 * Math.cos(a),
      y: y + vib * 7 * Math.sin(a),
      caught: hit,
      opacity: fly > 0.02 ? Math.min(1, fly * 1.4) : 0,
      scale: 1 + Math.abs(vib) * 0.18,
    });
  }
  return out;
}
