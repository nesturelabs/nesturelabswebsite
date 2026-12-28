"use client";

import { useEffect, useRef, useState } from "react";
import { buildTrace, pathD, type Trace } from "../engine/trace";
import { createRig, type RigSnapshot } from "../engine/rig";
import { mkPath, type MascotPath } from "../engine/path";
import { buildWeb, webReveal, webActiveSegment, computeBugs, computeCocoonGrid, wrapActivePose, type WebGeometry } from "../sections/web";
import {
  settleThenLayout,
  createResizeDebouncer,
  startTickLoop,
} from "../engine/scrollLoop";
import { prefersReducedMotion } from "../engine/reducedMotion";
import { mascotBus } from "../engine/bus";
import { MASCOT_ACCENT } from "../constants";
import { RigGlowFilterDefs, RigSvg } from "./RigSvg";

interface Branch {
  d: string;
  len: number;
  /** Scroll y at which this branch starts drawing. */
  startY: number;
}

interface Pad {
  x: number;
  y: number;
  r: number;
  /** Lit once the trunk's drawn length reaches this… */
  atLen?: number;
  /** …or once branch `branch` has fully drawn. */
  branch?: number;
}

/** An element that "powers on" (data-mascot-lit) once the playhead passes `y`, or its branch completes. */
interface Target {
  el: HTMLElement;
  y?: number;
  branch?: number;
}

interface Geometry {
  trace: Trace;
  branches: Branch[];
  pads: Pad[];
  docHeight: number;
  /** The spider's intro walk-in (off-screen corner -> hero anchor), split out
   * of the trace so it can draw on its own timer instead of on scroll. */
  introPathD: string;
  introLen: number;
  introEndAngle: number;
  trunkPathD: string;
  trunkLen: number;
  /** Rig scale while resting at the hero anchor vs. once it's out walking the trunk. */
  heroScale: number;
  heroMobile: boolean;
  trunkScale: number;
  /** "How We Think": the rig parks at this web's centre while it's woven
   * step by step, then while a few anonymous insects fly in and stick. */
  webZone: {
    geo: WebGeometry;
    top: number;
    bottom: number;
    /** Document y of the trunk's dock-in/dock-out points (bridge's first
     * point / capture spiral's last point) — the trunk's own cross()/vTo()
     * is routed through these exact points (see `layout()`) so the main
     * trace's visible stroke never diverges from wherever the rig actually
     * parks; `entryLen`/`exitLen` are their arc-length equivalents, filled
     * in once `buildTrace` runs, used to freeze the trunk's reveal length
     * while the rig is off riding the web's own paths instead of the trunk. */
    entryX: number;
    entryY: number;
    exitX: number;
    exitY: number;
    entryLen: number;
    exitLen: number;
    stepEls: HTMLElement[];
    /** One name per bug slot, borrowed from "Problems We Solve" so the catch
     * reads as "the spider catches your problems" instead of anonymous dots. */
    bugLabels: string[];
    /** One walkable `MascotPath` per stage, same order as the step list
     * (bridge, Y-frame, frame, radials, auxiliary spiral, capture spiral) —
     * built once here so the rig can walk the active one's tip every tick
     * without reconstructing it from raw points 60 times a second. */
    walkPaths: MascotPath[];
    /** Rig scale while dwelling here, fit to this web's own radius — see `WEB_SCALE_MIN/MAX`. */
    scale: number;
  } | null;
  /** "Problems We Solve", further down the page: a grid of cocoon icons, one
   * per problem — the rig dwells here again while they're spun one by one. */
  wrapZone: {
    top: number;
    bottom: number;
    /** Same dock/freeze bookkeeping as `webZone.entryX`/`entryY`/`exitX`/`exitY`/`entryLen`/`exitLen` above. */
    entryX: number;
    entryY: number;
    exitX: number;
    exitY: number;
    entryLen: number;
    exitLen: number;
    tagEls: HTMLElement[];
    /** Document-space centre + size of each reserved `[data-wrap-card]` cell, same order as `tagEls`. */
    cards: { cx: number; cy: number; size: number; label: string }[];
    /** The `[data-wrap-anchor]` grid's own centre at layout time, so each
     * tick's live re-measurement of that (now `sticky`) element can be
     * turned into a (dx, dy) to translate the statically-built cards onto. */
    anchorCx: number;
    anchorCy: number;
    /** One walkable `MascotPath` per gap between consecutive cocoons (so
     * `cards.length - 1` of them), each a straight line from one cocoon's
     * centre to the next — the rig rides these to visibly travel between
     * cocoons instead of sitting motionless at the grid's centre throughout. */
    walkPaths: MascotPath[];
    /** Rig scale while dwelling here, fit to the cocoon rings' own radius — see `WRAP_SCALE_MIN/MAX`. */
    scale: number;
    /** The thread the rig lays as it travels cocoon to cocoon, drawn behind it.
     * The trunk's own stroke freezes at `entryLen` for as long as the rig is
     * parked in this zone, so without this the spider walks off the end of the
     * visible line and reads as detached from it. `cum` holds the arc length at
     * each cocoon centre, so the reveal can track the rig's own position. */
    trail: { d: string; len: number; cum: number[] };
  } | null;
  /** Where the trunk's terminus docks onto the footer's own logo mark, so
   * the rig can settle centred on/within it instead of stopping beside it. */
  footerDock: { cx: number; cy: number; scale: number } | null;
}

/** Anonymous insects caught mid-weave in "How We Think" — purely illustrative, not tied to the problem list. */
const HOW_WE_THINK_BUG_COUNT = 3;
/** Fraction of the web zone's scroll range spent weaving, before any bug flies in. */
const WEB_WEAVE_FRACTION = 0.65;
/** Concentric rings per cocoon icon in "Problems We Solve". */
const RINGS_PER_COCOON = 4;

const BRANCH_STAGGER = 26;
const INTRO_MS = 2600;
/** The rig's own full span (legs splayed) at scale 1, in its local units. */
const RIG_SPAN = 190;
const RIG_HALF_SPAN = RIG_SPAN / 2;
/** The rig body's own chip glyph (no legs) — same path data as `LogoMark.tsx`
 * — measured bounding width in local units at `body.scale === 1` (computed
 * once from the path data: x spans 360..1640 after `RigSvg`'s inner
 * `scale(0.175) translate(-1000,-812)`, i.e. (1640-360)*0.175). Lets the
 * footer dock derive the exact scale that makes the rig's glyph match the
 * footer's own rendered `LogoMark` size, instead of a guessed constant. */
const RIG_BODY_LOCAL_WIDTH = 224;
const LANE_EDGE = 14;
const TRUNK_SCALE_MIN = 0.3;
/** Smaller floor on phones, where the margin is ~20px: the lanes move in by the rig's half-span, so keep it small. */
const TRUNK_SCALE_MIN_MOBILE = 0.22;
const TRUNK_SCALE_MAX_DESKTOP = 0.95;
const TRUNK_SCALE_MAX_MOBILE = 0.6;
const HERO_SCALE_MIN = 0.7;
const HERO_SCALE_MAX = 2.4;
/** Dwelling at the web/cocoon set-pieces uses a scale fit to THAT local
 * geometry (web radius, cocoon ring size), not the lane-width `trunkScale` —
 * otherwise the rig's legs (half-span `RIG_HALF_SPAN * scale`) can dwarf a
 * web/cocoon far smaller than the open margin the trunk walks in, overshooting
 * past the web's own frame or a cocoon's rings into neighbouring content. */
const WEB_SCALE_MIN = 0.3;
const WEB_SCALE_MAX = 0.9;
const WRAP_SCALE_MIN = 0.25;
const WRAP_SCALE_MAX = 0.8;

/** Capped, or a long branch late on the page never finishes before the end of the scroll. */
function branchDuration(len: number) {
  return Math.min(260, 110 + len * 0.18);
}

/** Shortest signed angle from `from` to `to`, in (-π, π]. */
function angleDelta(from: number, to: number): number {
  return (((to - from + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
}

/**
 * The page's one spider: it walks in from beyond the hero's top-right corner,
 * settles on `[data-hero-spider-anchor]`, then — once the reader scrolls —
 * continues walking down a PCB-style trace that branches into every card row
 * and powers each card on as it arrives, all the way to the footer.
 * Geometry is measured in `layout()` only; the per-frame tick writes straight
 * to the DOM (and to the one piece of React state driving the rig's SVG).
 */
export function MascotOverlay() {
  const [geo, setGeo] = useState<Geometry | null>(null);
  const [snapshot, setSnapshot] = useState<RigSnapshot | null>(null);

  const geoRef = useRef<Geometry | null>(null);
  const targetsRef = useRef<Target[]>([]);
  const trunkLitRef = useRef<SVGPathElement>(null);
  const trunkGlowRef = useRef<SVGPathElement>(null);
  const introLineRef = useRef<SVGPathElement>(null);
  const branchEls = useRef<(SVGPathElement | null)[]>([]);
  const padEls = useRef<(SVGCircleElement | null)[]>([]);
  const webGroupRef = useRef<SVGGElement>(null);
  const webBridgeRef = useRef<SVGPathElement>(null);
  const webYFrameRef = useRef<SVGPathElement>(null);
  const webFrameRef = useRef<SVGPathElement>(null);
  const webSpokeRefs = useRef<(SVGPathElement | null)[]>([]);
  const webAuxiliaryRef = useRef<SVGPathElement>(null);
  const webCaptureRef = useRef<SVGPathElement>(null);
  const webBugRefs = useRef<(SVGGElement | null)[]>([]);
  // The "How We Think" anchor is `position: sticky` (see HowWeThink.tsx) so
  // its document position isn't fixed the way the rest of this file assumes
  // — it holds still in the *viewport* while the page scrolls past it. The
  // web's geometry is still built once in `layout()` from wherever the
  // anchor happened to be sitting then, so every tick re-measures its live
  // rect and `webAlignRef` holds the (dx, dy) needed to translate the
  // statically-built web (and the rig, while parked on it) onto that live
  // position instead.
  const webAnchorElRef = useRef<HTMLElement | null>(null);
  const webAlignRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const parkedAtWebRef = useRef(false);
  // Same `sticky` live-position problem as the web zone, same fix: see
  // webAnchorElRef/webAlignRef above.
  const wrapAnchorElRef = useRef<HTMLElement | null>(null);
  const wrapAlignRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  // Same live-position re-measurement as the web/wrap anchors above, for the
  // footer logo the rig finally settles onto — it isn't `sticky`, but
  // re-measuring it live costs nothing and survives any late layout shift.
  const footerLogoElRef = useRef<HTMLElement | null>(null);
  const footerAlignRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const parkedAtWrapRef = useRef(false);
  /** True once the rig has reached the end of the trace and settled onto the
   * footer's own logo mark — the render branch below hides the legs for this
   * pose so the rig's chip-glyph body reads as *becoming* the logo, not as a
   * spider merely sitting next to it. */
  const parkedAtFooterRef = useRef(false);
  const wrapGroupRef = useRef<SVGGElement>(null);
  const wrapTrailRef = useRef<SVGPathElement>(null);
  const cocoonRingRefs = useRef<(SVGCircleElement | null)[][]>([]);
  const cocoonActiveRefs = useRef<(SVGCircleElement | null)[]>([]);
  const cocoonLabelRefs = useRef<(SVGTextElement | null)[]>([]);
  const lastProblemsSolvedRef = useRef(-1);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const rig = createRig();
    const introStart = performance.now();
    let smoothY = -1;
    let prevD = 0;
    // The trunk's own stroke used to keep growing with raw scroll position
    // even while the rig had detoured onto the web/wrap zone's own paths —
    // a visibly growing line with nothing at its tip. This freezes its
    // *displayed* length at the zone's entry length while parked there, then
    // eases (not snaps) toward the live value once the rig is back on the
    // trunk, same lerp idiom as `smoothY`/the rig's own heading/scale.
    let trunkDisplayLen = -1;
    let mouseDoc: [number, number] | null = null;
    let reobserveTimer: ReturnType<typeof setTimeout> | undefined;
    let revealObserver: IntersectionObserver | null = null;

    const onMove = (e: PointerEvent) => {
      mouseDoc = [e.clientX, e.clientY + window.scrollY];
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // Hero "glance": while a pillar card or CTA button is hovered, the rig
    // looks toward IT instead of the raw cursor (see the `atRest` heading
    // branch in `tick()`) — reads as the rig noticing the page, not just
    // chasing the pointer. Listeners are attached once; these elements are
    // part of the hero's static markup, not conditionally rendered.
    let glanceEl: HTMLElement | null = null;
    const glanceTargets = Array.from(
      document.querySelectorAll<HTMLElement>(
        '#hero-pillars [data-mascot-card], #hero a[href="#cta"], #hero a[href$="/portfolio"]',
      ),
    );
    const onGlanceEnter = (e: Event) => {
      glanceEl = e.currentTarget as HTMLElement;
    };
    const onGlanceLeave = (e: Event) => {
      if (glanceEl === e.currentTarget) glanceEl = null;
    };
    for (const el of glanceTargets) {
      el.addEventListener("pointerenter", onGlanceEnter);
      el.addEventListener("pointerleave", onGlanceLeave);
    }

    function layout() {
      const vw = document.documentElement.clientWidth;
      const scrollY = window.scrollY;
      const docBox = (el: Element) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left,
          y: r.top + scrollY,
          w: r.width,
          h: r.height,
          cx: r.left + r.width / 2,
          b: r.bottom + scrollY,
          r: r.right,
        };
      };

      const anchor = document.querySelector("[data-hero-spider-anchor]");
      const heroSection = document.getElementById("hero");
      const content =
        document.getElementById("hero-pillars") ??
        document.getElementById("services");
      if (!anchor || !heroSection || !content) return;

      const contentBox = content.getBoundingClientRect();
      const laneL = Math.max(10, Math.round(contentBox.left / 2));
      const laneR = Math.min(vw - 10, Math.round((contentBox.right + vw) / 2));
      const mobile = vw < 760;
      // The lane is a hard ceiling on the trunk-walking rig's size (same idea
      // as the original design's corridor math): fill as much of the margin
      // as will fit without clipping, up to a cap so it doesn't dominate wide
      // viewports.
      const trunkBudget = (laneL - LANE_EDGE) / RIG_HALF_SPAN;
      const trunkScale = Math.max(
        mobile ? TRUNK_SCALE_MIN_MOBILE : TRUNK_SCALE_MIN,
        Math.min(mobile ? TRUNK_SCALE_MAX_MOBILE : TRUNK_SCALE_MAX_DESKTOP, trunkBudget),
      );
      // Phones have almost no margin, so the minimum scale alone still leaves the legs past the screen
      // edge: pull the lanes in just far enough to keep the whole rig visible.
      const rigHalf = Math.ceil(RIG_HALF_SPAN * trunkScale) + 2;
      const L = Math.max(laneL, rigHalf);
      const R = Math.min(laneR, vw - rigHalf);

      // --- the spider's intro: off-screen beyond the hero's corner, down to the anchor ---
      const heroBox = docBox(heroSection);
      const anchorBox = docBox(anchor);
      const heroMobile = heroBox.w < 1024;
      const heroScale = Math.max(
        HERO_SCALE_MIN,
        Math.min(HERO_SCALE_MAX, (Math.min(anchorBox.w, anchorBox.h) / RIG_SPAN) * 0.82),
      );
      const tx = Math.round(anchorBox.cx);
      const ty = Math.round(anchorBox.y + anchorBox.h / 2);
      const sx = heroMobile ? Math.min(heroBox.x + heroBox.w + 40, tx + heroBox.w * 0.3) : heroBox.x + heroBox.w + 90;
      const sy = heroBox.y - 80;
      const cx = heroMobile ? tx + (sx - tx) * 0.2 : tx + (sx - tx) * 0.22;
      const cy = sy + (ty - sy) * 0.18;
      const introPts: [number, number][] = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const u = 1 - t;
        introPts.push([u * u * sx + 2 * u * t * cx + t * t * tx, u * u * sy + 2 * u * t * cy + t * t * ty]);
      }

      // --- the trunk: from the anchor, down through every section ---
      const raw: [number, number][] = [...introPts];
      let x = tx;
      let y = ty;
      const vTo = (ny: number) => {
        y = Math.max(y, ny);
        raw.push([x, y]);
      };
      const hTo = (nx: number) => {
        x = nx;
        raw.push([x, y]);
      };
      const lengthSoFar = () => {
        let len = 0;
        for (let i = 1; i < raw.length; i++)
          len +=
            Math.abs(raw[i][0] - raw[i - 1][0]) +
            Math.abs(raw[i][1] - raw[i - 1][1]);
        return len;
      };

      const branches: Branch[] = [];
      const pads: Pad[] = [];
      const targets: Target[] = [];

      const corner = () => pads.push({ x, y, r: 3, atLen: lengthSoFar() });
      const cross = (toX: number, atY: number) => {
        vTo(atY);
        corner();
        hTo(toX);
        corner();
      };

      // Taps every row of cards in a grid: a bus in the gap above the row and a
      // short drop onto each card, nearest card first. Stops 3px shy of the
      // card's top so sub-pixel measurement drift never pokes inside it.
      const tapGrid = (
        container: Element | null,
        opts: { selector?: string; light?: boolean } = {},
      ) => {
        if (!container) return;
        const { selector = "[data-mascot-card]", light = true } = opts;
        const cards = Array.from(container.querySelectorAll<HTMLElement>(selector))
          .map((el) => ({ el, box: docBox(el) }))
          .filter((c) => c.box.w > 0);
        const rows: { top: number; bottom: number; items: typeof cards }[] = [];
        for (const c of cards.sort((a, b) => a.box.y - b.box.y)) {
          const row = rows.find((r) => Math.abs(r.top - c.box.y) < 12);
          if (row) {
            row.items.push(c);
            row.bottom = Math.max(row.bottom, c.box.b);
          } else rows.push({ top: c.box.y, bottom: c.box.b, items: [c] });
        }
        rows.forEach((row, ri) => {
          const jy =
            ri === 0 ? row.top - 26 : (rows[ri - 1].bottom + row.top) / 2;
          vTo(jy);
          pads.push({ x, y: jy, r: 3, atLen: lengthSoFar() });
          const lane = x;
          row.items
            .sort(
              (a, b) => Math.abs(a.box.cx - lane) - Math.abs(b.box.cx - lane),
            )
            .forEach((c, i) => {
              const targetY = c.box.y - 3;
              const len = Math.abs(c.box.cx - lane) + (targetY - jy);
              const index = branches.length;
              branches.push({
                d: `M${lane} ${jy}H${c.box.cx}V${targetY}`,
                len,
                startY: jy + Math.min(i, 3) * BRANCH_STAGGER,
              });
              pads.push({ x: c.box.cx, y: targetY, r: 3.5, branch: index });
              if (light) targets.push({ el: c.el, branch: index });
            });
          vTo(row.bottom + 8);
        });
      };

      const section = (id: string) => document.getElementById(id);
      // A relayout can land while a sticky row is partway down its track. Measure from where the row naturally
      // starts, or scrolling back up the trunk ends far away from the scene it should be tied to.
      const stuckBy = (row: Element) => docBox(row).y - docBox(row.parentElement!).y;

      // 1. down from the anchor, then across into the left lane
      const pillars = section("hero-pillars");
      // Targets the exact same y `tapGrid` below computes for this row's own
      // bus line (row.top - 26, and here row.top === the grid's own top,
      // since hero-pillars is one row with no extra leading padding) - not a
      // separate, nearby-but-different y. The two used to read as one
      // glitchy doubled stroke (~30-50px apart): both are "arrive just above
      // the row" moves, so landing on the identical y merges them into one
      // continuous line instead of needing to separate two parallel ones -
      // and there's no real headroom to separate them anyway, this close
      // under the hero's own CTA buttons.
      cross(L, pillars ? docBox(pillars).y - 26 : anchorBox.b + 40);

      // 2. hero pillars, left lane
      tapGrid(pillars);

      // 2.5 how-we-think — the rig dwells at the web's centre while it's
      // woven step by step, then again while a few insects fly in and stick.
      const webZone = (() => {
        const weaveSection = document.getElementById("web-weave");
        const anchorEl = document.querySelector<HTMLElement>("#web-weave [data-web-anchor]");
        if (!weaveSection || !anchorEl) return null;
        webAnchorElRef.current = anchorEl;
        const row = anchorEl.parentElement!;
        const box = docBox(anchorEl);
        box.y -= stuckBy(row);
        const r = Math.min(box.w, box.h) * 0.42;
        const webGeo = buildWeb(box.cx, box.y + box.h * 0.5, r, 10);
        // The anchor is the tallest item in a vertically-centred row, so its
        // own top sits well below where the section (and its text) actually
        // starts. Timing the animation off the SECTION's bounds instead of
        // the anchor's keeps it in sync with when the reader can see it.
        const sectionBox = docBox(weaveSection);
        const top = sectionBox.y;
        const bottom = sectionBox.b;
        // Route the trunk's own line through the EXACT points the rig docks
        // at (the bridge's first point to arrive, the capture spiral's last
        // point to leave from) rather than a generic (box.cx, top)/(box.cx,
        // bottom) guess — those used to land close-but-not-identical to
        // where `webActiveSegment`'s walk actually starts/ends, so the rig
        // would visibly pop between the trunk's line and the web's own
        // geometry the instant it parked or un-parked.
        const dockIn = webGeo.bridge.pts[0];
        const dockOut = webGeo.capture.pts[webGeo.capture.pts.length - 1];
        // No thread over the text. Beside the web (desktop): cross in the empty strip above the row, then drop
        // down onto the web. Stacked above it (phones, tablets): pass the text in the page margin, then cross below it.
        const sideBySide = box.x > docBox(row).cx;
        cross(sideBySide ? dockIn[0] : laneL, top);
        cross(dockIn[0], dockIn[1]);
        const entryX = dockIn[0];
        const entryY = dockIn[1];
        vTo(Math.max(dockOut[1], entryY));
        hTo(dockOut[0]);
        const exitX = dockOut[0];
        const exitY = Math.max(dockOut[1], entryY);
        // Stacked: leave through the margin too, or the way down runs through the step list and the next section's text.
        if (!sideBySide) cross(laneL, box.y + box.h + 20);
        vTo(bottom);
        // Side by side, no `cross(L, ...)` here: "Problems We Solve" immediately follows
        // with its own `cross(gridCx, top)`, so detouring through the left
        // lane first just produced a pointless left-then-right jog sitting
        // in the blank runway below the sticky weave panel — let that next
        // cross carry the line straight across instead.
        // Name each caught bug after one of "Problems We Solve"'s problems
        // (same strings already rendered there via [data-mascot-tag]) so
        // they read as "the spider catches your problems", not just as
        // anonymous dots.
        const problemNames = Array.from(document.querySelectorAll<HTMLElement>("[data-mascot-tag]")).map(
          (el) => el.dataset.mascotTag || el.textContent || "",
        );
        return {
          geo: webGeo,
          top,
          bottom,
          entryX,
          entryY,
          exitX,
          exitY,
          entryLen: 0,
          exitLen: 0,
          stepEls: Array.from(document.querySelectorAll<HTMLElement>("#web-weave [data-weave-step]")),
          bugLabels: Array.from({ length: HOW_WE_THINK_BUG_COUNT }, (_, i) => problemNames[i % (problemNames.length || 1)] ?? ""),
          // Legs reach to about half the web's own radius — plausible as
          // "sitting at the hub", short of overlapping the outer frame.
          scale: Math.max(WEB_SCALE_MIN, Math.min(WEB_SCALE_MAX, (r * 0.5) / RIG_HALF_SPAN)),
          walkPaths: [
            mkPath(webGeo.bridge.pts),
            mkPath(webGeo.yFrame.pts),
            mkPath(webGeo.frame.pts),
            mkPath(webGeo.radialsWalk.pts),
            mkPath(webGeo.auxiliary.pts),
            mkPath(webGeo.capture.pts),
          ],
        };
      })();

      // 2.6 problems-we-solve — a grid of cocoon icons, one per problem; the
      // rig dwells at the grid's centre again while they're spun in turn.
      const wrapZone = (() => {
        const wrapSection = document.getElementById("problems-we-solve");
        const wrapAnchorEl = document.querySelector<HTMLElement>("#problems-we-solve [data-wrap-anchor]");
        const cardEls = Array.from(document.querySelectorAll<HTMLElement>("#problems-we-solve [data-wrap-card]"));
        if (!wrapSection || !wrapAnchorEl || !cardEls.length) return null;
        wrapAnchorElRef.current = wrapAnchorEl;
        const row = wrapAnchorEl.parentElement!;
        const stuck = stuckBy(row);
        const anchorBox = docBox(wrapAnchorEl);
        anchorBox.y -= stuck;
        const sectionBox = docBox(wrapSection);
        const top = sectionBox.y;
        const bottom = sectionBox.b;
        const cards = cardEls.map((el) => {
          const b = docBox(el);
          return { cx: b.cx, cy: b.y - stuck + b.h / 2, size: Math.min(b.w, b.h), label: el.dataset.wrapLabel ?? "" };
        });
        // Same fix as the web zone above: dock the trunk's own line onto the
        // exact first/last cocoon centres `wrapActivePose` parks the rig at,
        // instead of a generic (gridCx, top)/(gridCx, bottom) guess that
        // landed close-but-not-identical to them.
        const dockIn = cards[0];
        const dockOut = cards[cards.length - 1];
        cross(dockIn.cx, dockIn.cy);
        const entryX = dockIn.cx;
        const entryY = dockIn.cy;
        vTo(Math.max(dockOut.cy, entryY));
        hTo(dockOut.cx);
        const exitX = dockOut.cx;
        const exitY = Math.max(dockOut.cy, entryY);
        // Stacked: leave through the margin, or the way down crosses the problem tags (same as the web zone).
        if (anchorBox.x < docBox(row).cx) cross(laneL, anchorBox.y + anchorBox.h + 20);
        vTo(bottom);
        cross(L, bottom + 20);
        // Legs reach to about the cocoon's own outer ring radius (same
        // r0/step formula the rendered rings below use) — the smallest card
        // in the grid, so the rig never outgrows the tightest cocoon.
        const minCardSize = Math.min(...cards.map((c) => c.size));
        const outerRingR = minCardSize * 0.4 + 10;
        const trailCum = [0];
        for (let i = 1; i < cards.length; i++) {
          trailCum.push(
            trailCum[i - 1] + Math.hypot(cards[i].cx - cards[i - 1].cx, cards[i].cy - cards[i - 1].cy),
          );
        }
        return {
          trail: {
            d: cards.map((c, i) => `${i ? "L" : "M"}${c.cx.toFixed(1)} ${c.cy.toFixed(1)}`).join(""),
            len: trailCum[trailCum.length - 1] || 0,
            cum: trailCum,
          },
          top,
          bottom,
          entryX,
          entryY,
          exitX,
          exitY,
          entryLen: 0,
          scale: Math.max(WRAP_SCALE_MIN, Math.min(WRAP_SCALE_MAX, outerRingR / RIG_HALF_SPAN)),
          exitLen: 0,
          cards,
          anchorCx: anchorBox.cx,
          anchorCy: anchorBox.y + anchorBox.h / 2,
          walkPaths: cards.slice(0, -1).map((c, i) => mkPath([[c.cx, c.cy], [cards[i + 1].cx, cards[i + 1].cy]])),
          tagEls: Array.from(document.querySelectorAll<HTMLElement>("#problems-we-solve [data-mascot-tag]")),
        };
      })();

      // 3. services, left lane
      tapGrid(section("services"));

      // 4. trusted / why — cross to the right lane at the section's top padding
      const trusted = section("trusted");
      if (trusted) cross(R, docBox(trusted).y + 28);
      tapGrid(section("trusted-grid"));
      tapGrid(section("why-cards"));

      // 5. process — the trace becomes the timeline rail, then exits left
      const steps = section("process-steps");
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>("#process [data-mascot-node]"),
      );
      if (steps && nodes.length) {
        const stepsBox = docBox(steps);
        const spineX = docBox(nodes[0]).cx;
        cross(spineX, stepsBox.y - 36);
        for (const node of nodes) {
          const nb = docBox(node);
          vTo(nb.y + nb.h / 2);
          targets.push({ el: node, y: nb.y + nb.h / 2 });
        }
        for (const card of Array.from(
          document.querySelectorAll<HTMLElement>("#process [data-mascot-step]"),
        )) {
          const cb = docBox(card);
          targets.push({ el: card, y: cb.y + cb.h / 2 });
        }
        cross(L, stepsBox.b + 28);
      }

      // 6. results / portfolio, left lane
      tapGrid(section("results-grid"));
      tapGrid(section("portfolio-grid"));

      // 7. testimonials / stack / blog, right lane
      const testimonials = section("testimonials") ?? section("stack");
      if (testimonials) cross(R, docBox(testimonials).y + 28);
      tapGrid(section("testimonials-grid"));
      tapGrid(section("stack-grid"));
      tapGrid(section("blog-grid"));

      // 8. faq — side taps into each row
      for (const row of Array.from(
        document.querySelectorAll<HTMLElement>("[data-faq-row]"),
      )) {
        const rb = docBox(row);
        const jy = rb.y + Math.min(30, rb.h / 2);
        vTo(jy);
        const lane = x;
        const edge = lane > rb.cx ? rb.r : rb.x;
        const index = branches.length;
        branches.push({
          d: `M${lane} ${jy}H${edge}`,
          len: Math.abs(edge - lane),
          startY: jy,
        });
        pads.push({ x: edge, y: jy, r: 3, branch: index });
      }

      // 9. cta — turn in above the card and light it
      const cta = section("cta-card");
      if (cta) {
        const cb = docBox(cta);
        cross(cb.cx, cb.y - 72);
        vTo(cb.y);
        pads.push({ x, y, r: 6, atLen: lengthSoFar() });
        targets.push({ el: cta, y: cb.y });
      }

      // 10. footer — a rail above the columns, a stub into each, and the
      // trace's terminus on the footer's own logo mark: the rig settles
      // there, taking its place as the logo rather than stopping beside it.
      const footerCols = section("footer-cols");
      const footerLogoEl = document.querySelector<HTMLElement>("[data-footer-logo]");
      let footerDock: Geometry["footerDock"] = null;
      if (footerCols) {
        cross(L, docBox(footerCols).y - 30);
        // Dock onto the logo BEFORE tapping the rest of the grid: the logo
        // sits near the row's top, but the grid's other columns (contact
        // info especially) run well below it, and `vTo`'s monotonic-y means
        // a cross() issued after tapping them could never travel back up to
        // the logo — it would silently clamp to wherever tapGrid left off,
        // landing well past the actual logo. Docking first, while the pen is
        // still above the whole row, is the only order that can reach it.
        if (footerLogoEl) {
          footerLogoElRef.current = footerLogoEl;
          const logoBox = docBox(footerLogoEl);
          const dockCx = logoBox.cx;
          const dockCy = logoBox.y + logoBox.h / 2;
          cross(dockCx, dockCy);
          pads.push({ x, y, r: 6, atLen: lengthSoFar() });
          footerDock = { cx: dockCx, cy: dockCy, scale: logoBox.w / RIG_BODY_LOCAL_WIDTH };
        }
        tapGrid(footerCols, { selector: ":scope > *", light: false });
      }
      if (!footerDock) {
        const footerBar = section("footer-bar");
        if (footerBar) {
          const bar = docBox(footerBar);
          vTo(bar.y + bar.h / 2);
          pads.push({ x, y, r: 6, atLen: lengthSoFar() });
        }
      }

      // The playhead at scroll 0 — nothing in the trunk is drawn until the
      // reader scrolls (the intro plays on its own timer regardless).
      const revealFrom = window.innerHeight * 0.62;
      // …and it runs out at the page bottom, so a branch low on the page has
      // to start early enough to finish.
      const lastPlay = document.documentElement.scrollHeight - 24;
      for (const b of branches) {
        b.startY = Math.max(
          revealFrom,
          Math.min(b.startY, lastPlay - branchDuration(b.len)),
        );
      }

      const trace = buildTrace(raw, revealFrom, introPts.length);
      const introCount = introPts.length;
      const introLen = trace.cum[introCount - 1];
      // The dock points above were chosen in document-(x,y) terms; translate
      // them to arc-length now that the trace exists, so `tick()` can freeze
      // the trunk's own reveal at exactly the length it had on arrival,
      // instead of letting it keep advancing with scroll while the rig is
      // off riding the zone's own paths (the "orphan line with nothing at
      // its tip" bug). This must find the EXACT cumulative length to that
      // vertex via `trace.points`/`trace.cum` — `trace.dAtY` is the wrong
      // tool here: for a horizontal run it deliberately widens the vertex's
      // scroll "key" into a window (so the cross-over draws progressively
      // with scroll instead of snapping), and since entry/exitY sit at that
      // window's exact centre, `dAtY(entryY)` returns a length only halfway
      // through the cross — the trunk would freeze mid-crossing, nowhere
      // near the dock point it's meant to land on.
      const lenAtVertex = (x: number, y: number): number => {
        for (let i = 0; i < trace.points.length; i++) {
          const [px, py] = trace.points[i];
          if (Math.abs(px - x) < 0.5 && Math.abs(py - y) < 0.5) return trace.cum[i];
        }
        return trace.dAtY(y);
      };
      if (webZone) {
        webZone.entryLen = lenAtVertex(webZone.entryX, webZone.entryY);
        webZone.exitLen = lenAtVertex(webZone.exitX, webZone.exitY);
      }
      if (wrapZone) {
        wrapZone.entryLen = lenAtVertex(wrapZone.entryX, wrapZone.entryY);
        wrapZone.exitLen = lenAtVertex(wrapZone.exitX, wrapZone.exitY);
      }
      const next: Geometry = {
        trace,
        branches,
        pads,
        docHeight: document.documentElement.scrollHeight,
        introPathD: pathD(trace.points.slice(0, introCount)),
        introLen,
        introEndAngle: trace.at(introLen).a,
        trunkPathD: pathD(trace.points.slice(introCount - 1)),
        trunkLen: trace.length - introLen,
        heroScale,
        heroMobile,
        trunkScale,
        webZone,
        wrapZone,
        footerDock,
      };
      geoRef.current = next;
      targetsRef.current = targets;
      setGeo(next);

      // Cards/steps animate into place on scroll-reveal (translate/scale from
      // Framer Motion); a card measured before that settles gets a stale box,
      // which is what let branches land inside a card instead of on its edge.
      // Re-measure shortly after anything we care about actually reveals.
      revealObserver?.disconnect();
      const watched = document.querySelectorAll<HTMLElement>(
        "[data-mascot-card], [data-mascot-step], [data-mascot-node]",
      );
      if (watched.length) {
        revealObserver = new IntersectionObserver(
          (entries) => {
            let any = false;
            for (const entry of entries) {
              if (entry.isIntersecting) {
                revealObserver?.unobserve(entry.target);
                any = true;
              }
            }
            if (any) {
              if (reobserveTimer) clearTimeout(reobserveTimer);
              // Longer than the 0.55s reveal transition, so the re-measure
              // reads the settled position, not mid-animation.
              reobserveTimer = setTimeout(relayout, 650);
            }
          },
          { rootMargin: "0px 0px -10% 0px" },
        );
        watched.forEach((el) => revealObserver!.observe(el));
      }
    }

    function tick() {
      const g = geoRef.current;
      if (!g) return;
      // Set inside the webZone block below, read by the rig.update() branch
      // further down: which thread's tip (if any) the rig should ride this frame.
      let webRigPose: { path: MascotPath; d: number } | null = null;
      let webWeaving = false;
      // Same idea for the wrap (cocoon-grid) zone: which cocoon to be at, or
      // which gap to be walking across, this frame.
      let wrapRigPose: { path: MascotPath; d: number } | null = null;
      let wrapWalking = false;
      const vh = window.innerHeight;
      const scrollY = window.scrollY;
      // The playhead normally leads the viewport's top by 62% of its height,
      // which leaves the last 38% — the footer — forever out of reach. Over
      // the final screenful it eases down to the viewport's bottom edge so the
      // trace finishes exactly as the page does.
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
      const tail =
        clamp01((scrollY - (maxScroll - vh)) / vh) * clamp01(scrollY / maxScroll);
      const playY = scrollY + vh * (0.62 + 0.38 * tail);
      smoothY =
        reduced || smoothY < 0
          ? reduced
            ? playY
            : 0
          : smoothY + (playY - smoothY) * 0.16;

      const rawShown = g.trace.dAtY(smoothY);

      // Intro plays on its own clock; scrolling can only push the spider
      // further than the intro has reached, never hold it back.
      const introT = reduced ? 1 : Math.min(1, (performance.now() - introStart) / INTRO_MS);
      const introEase = 1 - Math.pow(1 - introT, 3);
      const introD = introEase * g.introLen;
      const d = Math.max(introD, rawShown);

      // The rig: large and resting at the hero anchor until it has somewhere
      // to walk to, then it shrinks down to trunk scale as it heads off —
      // and parks again, idling at the centre of either web scene (or the
      // footer logo), while it's in frame. Computed here (rather than down
      // by `setSnapshot`, where this used to live) so the trunk-reveal freeze
      // below can use it too.
      const atRest = Math.abs(d - g.introLen) < 0.5;
      const parkedAtWeb =
        !!g.webZone && smoothY >= g.webZone.top && smoothY <= g.webZone.bottom && !atRest;
      parkedAtWebRef.current = parkedAtWeb;
      const parkedAtWrap =
        !!g.wrapZone && smoothY >= g.wrapZone.top && smoothY <= g.wrapZone.bottom && !atRest;
      parkedAtWrapRef.current = parkedAtWrap;
      const atFooterDock = !!g.footerDock && d >= g.trace.length - 0.5;
      parkedAtFooterRef.current = atFooterDock;
      if (g.footerDock) {
        const logoRect = footerLogoElRef.current?.getBoundingClientRect();
        if (logoRect) {
          const liveCx = logoRect.left + logoRect.width / 2;
          const liveCy = logoRect.top + logoRect.height / 2 + window.scrollY;
          footerAlignRef.current = { dx: liveCx - g.footerDock.cx, dy: liveCy - g.footerDock.cy };
        }
      }
      const parked = atRest || parkedAtWeb || parkedAtWrap || atFooterDock;

      const introProgress = g.introLen > 0 ? Math.min(1, Math.max(introEase, rawShown / g.introLen)) : 1;
      if (introLineRef.current) {
        introLineRef.current.style.strokeDashoffset = String(g.introLen * (1 - introProgress));
      }

      const trunkShownLive = Math.max(0, Math.min(g.trunkLen, rawShown - g.introLen));
      // While parked at the web or wrap zone, cap the trunk's own displayed
      // length at the zone's entry length — otherwise it keeps growing with
      // raw scroll position while the rig has detoured onto the zone's own
      // paths, drawing a line with nothing at its tip. `trunkDisplayLen`
      // eases toward the (possibly now much further along) live value once
      // the rig returns to the trunk, instead of snapping.
      let trunkTarget = trunkShownLive;
      if (parkedAtWeb && g.webZone) {
        trunkTarget = Math.min(trunkShownLive, g.webZone.entryLen - g.introLen);
      } else if (parkedAtWrap && g.wrapZone) {
        trunkTarget = Math.min(trunkShownLive, g.wrapZone.entryLen - g.introLen);
      }
      if (reduced || trunkDisplayLen < 0) {
        trunkDisplayLen = trunkTarget;
      } else {
        trunkDisplayLen += (trunkTarget - trunkDisplayLen) * 0.12;
      }
      const trunkShown = trunkDisplayLen;
      for (const el of [trunkLitRef.current, trunkGlowRef.current]) {
        if (el) el.style.strokeDashoffset = String(Math.max(0, g.trunkLen - trunkShown));
      }

      const branchP = g.branches.map((b) =>
        Math.max(0, Math.min(1, (smoothY - b.startY) / branchDuration(b.len))),
      );
      branchP.forEach((p, i) => {
        const el = branchEls.current[i];
        if (el) el.style.strokeDashoffset = String(g.branches[i].len * (1 - p));
      });

      g.pads.forEach((pad, i) => {
        const el = padEls.current[i];
        if (!el) return;
        const on =
          pad.branch !== undefined
            ? branchP[pad.branch] >= 1
            : g.introLen + trunkShown >= (pad.atLen ?? 0) - 1;
        el.setAttribute("fill", on ? MASCOT_ACCENT : "#050505");
        el.setAttribute("opacity", on ? "1" : "0");
      });

      for (const t of targetsRef.current) {
        const on =
          t.branch !== undefined ? branchP[t.branch] >= 1 : smoothY >= (t.y ?? 0);
        const v = on ? "1" : "0";
        if (t.el.dataset.mascotLit !== v) t.el.dataset.mascotLit = v;
      }

      // "How We Think": the web is woven step by step, then a few anonymous
      // insects fly in and stick — purely illustrative of the structure.
      if (g.webZone) {
        const zone = g.webZone;
        const p = clamp01((smoothY - zone.top) / Math.max(1, zone.bottom - zone.top));
        const envelope = Math.max(0, Math.min(1, p * 6) * (1 - Math.max(0, p - 1) / 0.25));

        // The anchor row is `sticky`, so its document position tracks the
        // live scroll — re-measure it every tick and translate the (still
        // statically-built) web geometry onto wherever it actually is now.
        const anchorRect = webAnchorElRef.current?.getBoundingClientRect();
        if (anchorRect) {
          const liveCx = anchorRect.left + anchorRect.width / 2;
          const liveCy = anchorRect.top + anchorRect.height / 2 + window.scrollY;
          webAlignRef.current = { dx: liveCx - zone.geo.cx, dy: liveCy - zone.geo.cy };
        }
        if (webGroupRef.current) {
          webGroupRef.current.style.opacity = String(envelope);
          webGroupRef.current.style.transform = `translate(${webAlignRef.current.dx.toFixed(1)}px, ${webAlignRef.current.dy.toFixed(1)}px)`;
        }

        // Weaving: bridge, Y-frame, frame, radials, auxiliary spiral, capture
        // spiral, in that order — narrated by the step list, each item
        // lighting up as its stage completes. Reduced motion shows the
        // finished web (and, below, the already-stuck bugs) with no tweening.
        const weaveP = reduced ? 1 : clamp01(p / WEB_WEAVE_FRACTION);
        const rv = webReveal(zone.geo, weaveP);
        if (webBridgeRef.current) webBridgeRef.current.style.strokeDashoffset = String(rv.bridgeOffset);
        if (webYFrameRef.current) webYFrameRef.current.style.strokeDashoffset = String(rv.yFrameOffset);
        if (webFrameRef.current) webFrameRef.current.style.strokeDashoffset = String(rv.frameOffset);
        rv.spokeOffsets.forEach((off, i) => {
          const el = webSpokeRefs.current[i];
          if (el) el.style.strokeDashoffset = String(off);
        });
        if (webAuxiliaryRef.current) webAuxiliaryRef.current.style.strokeDashoffset = String(rv.auxiliaryOffset);
        if (webCaptureRef.current) webCaptureRef.current.style.strokeDashoffset = String(rv.captureOffset);
        const stepCount = zone.stepEls.length || 1;
        zone.stepEls.forEach((el, i) => {
          const on = weaveP >= (i + 1) / stepCount - 0.001;
          const v = on ? "1" : "0";
          if (el.dataset.mascotLit !== v) el.dataset.mascotLit = v;
        });

        // The rig rides the tip of whichever thread is actively being drawn;
        // once the whole web is built it parks at the capture spiral's end
        // (its innermost point, by the hub) for the bug-catching phase.
        if (weaveP < 1) {
          const active = webActiveSegment(zone.geo, weaveP);
          webRigPose = { path: zone.walkPaths[active.stage], d: active.localP * active.len };
          webWeaving = true;
        } else {
          webRigPose = { path: zone.walkPaths[5], d: zone.geo.capture.len };
          webWeaving = false;
        }

        // Catching: only once the web is fully built, a few insects fly in
        // and land on the capture spiral in sequence.
        const bugP = reduced ? 1 : clamp01((p - WEB_WEAVE_FRACTION) / (1 - WEB_WEAVE_FRACTION));
        const bugs = computeBugs(zone.geo, HOW_WE_THINK_BUG_COUNT, bugP);
        bugs.forEach((bug, i) => {
          const el = webBugRefs.current[i];
          if (el) {
            el.setAttribute(
              "transform",
              `translate(${bug.x.toFixed(1)} ${bug.y.toFixed(1)}) scale(${bug.scale.toFixed(3)})`,
            );
            el.setAttribute("opacity", String(bug.opacity));
          }
        });
      }

      // "Problems We Solve": one cocoon icon per problem, spun ring by ring,
      // one cocoon at a time, as the rig works its way across the grid.
      if (g.wrapZone) {
        const zone = g.wrapZone;
        const p = clamp01((smoothY - zone.top) / Math.max(1, zone.bottom - zone.top));
        const envelope = Math.max(0, Math.min(1, p * 6) * (1 - Math.max(0, p - 1) / 0.25));

        // The anchor row is `sticky`, so its document position tracks the
        // live scroll — re-measure it every tick and translate the (still
        // statically-built) cocoon positions onto wherever it actually is now.
        const wrapAnchorRect = wrapAnchorElRef.current?.getBoundingClientRect();
        if (wrapAnchorRect) {
          const liveCx = wrapAnchorRect.left + wrapAnchorRect.width / 2;
          const liveCy = wrapAnchorRect.top + wrapAnchorRect.height / 2 + window.scrollY;
          wrapAlignRef.current = { dx: liveCx - zone.anchorCx, dy: liveCy - zone.anchorCy };
        }
        if (wrapGroupRef.current) {
          wrapGroupRef.current.style.opacity = String(envelope);
          wrapGroupRef.current.style.transform = `translate(${wrapAlignRef.current.dx.toFixed(1)}px, ${wrapAlignRef.current.dy.toFixed(1)}px)`;
        }

        const states = computeCocoonGrid(zone.cards.length, RINGS_PER_COCOON, p);
        let solved = 0;
        states.forEach((state, i) => {
          state.ringOffsets.forEach((off, r) => {
            const el = cocoonRingRefs.current[i]?.[r];
            if (el) el.style.strokeDashoffset = String(off);
          });
          const activeEl = cocoonActiveRefs.current[i];
          if (activeEl) activeEl.style.opacity = state.active ? "0.3" : "0";
          const tag = zone.tagEls[i];
          if (tag) {
            const v = state.done ? "1" : "0";
            if (tag.dataset.mascotLit !== v) tag.dataset.mascotLit = v;
          }
          const labelEl = cocoonLabelRefs.current[i];
          if (labelEl) {
            labelEl.style.opacity = state.done ? "1" : "0.4";
            labelEl.style.fill = state.done ? MASCOT_ACCENT : "var(--muted)";
          }
          if (state.done) solved++;
        });
        if (solved !== lastProblemsSolvedRef.current) {
          lastProblemsSolvedRef.current = solved;
          mascotBus.setMeta("problems-solved", { count: solved, total: states.length });
        }

        // The rig travels cocoon to cocoon in turn: dwelling at whichever
        // one is currently being spun (matching `states[i].active` above),
        // walking the gap to the next one in between, settling at the last
        // cocoon once all are done.
        if (zone.walkPaths.length > 0) {
          const pose = wrapActivePose(zone.cards.length, p);

          // Draw the trail out to exactly where the rig has reached, so the
          // thread always terminates under the spider rather than behind it.
          const { cum, len } = zone.trail;
          const reached =
            "dwellAt" in pose
              ? (cum[pose.dwellAt] ?? 0)
              : cum[pose.walkFrom] +
                ((cum[pose.walkFrom + 1] ?? cum[pose.walkFrom]) - cum[pose.walkFrom]) * pose.localP;
          if (wrapTrailRef.current) {
            wrapTrailRef.current.style.strokeDashoffset = String(Math.max(0, len - reached));
          }

          if ("dwellAt" in pose) {
            const i = pose.dwellAt;
            const wp = i === 0 ? zone.walkPaths[0] : zone.walkPaths[i - 1];
            wrapRigPose = { path: wp, d: i === 0 ? 0 : wp.length };
            wrapWalking = false;
          } else {
            const wp = zone.walkPaths[pose.walkFrom];
            wrapRigPose = { path: wp, d: pose.localP * wp.length };
            wrapWalking = true;
          }
        }
      }

      // The trunk's dock-in/out/footer points were routed through *static*
      // layout coordinates (see `dockIn`/`dockOut`/`footerDock` above), but
      // the web/wrap rows are `sticky` and the footer's true document
      // position can itself drift after first measurement (later reveal
      // animations changing page height) — either way, the live offset
      // (tracked just above via webAlignRef/wrapAlignRef/footerAlignRef, and
      // already applied to the web/cocoon decorations and the parked rig)
      // can be well over 100px away from that static point. The trunk itself
      // is one continuous document-space <path> with no such correction, so
      // without this it visibly detaches from the web/rig/footer logo at
      // exactly the points this fix is meant to keep connected. Apply
      // whichever offset is currently active to the whole trunk path too —
      // harmless for the rest of its length, which is off-screen at the time.
      const activeAlign = parkedAtWeb
        ? webAlignRef.current
        : parkedAtWrap
          ? wrapAlignRef.current
          : atFooterDock
            ? footerAlignRef.current
            : null;
      // The trunk's own dots move with it; a branch's dot stays on its card.
      const trunkDots = padEls.current.filter((_, i) => g.pads[i] && g.pads[i].branch === undefined);
      for (const el of [trunkLitRef.current, trunkGlowRef.current, ...trunkDots]) {
        if (el) {
          el.style.transform = activeAlign
            ? `translate(${activeAlign.dx.toFixed(1)}px, ${activeAlign.dy.toFixed(1)}px)`
            : "";
        }
      }

      const moving = !reduced && !parked && Math.abs(d - prevD) > 0.3;
      prevD = d;
      const scale = d <= g.introLen + 1 ? g.heroScale : g.trunkScale;
      // Dwelling at the web/cocoon set-pieces uses a scale fit to THAT local
      // geometry (see `WEB_SCALE_MIN/MAX`, `WRAP_SCALE_MIN/MAX`) rather than
      // the lane-width `trunkScale`, which is sized for the open margin the
      // rig otherwise walks in — reusing it here let the legs dwarf a web or
      // cocoon far smaller than that margin.
      const webScale = g.webZone?.scale ?? g.trunkScale;
      const wrapScale = g.wrapZone?.scale ?? g.trunkScale;
      const now = performance.now();
      const sway = Math.sin(now / 760) * 0.06;

      // Hero glance: looks toward whichever pillar card/CTA is hovered, else
      // the raw cursor, else just sways in place — clamped to a small arc
      // around `introEndAngle` so it reads as a head-turn, not a spin.
      let lookTarget: [number, number] | null = null;
      let restHeading = g.introEndAngle + sway;
      if (atRest && !reduced && finePointer && !g.heroMobile) {
        if (glanceEl) {
          const r = glanceEl.getBoundingClientRect();
          lookTarget = [r.left + r.width / 2, r.top + r.height / 2 + window.scrollY];
        } else {
          lookTarget = mouseDoc;
        }
        if (lookTarget) {
          const anchor = g.trace.at(g.introLen);
          const rawAngle = Math.atan2(lookTarget[1] - anchor.y, lookTarget[0] - anchor.x);
          const maxTurn = 0.55; // ~32°
          const delta = Math.max(-maxTurn, Math.min(maxTurn, angleDelta(g.introEndAngle, rawAngle)));
          restHeading = g.introEndAngle + delta + sway;
        }
      }

      // While parked at the web, ride the active thread's tip instead of the
      // main trunk trace — walking (gait-animated) while a thread is still
      // being drawn, planted once the web is complete and the rig is just
      // waiting out the bug-catching phase. Same idea while parked at the
      // cocoon grid: ride the gap between cocoons while walking to the next
      // one, planted while dwelling at whichever one is currently spinning.
      setSnapshot(
        parkedAtWeb && webRigPose
          ? rig.update(webRigPose.path, webRigPose.d, {
              scale: webScale,
              moving: !reduced && webWeaving,
              idle: reduced || !webWeaving,
              snap: reduced,
            })
          : parkedAtWrap && wrapRigPose
            ? rig.update(wrapRigPose.path, wrapRigPose.d, {
                scale: wrapScale,
                moving: !reduced && wrapWalking,
                idle: reduced || !wrapWalking,
                snap: reduced,
              })
            : atFooterDock && g.footerDock
              ? rig.update(mkPath([[g.footerDock.cx, g.footerDock.cy]]), 0, {
                  scale: g.footerDock.scale,
                  moving: false,
                  idle: !reduced,
                  // -90° makes `rotationDeg` (heading*180/π + 90) land on 0,
                  // i.e. upright — matching the footer's own static LogoMark
                  // instead of whatever angle the trunk arrived pointing at.
                  heading: -Math.PI / 2,
                  snap: reduced,
                })
              : rig.update(g.trace, d, {
                  scale,
                  moving,
                  idle: parked || !moving,
                  heading: reduced ? undefined : atRest ? restHeading : undefined,
                  reach: atRest && finePointer && !g.heroMobile ? lookTarget : null,
                  snap: reduced,
                }),
      );
    }

    const stopSettle = settleThenLayout(
      () => document.documentElement.clientWidth,
      () => {
        layout();
        tick();
      },
    );
    const relayout = createResizeDebouncer(() => {
      layout();
      tick();
    }, 80);
    const resizeObserver = new ResizeObserver(relayout);
    resizeObserver.observe(document.body);

    let lastPortfolioKey = "";
    const unsubscribeBus = mascotBus.subscribe(() => {
      const meta = mascotBus.getMeta<{ filter: string; count: number }>(
        "portfolio",
      );
      const key = meta ? `${meta.filter}:${meta.count}` : "";
      if (key !== lastPortfolioKey) {
        lastPortfolioKey = key;
        relayout();
      }
    });

    const stopTick = startTickLoop(tick);
    if (reduced) window.addEventListener("scroll", tick, { passive: true });

    return () => {
      stopSettle();
      resizeObserver.disconnect();
      revealObserver?.disconnect();
      if (reobserveTimer) clearTimeout(reobserveTimer);
      unsubscribeBus();
      stopTick();
      window.removeEventListener("scroll", tick);
      window.removeEventListener("pointermove", onMove);
      for (const el of glanceTargets) {
        el.removeEventListener("pointerenter", onGlanceEnter);
        el.removeEventListener("pointerleave", onGlanceLeave);
      }
    };
  }, []);

  if (!geo) return null;

  return (
    <svg
      aria-hidden="true"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: geo.docHeight,
        pointerEvents: "none",
        overflow: "visible",
        zIndex: -1,
      }}
    >
      <defs>
        <RigGlowFilterDefs />
      </defs>
      {/* Only the drawn part of the circuit is ever rendered — no preview of
          where the trace is headed. */}
      <g fill="none" strokeLinejoin="miter">
        <path
          ref={introLineRef}
          d={geo.introPathD}
          stroke={MASCOT_ACCENT}
          strokeWidth={1}
          opacity={0.55}
          strokeDasharray={geo.introLen}
          strokeDashoffset={geo.introLen}
        />
        <path
          ref={trunkGlowRef}
          d={geo.trunkPathD}
          stroke={MASCOT_ACCENT}
          strokeWidth={6}
          opacity={0.18}
          strokeDasharray={geo.trunkLen}
          strokeDashoffset={geo.trunkLen}
        />
        <path
          ref={trunkLitRef}
          d={geo.trunkPathD}
          stroke={MASCOT_ACCENT}
          strokeWidth={1.6}
          strokeDasharray={geo.trunkLen}
          strokeDashoffset={geo.trunkLen}
        />
        {geo.branches.map((b, i) => (
          <path
            key={`b${i}`}
            ref={(el) => {
              branchEls.current[i] = el;
            }}
            d={b.d}
            stroke={MASCOT_ACCENT}
            strokeWidth={1.2}
            strokeDasharray={b.len}
            strokeDashoffset={b.len}
          />
        ))}
      </g>
      {geo.pads.map((p, i) => (
        <circle
          key={`p${i}`}
          ref={(el) => {
            padEls.current[i] = el;
          }}
          cx={p.x}
          cy={p.y}
          r={p.r}
          stroke={MASCOT_ACCENT}
          strokeWidth={1.2}
          fill="#050505"
          opacity={0}
        />
      ))}
      {geo.webZone && (
        <g ref={webGroupRef} fill="none" strokeLinejoin="round" opacity={0}>
          <path
            ref={webBridgeRef}
            d={geo.webZone.geo.bridge.d}
            stroke={MASCOT_ACCENT}
            strokeWidth={0.9}
            opacity={0.5}
            strokeDasharray={geo.webZone.geo.bridge.len}
            strokeDashoffset={geo.webZone.geo.bridge.len}
          />
          <path
            ref={webYFrameRef}
            d={geo.webZone.geo.yFrame.d}
            stroke={MASCOT_ACCENT}
            strokeWidth={0.9}
            opacity={0.5}
            strokeDasharray={geo.webZone.geo.yFrame.len}
            strokeDashoffset={geo.webZone.geo.yFrame.len}
          />
          <path
            ref={webFrameRef}
            d={geo.webZone.geo.frame.d}
            stroke={MASCOT_ACCENT}
            strokeWidth={1}
            opacity={0.8}
            strokeDasharray={geo.webZone.geo.frame.len}
            strokeDashoffset={geo.webZone.geo.frame.len}
          />
          {geo.webZone.geo.spokes.map((s, i) => (
            <path
              key={`ws${i}`}
              ref={(el) => {
                webSpokeRefs.current[i] = el;
              }}
              d={s.d}
              stroke={MASCOT_ACCENT}
              strokeWidth={0.9}
              opacity={0.55}
              strokeDasharray={s.len}
              strokeDashoffset={s.len}
            />
          ))}
          <path
            ref={webAuxiliaryRef}
            d={geo.webZone.geo.auxiliary.d}
            stroke={MASCOT_ACCENT}
            strokeWidth={0.7}
            opacity={0.35}
            strokeDasharray={geo.webZone.geo.auxiliary.len}
            strokeDashoffset={geo.webZone.geo.auxiliary.len}
          />
          <path
            ref={webCaptureRef}
            d={geo.webZone.geo.capture.d}
            stroke={MASCOT_ACCENT}
            strokeWidth={1.1}
            strokeDasharray={geo.webZone.geo.capture.len}
            strokeDashoffset={geo.webZone.geo.capture.len}
          />
          {Array.from({ length: HOW_WE_THINK_BUG_COUNT }).map((_, i) => (
            <g
              key={`bug${i}`}
              ref={(el) => {
                webBugRefs.current[i] = el;
              }}
              opacity={0}
            >
              {/* A small insect silhouette, not just a dot: oval body, round
                  head, two antennae, three legs a side. */}
              <ellipse cx={0} cy={0.6} rx={4} ry={2.6} stroke={MASCOT_ACCENT} strokeWidth={1} fill="#050505" />
              <circle cx={0} cy={-2.4} r={1.5} stroke={MASCOT_ACCENT} strokeWidth={1} fill="#050505" />
              <path
                d="M-0.9 -3.3 L-1.9 -4.6 M0.9 -3.3 L1.9 -4.6
                   M-3.1 -0.6 L-5.6 -1.8 M-3.7 0.6 L-6.3 0.6 M-3.1 1.8 L-5.6 3
                   M3.1 -0.6 L5.6 -1.8 M3.7 0.6 L6.3 0.6 M3.1 1.8 L5.6 3"
                stroke={MASCOT_ACCENT}
                strokeWidth={0.7}
                fill="none"
                strokeLinecap="round"
              />
              {geo.webZone?.bugLabels[i] && (
                <text
                  y={-9}
                  textAnchor="middle"
                  fontSize={8}
                  fontFamily="monospace"
                  letterSpacing="0.02em"
                  fill={MASCOT_ACCENT}
                  stroke="none"
                >
                  {geo.webZone.bugLabels[i]}
                </text>
              )}
            </g>
          ))}
        </g>
      )}
      {geo.wrapZone && (
        <g ref={wrapGroupRef} fill="none" strokeLinejoin="round" opacity={0}>
          {/* Behind the cocoons: the thread the rig lays between them, so the
              line never stops short of wherever the spider actually is. */}
          <path
            ref={wrapTrailRef}
            d={geo.wrapZone.trail.d}
            stroke={MASCOT_ACCENT}
            strokeWidth={1.1}
            strokeDasharray={geo.wrapZone.trail.len}
            strokeDashoffset={geo.wrapZone.trail.len}
          />
          {geo.wrapZone.cards.map((card, i) => {
            const r0 = card.size * 0.13;
            const step = card.size * 0.09;
            return (
              <g key={`cocoon${i}`} transform={`translate(${card.cx.toFixed(1)} ${card.cy.toFixed(1)})`}>
                {/* A soft pulse behind whichever cocoon is currently being spun. */}
                <circle
                  ref={(el) => {
                    cocoonActiveRefs.current[i] = el;
                  }}
                  r={r0 + step * (RINGS_PER_COCOON - 1) + 10}
                  stroke={MASCOT_ACCENT}
                  strokeWidth={1}
                  opacity={0}
                  className="nl-cocoon-spin"
                />
                {Array.from({ length: RINGS_PER_COCOON }).map((_, r) => (
                  <circle
                    key={`ring${i}-${r}`}
                    ref={(el) => {
                      if (!cocoonRingRefs.current[i]) cocoonRingRefs.current[i] = [];
                      cocoonRingRefs.current[i][r] = el;
                    }}
                    r={r0 + step * r}
                    stroke={MASCOT_ACCENT}
                    strokeWidth={1.3}
                    opacity={0.85}
                    pathLength={100}
                    strokeDasharray={100}
                    strokeDashoffset={100}
                  />
                ))}
                {/* Labels the cocoon with its own problem, so the grid reads
                    on its own instead of needing the pill list on the left
                    as a legend. Dim until its cocoon finishes wrapping, then
                    lights up in step with that pill. Capped at 46% of the
                    cell's own (smaller) dimension: on the mobile 2-col/4-row
                    layout the cell is only ~68px tall, and the un-capped
                    offset (ring radius + 20) landed past the cell's own
                    bottom edge, into the next row's gap. */}
                <text
                  ref={(el) => {
                    cocoonLabelRefs.current[i] = el;
                  }}
                  y={Math.min(r0 + step * (RINGS_PER_COCOON - 1) + 20, card.size * 0.46)}
                  textAnchor="middle"
                  fontSize={9.5}
                  fontFamily="var(--font-mono)"
                  letterSpacing="0.01em"
                  fill="var(--muted)"
                  stroke="none"
                  opacity={0.4}
                >
                  {card.label}
                </text>
              </g>
            );
          })}
        </g>
      )}
      {snapshot &&
        (parkedAtWebRef.current ? (
          // The rig's pose here was computed from the web's statically-built
          // geometry, same as the web paths above — carry it onto the
          // anchor's live (sticky) position with the same translation.
          <g
            transform={`translate(${webAlignRef.current.dx.toFixed(1)} ${webAlignRef.current.dy.toFixed(1)})`}
          >
            <RigSvg snapshot={snapshot} />
          </g>
        ) : parkedAtWrapRef.current ? (
          // Same deal for the cocoon grid's own sticky anchor.
          <g
            transform={`translate(${wrapAlignRef.current.dx.toFixed(1)} ${wrapAlignRef.current.dy.toFixed(1)})`}
          >
            <RigSvg snapshot={snapshot} />
          </g>
        ) : parkedAtFooterRef.current ? (
          // Settled on the footer's own logo mark: carry it onto the logo's
          // live position same as the web/wrap docks above, and drop the
          // legs so the rig's chip-glyph body reads as *becoming* the logo
          // rather than a spider sitting next to it.
          <g
            transform={`translate(${footerAlignRef.current.dx.toFixed(1)} ${footerAlignRef.current.dy.toFixed(1)})`}
          >
            <RigSvg snapshot={{ ...snapshot, legs: [] }} />
          </g>
        ) : (
          <RigSvg snapshot={snapshot} />
        ))}
    </svg>
  );
}
