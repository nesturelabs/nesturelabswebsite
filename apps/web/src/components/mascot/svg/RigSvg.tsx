import { MASCOT_ACCENT, MASCOT_ACCENT_BRIGHT, MASCOT_GLOW_FILTER_ID } from "../constants";
import type { RigSnapshot } from "../engine/rig";

export function RigGlowFilterDefs() {
  return (
    <filter id={MASCOT_GLOW_FILTER_ID} x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="2.2" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  );
}

/**
 * Renders one rig snapshot: 8 IK legs (under) + the brand chip body (over),
 * matching LogoMark.tsx's path geometry so the mascot visually rhymes with
 * the logo it's built from.
 */
export function RigSvg({ snapshot }: { snapshot: RigSnapshot }) {
  return (
    <g aria-hidden="true">
      <g
        filter={`url(#${MASCOT_GLOW_FILTER_ID})`}
        stroke={MASCOT_ACCENT}
        strokeWidth={1.6}
        fill="none"
        strokeLinecap="round"
      >
        {snapshot.legs.map((leg, i) => (
          <g key={i} opacity={leg.opacity}>
            <polyline
              points={`${leg.hip[0]},${leg.hip[1]} ${leg.knee[0]},${leg.knee[1]} ${leg.foot[0]},${leg.foot[1]}`}
            />
            <circle
              cx={leg.foot[0]}
              cy={leg.foot[1]}
              r={2.4 * snapshot.body.scale}
              fill={MASCOT_ACCENT_BRIGHT}
              stroke="none"
            />
          </g>
        ))}
      </g>
      <g
        transform={`translate(${snapshot.body.x} ${snapshot.body.y}) rotate(${snapshot.body.rotationDeg}) scale(${snapshot.body.scale})`}
      >
        <g transform="scale(0.175) translate(-1000 -812)">
          <g fill="none" stroke={MASCOT_ACCENT} strokeWidth={40} strokeLinejoin="miter">
            <path d="M925 545H1075V650H925Z" />
            <path d="M905 650H1095L1185 740V990L1095 1080H905L815 990V740Z" />
            <path d="M915 730H1085L1115 760V970L1085 1000H915L885 970V760Z" />
          </g>
          <rect x={940} y={775} width={120} height={180} className="nl-mascot-core" fill={MASCOT_ACCENT_BRIGHT} />
        </g>
      </g>
    </g>
  );
}
