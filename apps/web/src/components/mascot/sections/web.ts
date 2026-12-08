/**
 * The spider web + bug-catching set-piece, ported from the original design
 * file's `buildWeb`/`buildBugs`/scene-3 tick logic (see design/*.dc.html).
 * Pure geometry/progress math — rendering lives in MascotOverlay.
 */

/** One drawable/walkable piece of the web: an SVG `d` for rendering (via
 * stroke-dasharray/dashoffset) plus its raw points, so the rig can also walk
 * it as a `MascotPath` (see `mkPath`) while it's being drawn. */
export interface WebSeg {
  d: string;
  len: number;
  pts: [number, number][];
}

export interface WebGeometry {
  cx: number;
  cy: number;
  R: number;
  hub: [number, number];
  anchors: [number, number][];
  /** 1. The first scaffold thread: a single diagonal line between two anchors. */
  bridge: WebSeg;
  /** 2. The fork off the bridge's midpoint that establishes the hub. */
  yFrame: WebSeg;
  /** 3. The outer octagon through every anchor. */
  frame: WebSeg;
  /** 4. One spoke per anchor, each rendered (and revealed) independently. */
  spokes: WebSeg[];
  /** Same spokes as one continuous hub->tip->hub->tip->... path, walked (not
   * rendered) so the rig can trace them one at a time without teleporting. */
  radialsWalk: WebSeg;
  /** 5. A sparse, wide-looped scaffold spiral that stops well short of the hub. */
  auxiliary: WebSeg;
  /** 6. The final dense spiral — the thread bugs actually get stuck to. */
  capture: WebSeg;
}

function pathLen(pts: readonly [number, number][]): number {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  return len;
}

function toD(pts: readonly [number, number][]): string {
  return pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
}

function mkSeg(pts: [number, number][]): WebSeg {
  return { d: toD(pts), len: pathLen(pts), pts };
}

function spiral(cx: number, cy: number, loops: number, radialCount: number, rFrom: number, rTo: number): [number, number][] {
  const steps = loops * radialCount;
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = -Math.PI / 2 - t * Math.PI * 2 * loops;
    const rr = rFrom - t * (rFrom - rTo);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return pts;
}

/** Builds the web once; reveal is driven separately by `webReveal`. */
export function buildWeb(cx: number, cy: number, R: number, radialCount: number): WebGeometry {
  const hub: [number, number] = [cx, cy];
  const anchors: [number, number][] = [];
  for (let i = 0; i < radialCount; i++) {
    const a = (i / radialCount) * Math.PI * 2 - Math.PI / 2;
    anchors.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]);
  }

  const bi = 1 % radialCount;
  const bj = (1 + Math.floor(radialCount / 2)) % radialCount;
  const bridge = mkSeg([anchors[bi], anchors[bj]]);

  const bridgeMid: [number, number] = [
    (anchors[bi][0] + anchors[bj][0]) / 2,
    (anchors[bi][1] + anchors[bj][1]) / 2,
  ];
  const yFrame = mkSeg([bridgeMid, hub, anchors[(bi + 2) % radialCount]]);

  const frame = mkSeg([...anchors, anchors[0]]);

  const spokes = anchors.map((p) => mkSeg([hub, p]));
  const radialsWalkPts: [number, number][] = [hub];
  for (const p of anchors) radialsWalkPts.push(p, hub);
  const radialsWalk = mkSeg(radialsWalkPts);

  // Sparse scaffold spiral: wide loops, stopping well short of the hub — the
  // temporary thread the dense capture spiral is laid over.
  const auxiliary = mkSeg(spiral(cx, cy, 3, radialCount, R * 0.95, R * 0.55));
  // Dense final spiral, all the way in — bugs get stuck to this one.
  const capture = mkSeg(spiral(cx, cy, 7, radialCount, R * 0.97, R * 0.09 + 10));

  return { cx, cy, R, hub, anchors, bridge, yFrame, frame, spokes, radialsWalk, auxiliary, capture };
}

function seg(p: number, a: number, b: number): number {
  return Math.max(0, Math.min(1, (p - a) / (b - a)));
}

export interface WebRevealState {
  bridgeOffset: number;
  yFrameOffset: number;
  frameOffset: number;
  spokeOffsets: number[];
  auxiliaryOffset: number;
  captureOffset: number;
}

/** Progressive build, one sixth of `p` per step, in the order the step list
 * narrates them: bridge, Y-frame, frame, radials, auxiliary spiral, capture spiral. */
export function webReveal(geo: WebGeometry, p: number): WebRevealState {
  const band = (i: number) => seg(p, i / 6, (i + 1) / 6);
  const radialsP = band(3);
  const n = geo.spokes.length;
  const spokeOffsets = geo.spokes.map((s, i) => s.len * (1 - seg(radialsP, i / n, (i + 1) / n)));

  return {
    bridgeOffset: geo.bridge.len * (1 - band(0)),
    yFrameOffset: geo.yFrame.len * (1 - band(1)),
    frameOffset: geo.frame.len * (1 - band(2)),
    spokeOffsets,
    auxiliaryOffset: geo.auxiliary.len * (1 - band(4)),
    captureOffset: geo.capture.len * (1 - band(5)),
  };
}

/** Which of the 6 stages the rig should be walking right now, and how far
 * (as an arc length) into that stage's segment — so the caller can drive
 * `rig.update(walkPaths[stage], lenIntoStage, ...)` and have the spider ride
 * the tip of whatever thread is actively being drawn. `weaveP` must be < 1;
 * once the web is fully built, callers should park the rig at the end of
 * the capture spiral instead of calling this. */
export function webActiveSegment(geo: WebGeometry, weaveP: number): { stage: number; len: number; localP: number } {
  const clamped = Math.max(0, Math.min(0.999999, weaveP));
  const stage = Math.floor(clamped * 6);
  const localP = seg(weaveP, stage / 6, (stage + 1) / 6);
  const lens = [geo.bridge.len, geo.yFrame.len, geo.frame.len, geo.radialsWalk.len, geo.auxiliary.len, geo.capture.len];
  return { stage, len: lens[stage], localP };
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
/** Fraction of each cocoon's own 1/count scroll slot spent actively spinning
 * it, before the rest of that slot becomes the walk to the next one. Shared
 * with `wrapActivePose` below so the rig's travel can't drift out of sync
 * with the rings it's supposedly spinning. */
const COCOON_ACTIVE_FRACTION = 0.82;

export function computeCocoonGrid(count: number, ringsPerCocoon: number, p: number): CocoonState[] {
  const out: CocoonState[] = [];
  for (let i = 0; i < count; i++) {
    const start = i / count;
    const progress = seg(p, start, start + (1 / count) * COCOON_ACTIVE_FRACTION);
    const ringOffsets = Array.from({ length: ringsPerCocoon }, (_, r) => {
      const t = seg(progress, r / ringsPerCocoon, (r + 1) / ringsPerCocoon);
      return 100 * (1 - t);
    });
    out.push({ ringOffsets, active: progress > 0.001 && progress < 0.999, done: progress >= 0.999 });
  }
  return out;
}

/** Which cocoon the rig should be AT (spinning it, matching
 * `computeCocoonGrid`'s own per-cocoon window), or which one it's WALKING
 * FROM (toward the next), at this scroll progress — mirrors
 * `webActiveSegment`'s abstraction: indices and a local fraction, not a
 * `MascotPath` (that's for the caller to build, same division of labour as
 * the web zone). Settles at the last cocoon once everything's done. */
export function wrapActivePose(count: number, p: number): { dwellAt: number } | { walkFrom: number; localP: number } {
  if (count <= 1) return { dwellAt: 0 };
  const clamped = Math.max(0, Math.min(1, p));
  for (let i = 0; i < count; i++) {
    const start = i / count;
    const activeEnd = start + (1 / count) * COCOON_ACTIVE_FRACTION;
    if (i === count - 1 || clamped <= activeEnd) return { dwellAt: i };
    const nextStart = (i + 1) / count;
    if (clamped <= nextStart) return { walkFrom: i, localP: seg(clamped, activeEnd, nextStart) };
  }
  return { dwellAt: count - 1 };
}

export interface BugState {
  x: number;
  y: number;
  caught: boolean;
  opacity: number;
  scale: number;
}

/**
 * One bug per slot, flying in from far outside the web to a point on the
 * capture spiral itself (so it visibly sticks to that thread, not to an
 * independent rim point), in sequence, each with a short "impact" jolt on
 * arrival — ported from the source's scene-3 tick (fly/hit/vibrate).
 */
export function computeBugs(geo: WebGeometry, count: number, p: number): BugState[] {
  const capturePts = geo.capture.pts;
  const out: BugState[] = [];
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (i / count) * Math.PI * 2 + 0.24;
    const landFrac = 0.2 + (i / Math.max(1, count - 1)) * 0.55;
    const idx = Math.min(capturePts.length - 1, Math.floor(landFrac * (capturePts.length - 1)));
    const [tx, ty] = capturePts[idx];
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
