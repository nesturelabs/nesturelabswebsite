// Pure geometry for the robot spider: where it walks, where the chat opens, click vs drag.
// Everything is in viewport (CSS pixel) coordinates.

export type Pt = { x: number; y: number };
export type Size = { w: number; h: number };
export type Box = { x: number; y: number; w: number; h: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));
const inside = (p: Pt, b: Box) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;

/** A random point in the band along the screen's four edges, outside every `avoid` box (header, floating buttons). */
export function edgeTarget(view: Size, avoid: Box[], rand: () => number, band = 40): Pt {
  for (let i = 0; i < 20; i++) {
    const along = rand();
    const across = rand() * band;
    const edge = Math.floor(rand() * 4);
    const p =
      edge === 0
        ? { x: band / 2 + along * (view.w - band), y: across } // top
        : edge === 1
          ? { x: view.w - across, y: band / 2 + along * (view.h - band) } // right
          : edge === 2
            ? { x: band / 2 + along * (view.w - band), y: view.h - across } // bottom
            : { x: across, y: band / 2 + along * (view.h - band) }; // left
    if (!avoid.some((b) => inside(p, b))) return p;
  }
  return { x: band / 2, y: view.h - band / 2 };
}

/** Where to walk to follow the cursor: `stopShort` px before it. Null when already that close. */
export function followTarget(from: Pt, cursor: Pt, stopShort = 70): Pt | null {
  const dx = cursor.x - from.x;
  const dy = cursor.y - from.y;
  const dist = Math.hypot(dx, dy);
  if (dist <= stopShort) return null;
  const k = (dist - stopShort) / dist;
  return { x: from.x + dx * k, y: from.y + dy * k };
}

/** Top-left of the chat panel beside the spider: left of it if there's room, else right, always on screen. */
export function panelPosition(spider: Pt, panel: Size, view: Size, gap = 16, pad = 12): Pt {
  const leftX = spider.x - gap - panel.w;
  const x = leftX >= pad ? leftX : spider.x + gap;
  return {
    x: clamp(x, pad, view.w - panel.w - pad),
    y: clamp(spider.y - panel.h, pad, view.h - panel.h - pad),
  };
}

export function clampToView(p: Pt, view: Size, margin = 24): Pt {
  return { x: clamp(p.x, margin, view.w - margin), y: clamp(p.y, margin, view.h - margin) };
}

/** A press that moves further than `threshold` px is a drag, not a click. */
export function isDrag(start: Pt, now: Pt, threshold = 6): boolean {
  return Math.hypot(now.x - start.x, now.y - start.y) > threshold;
}
