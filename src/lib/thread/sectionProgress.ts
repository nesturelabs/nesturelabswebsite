const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * 0..1 progress of `el` scrolling through the viewport — 0 when its top has
 * just reached the bottom of the viewport, 1 once it has scrolled most of
 * its own height plus ~70% of a viewport past the top. Mirrors the
 * prototype's `sp(id, pad)` helper (design/Nesture Labs Home v2.dc.html).
 * Used by the per-section decoration beats to drive reveals — never by the
 * thread path or the rig itself, which must stay reduced to plain
 * scrollY/viewport math (see SpiderRig.tsx) so the two can't disagree.
 */
export function sectionProgress(el: HTMLElement, pad = 0): number {
  const vh = window.innerHeight;
  const rect = el.getBoundingClientRect();
  const top = rect.top + window.scrollY;
  return clamp01((window.scrollY + vh - top - pad) / (rect.height + vh * 0.7));
}

/** 0 before `el` enters the viewport, 1 once fully entered (bottom-up reveal gate). */
export function inViewProgress(el: HTMLElement, lead = 0): number {
  const vh = window.innerHeight;
  const rect = el.getBoundingClientRect();
  return clamp01((vh - rect.bottom + 96 - Math.min(lead, 34)) / 126);
}

export function seg(p: number, a: number, b: number): number {
  if (p <= a) return 0;
  if (p >= b) return 1;
  return (p - a) / (b - a);
}

export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

/** Groups measured boxes into visual rows by their top edge (12px tolerance). */
export function rowsOf<T extends { top: number; bottom: number }>(boxes: T[]): { top: number; bottom: number; items: T[] }[] {
  const rows: { top: number; bottom: number; items: T[] }[] = [];
  for (const b of boxes) {
    const row = rows.find((r) => Math.abs(r.top - b.top) < 12);
    if (row) {
      row.items.push(b);
      row.bottom = Math.max(row.bottom, b.bottom);
    } else {
      rows.push({ top: b.top, bottom: b.bottom, items: [b] });
    }
  }
  return rows;
}
