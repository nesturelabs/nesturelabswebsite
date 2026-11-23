export interface Vec2 {
  x: number;
  y: number;
}

/**
 * Classic 2-bone IK (law of cosines), matching the rig's leg solve:
 * clamp the reach to what the two segments can physically span, then
 * find the knee angle that makes the triangle hip-knee-foot close.
 */
export function solveTwoBoneIK(
  hip: Vec2,
  foot: Vec2,
  femur: number,
  tibia: number,
  side: 1 | -1
): { knee: Vec2; dist: number; angle: number } {
  const dx = foot.x - hip.x;
  const dy = foot.y - hip.y;
  const minReach = Math.abs(femur - tibia) + 0.5;
  const maxReach = femur + tibia - 0.5;
  const dist = Math.max(minReach, Math.min(maxReach, Math.hypot(dx, dy)));
  const angle = Math.atan2(dy, dx);
  const cosKnee = (femur * femur + dist * dist - tibia * tibia) / (2 * femur * dist);
  const kneeAngle = Math.acos(Math.max(-1, Math.min(1, cosKnee))) * side;
  const knee: Vec2 = {
    x: hip.x + femur * Math.cos(angle + kneeAngle),
    y: hip.y + femur * Math.sin(angle + kneeAngle),
  };
  return { knee, dist, angle };
}
