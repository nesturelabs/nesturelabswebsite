/** 4 hip anchors / 4 foot-rest anchors for one side; mirrored for the other. */
export const HIPS: readonly [number, number][] = [
  [-26, -16],
  [-30, -4],
  [-30, 10],
  [-26, 22],
];
export const FEET: readonly [number, number][] = [
  [-70, -86],
  [-100, -38],
  [-97, 33],
  [-68, 78],
];

/** Legs in the anti-phase gait group (classic alternating tetrapod). */
export const GROUP_B = new Set([1, 3, 4, 6]);

export const LEG_COUNT = 8;
export const FEMUR = 44;
export const TIBIA = 46;
/** Gait cycle length, in path arc-length units. */
export const GAIT_CYCLE = 96;
/** Step length (half the gait cycle). */
export const STEP_LENGTH = GAIT_CYCLE / 2;
/** Step amplitude multiplier. */
export const STEP_AMPLITUDE = 0.34;

export interface LegGeometry {
  side: 1 | -1;
  hip: [number, number];
  footRest: [number, number];
  phaseOffset: number;
}

export function legGeometry(i: number): LegGeometry {
  const side: 1 | -1 = i < 4 ? -1 : 1;
  const k = i % 4;
  const mirror = side === 1 ? -1 : 1;
  const hip = HIPS[k];
  const foot = FEET[k];
  return {
    side,
    hip: [hip[0] * mirror, hip[1]],
    footRest: [foot[0] * mirror, foot[1]],
    phaseOffset: GROUP_B.has(i) ? 0.5 : 0,
  };
}

export function easeInOutCubic(q: number): number {
  return q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
}
