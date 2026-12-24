import { MASCOT_ACCENT, MASCOT_ACCENT_BRIGHT } from "@/components/mascot/constants";

/** The robot's LED eye, drawn over the rig's chip body: blinks while idle, pulses fast while the assistant replies. */
export function RobotEye({ x, y, scale, mode }: { x: number; y: number; scale: number; mode: "idle" | "talking" }) {
  const r = Math.max(2.5, 12 * scale);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} aria-hidden="true">
      <circle r={r * 2.2} fill={MASCOT_ACCENT} opacity={0.18} className={mode === "talking" ? "nl-robo-pulse" : undefined} />
      <circle r={r} fill={MASCOT_ACCENT_BRIGHT} className={mode === "talking" ? "nl-robo-pulse" : "nl-robo-blink"} />
      <circle r={r * 0.35} cx={-r * 0.3} cy={-r * 0.3} fill="#fff" opacity={0.85} />
      {mode === "talking" && (
        // A scan line sweeping across the chip while it "thinks".
        <rect x={-r * 3} y={-0.6} width={r * 6} height={1.2} fill={MASCOT_ACCENT_BRIGHT} className="nl-robo-scan" opacity={0.7} />
      )}
      <style>{`
        @keyframes nl-robo-blink { 0%, 92%, 100% { opacity: 1 } 95% { opacity: 0.15 } }
        @keyframes nl-robo-pulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.35 } }
        @keyframes nl-robo-scan { 0% { transform: translateY(${(-r * 2).toFixed(1)}px) } 100% { transform: translateY(${(r * 2).toFixed(1)}px) } }
        .nl-robo-blink { animation: nl-robo-blink 4s infinite }
        .nl-robo-pulse { animation: nl-robo-pulse 0.5s infinite }
        .nl-robo-scan { animation: nl-robo-scan 0.9s ease-in-out infinite alternate }
        @media (prefers-reduced-motion: reduce) { .nl-robo-blink, .nl-robo-pulse, .nl-robo-scan { animation: none } }
      `}</style>
    </g>
  );
}
