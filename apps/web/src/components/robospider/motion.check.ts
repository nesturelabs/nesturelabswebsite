// Run: npx tsx apps/web/src/components/robospider/motion.check.ts
import assert from "node:assert/strict";
import { clampToView, edgeTarget, followTarget, isDrag, panelPosition } from "./motion";

// A few pixels of trackpad wobble is still a click; a real move is a drag.
assert.equal(isDrag({ x: 0, y: 0 }, { x: 4, y: 4 }), false);
assert.equal(isDrag({ x: 0, y: 0 }, { x: 5, y: 5 }), true);

// Follow stops short of the cursor, and not at all when already close.
assert.equal(followTarget({ x: 0, y: 0 }, { x: 50, y: 0 }), null);
assert.deepEqual(followTarget({ x: 0, y: 0 }, { x: 170, y: 0 }), { x: 100, y: 0 });

// Resizing never leaves the spider off screen.
assert.deepEqual(clampToView({ x: -10, y: 900 }, { w: 400, h: 800 }), { x: 24, y: 776 });

// The chat panel opens beside the spider and stays fully on screen.
const view = { w: 1280, h: 800 };
const panel = { w: 380, h: 560 };
const right = panelPosition({ x: 1200, y: 700 }, panel, view);
assert.equal(right.x, 1200 - 16 - 380, "opens to the left of a spider on the right");
assert.ok(right.y >= 12 && right.y + 560 <= 800 - 12, "vertically on screen");
assert.equal(panelPosition({ x: 30, y: 100 }, panel, view).x, 30 + 16, "flips right when there's no room on the left");
const phone = panelPosition({ x: 180, y: 400 }, panel, { w: 360, h: 740 });
assert.equal(phone.x, 12, "narrow screen: clamped to the left padding");
assert.ok(phone.y >= 12, "narrow screen: not above the top");

// Roaming targets hug the edges and avoid the header and the floating buttons.
const avoid = [
  { x: 0, y: 0, w: 1280, h: 90 },
  { x: 1200, y: 600, w: 80, h: 200 },
];
for (let i = 0; i < 500; i++) {
  const p = edgeTarget(view, avoid, Math.random);
  const nearEdge = p.x <= 40 || p.x >= 1280 - 40 || p.y <= 40 || p.y >= 800 - 40;
  assert.ok(nearEdge, `on the edge band: ${JSON.stringify(p)}`);
  for (const b of avoid) {
    const inside = p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
    assert.ok(!inside, `outside avoided box: ${JSON.stringify(p)}`);
  }
}
assert.deepEqual(edgeTarget({ w: 100, h: 100 }, [{ x: 0, y: 0, w: 100, h: 100 }], Math.random), { x: 20, y: 80 }, "fallback corner");

console.log("motion checks passed");
