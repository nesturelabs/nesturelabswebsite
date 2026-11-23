import type { MascotPath } from "./path";
import { solveTwoBoneIK } from "./ik";
import {
  FEMUR,
  GAIT_CYCLE,
  LEG_COUNT,
  STEP_AMPLITUDE,
  STEP_LENGTH,
  TIBIA,
  easeInOutCubic,
  legGeometry,
} from "./gait";

/**
 * A faithful port of the original design file's `Rig.update()` (the
 * hand-written spider rig in `design/*.dc.html`) — same gait/IK math, almost
 * line for line. The one deliberate addition is a short lerp on `scale`
 * (see below); the source never needed one because each scene there used
 * its own separate, fixed-scale rig, where this app walks a single rig
 * across regions of very different scale (large in the hero, small on the
 * trunk). Everything else — body position, heading, stance/swing — is
 * driven directly off `d` with no smoothing, exactly like the source.
 */
export interface RigOptions {
  /** Target rig scale for this frame. */
  scale: number;
  /** `false` plants every foot at its neutral rest position (no gait cycling). */
  moving: boolean;
  /** Override heading (radians); defaults to the path tangent at `d`. */
  heading?: number;
  /** Idle breathing pulse (body scale). */
  idle?: boolean;
  /** Snap instantly to the target instead of smoothing. */
  snap?: boolean;
  /** A point (same space as the path) the two front legs reach toward, e.g. the cursor. */
  reach?: [number, number] | null;
}

export interface LegSnapshot {
  hip: [number, number];
  knee: [number, number];
  foot: [number, number];
  opacity: number;
}

export interface RigSnapshot {
  body: { x: number; y: number; rotationDeg: number; scale: number };
  legs: LegSnapshot[];
}

const TWO_PI = Math.PI * 2;

function angleLerp(from: number, to: number, rate: number): number {
  const delta = (((to - from + Math.PI) % TWO_PI) + TWO_PI) % TWO_PI - Math.PI;
  return from + delta * rate;
}

function rotate(x: number, y: number, angle: number): [number, number] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [x * c - y * s, x * s + y * c];
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/** Creates one independent 8-leg IK rig. Call `update()` every frame. */
export function createRig() {
  let heading = 0;
  let sc = 0;
  let ready = false;

  // restW: where leg `footRest` would rest if the body sat at arc-length `dd`.
  // Matches the source's `restW` — including that a forced heading override
  // applies to every rest calculation, not just the path's own local tangent.
  function restW(
    path: MascotPath,
    dd: number,
    footRest: [number, number],
    scale: number,
    headingOverride: number | undefined
  ): [number, number, number] {
    const p = path.at(dd);
    const a = headingOverride ?? p.a;
    const [rx, ry] = rotate(footRest[0] * scale, footRest[1] * scale, a + Math.PI / 2);
    return [p.x + rx, p.y + ry, a];
  }

  function update(path: MascotPath, d: number, o: RigOptions): RigSnapshot {
    const target = o.heading ?? path.at(d).a;
    if (o.snap || !ready) {
      heading = target;
      sc = o.scale;
      ready = true;
    } else {
      heading = angleLerp(heading, target, 0.14);
      // Deliberate addition over the source (see file doc comment): smooths
      // the hero-to-trunk scale handoff so the rig doesn't pop in size.
      sc += (o.scale - sc) * 0.12;
    }
    const s = sc;
    const base = path.at(d);

    const bobPhase = (d / GAIT_CYCLE) * Math.PI * 4;
    const bob = Math.sin(bobPhase) * 2.5 * (o.moving === false ? 0 : 1);
    const breathe = o.idle ? 1 + Math.sin(Date.now() / 900) * 0.012 : 1;
    const nx = -Math.sin(heading);
    const ny = Math.cos(heading);
    const bx = base.x + nx * bob;
    const by = base.y + ny * bob;

    const S = STEP_LENGTH;
    const K = STEP_AMPLITUDE;

    const legs: LegSnapshot[] = [];
    for (let i = 0; i < LEG_COUNT; i++) {
      const { hip, footRest, phaseOffset, side } = legGeometry(i);
      const [hxr, hyr] = rotate(hip[0] * s, hip[1] * s, heading + Math.PI / 2);
      const hx = bx + hxr;
      const hy = by + hyr;

      let fx: number;
      let fy: number;
      let dim = 1;

      if (o.moving === false) {
        const rw = restW(path, d, footRest, s, o.heading);
        fx = rw[0];
        fy = rw[1];
      } else {
        let ph = (d / GAIT_CYCLE + phaseOffset) % 1;
        if (ph < 0) ph += 1;
        if (ph < 0.5) {
          const dp = d - ph * GAIT_CYCLE;
          const rw = restW(path, dp, footRest, s, o.heading);
          fx = rw[0] + Math.cos(rw[2]) * S * K * s;
          fy = rw[1] + Math.sin(rw[2]) * S * K * s;
        } else {
          const q = (ph - 0.5) * 2;
          const dl = d - (ph - 0.5) * GAIT_CYCLE;
          const dn = dl + GAIT_CYCLE / 2;
          const a0 = restW(path, dl, footRest, s, o.heading);
          const a1 = restW(path, dn, footRest, s, o.heading);
          const f0x = a0[0] - Math.cos(a0[2]) * S * K * s;
          const f0y = a0[1] - Math.sin(a0[2]) * S * K * s;
          const f1x = a1[0] + Math.cos(a1[2]) * S * K * s;
          const f1y = a1[1] + Math.sin(a1[2]) * S * K * s;
          const e = easeInOutCubic(q);
          fx = f0x + (f1x - f0x) * e;
          fy = f0y + (f1y - f0y) * e;
          const pull = Math.sin(Math.PI * q) * 0.16;
          fx += (hx - fx) * pull;
          fy += (hy - fy) * pull;
          dim = 0.6;
        }
      }

      if (o.reach && (i === 0 || i === 4)) {
        fx += clamp(o.reach[0] - bx, -80, 80) * 0.16;
        fy += clamp(o.reach[1] - by, -80, 80) * 0.16;
      }

      const ik = solveTwoBoneIK({ x: hx, y: hy }, { x: fx, y: fy }, FEMUR * s, TIBIA * s, side);
      legs.push({
        hip: [hx, hy],
        knee: [ik.knee.x, ik.knee.y],
        foot: [fx, fy],
        opacity: dim,
      });
    }

    return {
      body: { x: bx, y: by, rotationDeg: (heading * 180) / Math.PI + 90, scale: s * breathe },
      legs,
    };
  }

  return { update };
}

export type Rig = ReturnType<typeof createRig>;
