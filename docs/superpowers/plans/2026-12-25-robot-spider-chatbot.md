# Robot-Spider Chatbot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the existing AI chatbot a body: a small robot spider that roams the screen on every page, turns toward the cursor, opens the chat on click, can be dragged, and follows the cursor on request.

**Architecture:** A new, isolated client layer in `apps/web/src/components/robospider/` drawn in a `position: fixed` full-viewport SVG. It drives the existing IK rig (`createRig().update(mkPath([from, to]), d, opts)`) along a fresh two-point path per move and renders it with the existing `RigSvg`, plus its own LED/bubble/pill. It hosts the existing `ChatPanel` unmodified. Existing files are imported, never edited, except a one-line mount swap in `app/layout.tsx`, the content schema (new `chatSpider` group) and the admin content config.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind v4, zod 3 (content schema), assert-based self-checks run with `npx tsx`.

**Spec:** `docs/superpowers/specs/2026-12-25-robot-spider-chatbot-design.md`

## Global Constraints

- New code lives in `apps/web/src/components/robospider/`. Do **not** modify `components/chat/*`, `components/mascot/**`, or any engine file — import only.
- Only existing files that change: `app/layout.tsx` (mount swap), `packages/content/src/types.ts` + `default-content.ts` (`chatSpider` group), `apps/admin/src/components/content/contentConfig.ts` (panel entry), `CLAUDE.md`.
- `chatSpider.enabled === false` → render the original `ChatWidget`, byte-for-byte today's behaviour. Any render error in the spider → the same fallback.
- Homepage (`pathname === "/"`): the walking spider is hidden in the nest while `[data-footer-logo]` is off screen; never two walking spiders visible.
- `prefers-reduced-motion: reduce` → no walking/animation; a static spider button in the corner that still opens the chat.
- The spider is a real `<button>` with `aria-label="Chat with our AI assistant"` and `aria-expanded`; Escape closes the chat.
- Overlay `pointer-events: none`; only the spider hit box, the pill and the panel take pointer events. Spider z-index below the header (`z-50`) and `FloatingActions` (`z-50`): use `z-[45]`; panel and pill `z-[60]`.
- One `requestAnimationFrame` loop; stop it when `document.hidden` or while nested.
- Scales: rig scale `0.32` desktop, `0.26` when `innerWidth < 640`. Walk speed ~90 px/s roaming, ~160 px/s following. Rest 3–8 s between roams.
- No new dependencies.

## Review Focus

- Window resized or rotated while the spider stands near the old edge → it must end up on screen (clamp on resize). Test: `clampToView` in Task 1.
- A click that moves the pointer a few pixels (trackpads) must still open the chat, and a real drag must never open it. Test: `isDrag` threshold in Task 1.
- Chat panel opened when the spider sits in a corner or on a 360 px-wide phone → panel fully on screen. Test: `panelPosition` cases in Task 1.
- Roam target must never land under the header or the WhatsApp/back-to-top buttons (blocking them). Test: `edgeTarget` with avoid boxes in Task 1.
- Old saved site content without a `chatSpider` group must still parse with the spider enabled. Test: schema default check in Task 2.

---

### Task 1: Pure motion helpers

**Files:**
- Create: `apps/web/src/components/robospider/motion.ts`
- Test: `apps/web/src/components/robospider/motion.check.ts`

**Interfaces:**
- Produces:
  - `type Pt = { x: number; y: number }`, `type Size = { w: number; h: number }`, `type Box = { x: number; y: number; w: number; h: number }`
  - `edgeTarget(view: Size, avoid: Box[], rand: () => number, band = 40): Pt` — a random point inside the band of width `band` along the four screen edges that is not inside any `avoid` box; tries 20 times, then returns `{ x: band / 2, y: view.h - band / 2 }` (bottom-left).
  - `followTarget(from: Pt, cursor: Pt, stopShort = 70): Pt | null` — the point `stopShort` px before the cursor on the line from `from`; `null` when already within `stopShort`.
  - `panelPosition(spider: Pt, panel: Size, view: Size, gap = 16, pad = 12): Pt` — panel top-left: prefer to the left of the spider and ending at its y; flip right when it doesn't fit; finally clamp into `[pad, view - panel - pad]`.
  - `clampToView(p: Pt, view: Size, margin = 24): Pt`
  - `isDrag(start: Pt, now: Pt, threshold = 6): boolean` — distance `> threshold`.

- [ ] **Step 1: Write the failing self-check** `motion.check.ts` (run with `npx tsx apps/web/src/components/robospider/motion.check.ts`), asserting:
  - `isDrag({x:0,y:0},{x:4,y:4})` → `false`; `isDrag({x:0,y:0},{x:5,y:5})` → `true` (√50 > 6).
  - `followTarget({x:0,y:0},{x:50,y:0})` → `null`; `followTarget({x:0,y:0},{x:170,y:0})` → `{x:100,y:0}`.
  - `clampToView({x:-10,y:900},{w:400,h:800})` → `{x:24,y:776}`.
  - `panelPosition({x:1200,y:700},{w:380,h:560},{w:1280,h:800})` → `x === 1200 - 16 - 380`, `y + 560 <= 800 - 12`.
  - `panelPosition({x:30,y:100},{w:380,h:560},{w:1280,h:800}).x === 30 + 16` (flipped right).
  - `panelPosition({x:180,y:400},{w:380,h:560},{w:360,h:740})` → `x === 12` (clamped; panel wider than the room on both sides).
  - For 500 calls of `edgeTarget({w:1280,h:800},[{x:0,y:0,w:1280,h:90},{x:1200,y:600,w:80,h:200}], Math.random)`: every point is within 40 px of some edge and outside both boxes.
  - `edgeTarget({w:100,h:100},[{x:0,y:0,w:100,h:100}],Math.random)` → `{x:20,y:80}` (fallback).
- [ ] **Step 2:** Run it; expect failure (module missing).
- [ ] **Step 3:** Implement the five functions with the signatures above.
- [ ] **Step 4:** Run it; expect `motion checks passed`.
- [ ] **Step 5:** Commit `feat(robospider): motion helpers with self-check`.

### Task 2: `chatSpider` content group (kill switch + greeting)

**Files:**
- Modify: `packages/content/src/types.ts` (new constant + schema, add `chatSpider: chatSpiderSchema` to `siteContentSchema`)
- Modify: `packages/content/src/default-content.ts` (`chatSpider: DEFAULT_CHAT_SPIDER`)
- Modify: `apps/admin/src/components/content/contentConfig.ts` (SECTIONS entry + FIELDS help)

**Interfaces:**
- Produces: `DEFAULT_CHAT_SPIDER = { enabled: "on", greeting: "Hi! I'm the Nesture Labs robot. Click me to chat — or drag me around." }` and `SiteContent["chatSpider"]`.
  - `enabled` is a **string** `"on" | "off"` (the schema-driven admin editor only edits strings); FIELDS gives it `options: [{value:"on",label:"On — the robot spider is the chat"},{value:"off",label:"Off — plain chat button"}]`.
  - Schema: `z.object({ enabled: z.enum(["on","off"]).default("on"), greeting: z.string().default(…) }).default(DEFAULT_CHAT_SPIDER)`.
  - SECTIONS: `{ key: "chatSpider", title: "Chat spider", description: "The robot spider that carries the AI chat. Turn it off to fall back to the plain chat button; the greeting appears once per visit." }`.

- [ ] **Step 1:** Write `apps/web/src/components/robospider/content.check.ts` asserting `siteContentSchema.parse(<defaultSiteContent without chatSpider>).chatSpider.enabled === "on"` and that `{ chatSpider: { enabled: "off" } }` keeps the default greeting.
- [ ] **Step 2:** Run it; expect failure.
- [ ] **Step 3:** Implement the schema, default and admin config.
- [ ] **Step 4:** Run the check; run `npx tsc --noEmit` in `apps/web`, `apps/admin`; expect clean.
- [ ] **Step 5:** Commit `feat(content): chatSpider kill switch and greeting`.

### Task 3: `RoboSpider` component

**Files:**
- Create: `apps/web/src/components/robospider/RoboSpider.tsx` (client)
- Create: `apps/web/src/components/robospider/RobotEye.tsx` (LED overlay, pure SVG)

**Interfaces:**
- Consumes: Task 1 helpers; `createRig` (`components/mascot/engine/rig`), `mkPath` (`…/engine/path`), `RigSvg` + `RigGlowFilterDefs` (`…/mascot/svg/RigSvg`), `prefersReducedMotion` (`…/engine/reducedMotion`), `ChatPanel` loaded with `next/dynamic` exactly like `ChatWidget` does (mount on first open, keep mounted, pass `hidden`/`onClose`).
- Produces: `RoboSpider({ companyName, greeting }: { companyName: string; greeting: string })`.

Behaviour (from the spec): states `nest | roam | rest | follow | drag | chat`.
- Position lives in a ref in viewport coordinates; each move builds `mkPath([[from.x,from.y],[to.x,to.y]])` and advances `d` by `speed * dt`; `rig.update(path, d, { scale, moving, idle: !moving, reach: cursor })`, render `<RigSvg snapshot>` + `<RobotEye>` at `snapshot.body`.
- Avoid boxes for `edgeTarget`: the header (`header` element rect) and the `FloatingActions` stack (bottom-right `80×200`).
- Hit box: a transparent `<button>` 56×56 centred on the body, `pointer-events:auto`; pointerdown captures, `isDrag` decides drag vs click.
- Homepage: `usePathname() === "/"` → start in `nest` (a 52 px round button at `bottom:146px; right:20px`, same spot/size as today's chat button); an `IntersectionObserver` on `document.querySelector("[data-footer-logo]")` switches nest → roam when visible and back to nest when not; clicking the nest opens the chat anchored to it.
- Chat: open → state `chat`, spider stops, panel at `panelPosition(...)`; pill `Follow me / Stay here` above the panel (desktop only, `matchMedia("(pointer: fine)")`). Close / Escape → roam (or follow if toggled).
- Talking: `MutationObserver` on the panel wrapper (`subtree, characterData, childList`); mutations within the last 500 ms → `RobotEye` `fast` pulse.
- Greeting bubble: once per session (`sessionStorage["robospider-greeted"]`), 4 s after the spider first becomes visible, hide after 6 s or on click.
- Reduced motion: no rAF loop; render the spider statically at bottom-right with `moving:false`.
- `resize` → `clampToView` the position and target.

- [ ] **Step 1:** Implement `RobotEye({ x, y, scale, mode }: { x: number; y: number; scale: number; mode: "idle" | "talking" })` — circle r≈`9*scale*3` with accent glow, CSS keyframe blink (idle, every ~4 s) / pulse (talking, 0.5 s).
- [ ] **Step 2:** Implement `RoboSpider` per the behaviour above.
- [ ] **Step 3:** `npx tsc --noEmit` and `npx next lint` in `apps/web`; expect clean.
- [ ] **Step 4:** Commit `feat(robospider): robot spider that carries the chat`.

### Task 4: Mount with kill switch and error fallback

**Files:**
- Create: `apps/web/src/components/robospider/RoboSpiderMount.tsx`
- Modify: `apps/web/src/app/layout.tsx` (the `<ChatWidget companyName=… />` line only)
- Modify: `CLAUDE.md` (Design and the mascot: one *visible* spider at a time; robospider layer notes)

**Interfaces:**
- Produces: `RoboSpiderMount({ companyName, chatSpider }: { companyName: string; chatSpider: SiteContent["chatSpider"] })` — `enabled === "off"` → `<ChatWidget>`; else `<Boundary fallback={<ChatWidget/>}><RoboSpider …/></Boundary>` (class component with `getDerivedStateFromError`).

- [ ] **Step 1:** Implement; swap the layout line to `<RoboSpiderMount companyName={content.company.name} chatSpider={content.chatSpider} />`.
- [ ] **Step 2:** `git diff --stat -- apps/web/src/components/chat apps/web/src/components/mascot` → empty (nothing existing touched).
- [ ] **Step 3:** Typecheck + lint web and admin; run all `*.check.ts`.
- [ ] **Step 4:** Browser check on `next dev` (Chrome extension or Playwright): desktop 1440 and phone 390 — roams on `/about`; on `/` stays in the nest until the footer, then walks out; click opens chat beside it; drag moves it; follow works; Escape closes; reduced-motion emulation shows a still spider; header links and WhatsApp/back-to-top stay clickable; no console errors.
- [ ] **Step 5:** Commit `feat(robospider): mount behind CMS switch and error fallback`.
