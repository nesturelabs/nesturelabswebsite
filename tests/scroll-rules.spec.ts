import { test, expect, type Page } from "@playwright/test";

/**
 * Samples the scroll journey in 150px steps and checks the spider against
 * the non-negotiable rules in CLAUDE.md:
 *   2. Document-Y is strictly monotonic with scroll (down never rewinds it).
 *   3. The spider is visible in every 150px sample; no single step moves it
 *      more than ~350px.
 *   4. No spider ink overlaps live text or buttons.
 *
 * Rule 7 (reduced motion) gets its own short check: the spider is parked
 * and no longer tracks scroll.
 */

const STEP = 150;
const MAX_STEP_DELTA = 350;

async function spiderDocY(page: Page) {
  const body = page.getByTestId("spider-body");
  const box = await body.boundingBox();
  if (!box) return null;
  const scrollY = await page.evaluate(() => window.scrollY);
  return scrollY + box.y + box.height / 2;
}

async function spiderBox(page: Page) {
  const body = page.getByTestId("spider-body");
  return body.boundingBox();
}

test.describe("scroll journey — CLAUDE.md rules 2, 3, 4", () => {
  test("desktop 1440: monotonic, always visible, no text/button overlap", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForTimeout(500); // let the thread path + rig initialise

    const maxScroll = await page.evaluate(
      () => document.body.scrollHeight - window.innerHeight
    );
    expect(maxScroll).toBeGreaterThan(0);

    // #nl-footer-perch is deliberately excluded: it's the thread's own
    // resting perch (rule 6, "a calm descent ... to the footer perch") —
    // the rig is *meant* to arrive on top of it, that's not an overlap bug.
    const interactiveSelector = "h1, h2, h3, a, button:not(#nl-footer-perch)";
    let lastDocY: number | null = null;
    const violations: string[] = [];

    for (let y = 0; y <= maxScroll; y += STEP) {
      await page.evaluate((sy) => window.scrollTo(0, sy), y);
      await page.waitForTimeout(120); // settle the rAF easing

      const docY = await spiderDocY(page);
      if (docY == null) {
        violations.push(`y=${y}: spider body not found/measurable`);
        continue;
      }

      // Rule 2: never moves backward in document space.
      if (lastDocY != null && docY < lastDocY - 1) {
        violations.push(`y=${y}: spider doc-Y regressed ${lastDocY.toFixed(1)} -> ${docY.toFixed(1)}`);
      }
      // Rule 3: no single step jumps more than ~350px.
      if (lastDocY != null && Math.abs(docY - lastDocY) > MAX_STEP_DELTA) {
        violations.push(
          `y=${y}: spider moved ${(docY - lastDocY).toFixed(1)}px in one ${STEP}px step`
        );
      }
      lastDocY = docY;

      // Rule 3: visible in viewport (allow a small margin for the body's own size).
      const box = await spiderBox(page);
      const viewport = page.viewportSize()!;
      if (
        !box ||
        box.y + box.height < -40 ||
        box.y > viewport.height + 40 ||
        box.x + box.width < -40 ||
        box.x > viewport.width + 40
      ) {
        violations.push(`y=${y}: spider not visible in viewport (box=${JSON.stringify(box)})`);
      }

      // Rule 4: spider bounding box must not overlap live text/button boxes.
      if (box) {
        const overlaps = await page.evaluate(
          ({ sel, sb }) => {
            const hits: string[] = [];
            document.querySelectorAll(sel).forEach((el) => {
              const r = el.getBoundingClientRect();
              if (r.width === 0 || r.height === 0) return;
              const overlapX = Math.max(0, Math.min(r.right, sb.x + sb.width) - Math.max(r.left, sb.x));
              const overlapY = Math.max(0, Math.min(r.bottom, sb.y + sb.height) - Math.max(r.top, sb.y));
              // Small tolerance (8px) for anti-aliased/line-art edges touching a box corner.
              if (overlapX > 8 && overlapY > 8) {
                hits.push(`${el.tagName.toLowerCase()}:"${(el.textContent || "").trim().slice(0, 40)}"`);
              }
            });
            return hits;
          },
          { sel: interactiveSelector, sb: box }
        );
        if (overlaps.length) {
          violations.push(`y=${y}: spider overlaps ${overlaps.join(", ")}`);
        }
      }
    }

    expect(violations, violations.join("\n")).toEqual([]);
  });

  test("prefers-reduced-motion: spider is parked, not walking", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForTimeout(400);

    const before = await spiderBox(page);
    await page.evaluate(() => window.scrollTo(0, 1200));
    await page.waitForTimeout(300);
    const after = await spiderBox(page);

    expect(before).not.toBeNull();
    expect(after).not.toBeNull();
    // Parked at the hero anchor: viewport position should track the scroll
    // delta (moves with the page like normal content), not re-walk the path.
    if (before && after) {
      expect(Math.abs(before.y - after.y - 1200)).toBeLessThan(5);
    }
  });
});
