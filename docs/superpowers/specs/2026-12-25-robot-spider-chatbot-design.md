# Robot-spider chatbot — design

Date: 25 Dec 2026 · Status: approved, built

> **Change after review (user request):** the homepage nest is no longer a round chat-icon button. The robot itself sits small and still in that spot, waiting to be clicked (no dragging out of the nest); walking around the rest of the site is unchanged. So the homepage now shows the trace spider and a *sitting* robot together — only one spider walks at a time.

## Intent

The site's existing AI chatbot (Claude via `/api/chat`, saves leads) gets a body: a small **robot
spider** that lives on every page, walks around the screen, can be steered with the mouse, and opens
the chat when clicked. It should feel alive and robotic, and it must not risk the existing site.

## Goals

- The chatbot *is* a spider: no separate round chat button on normal pages.
- It roams: idles by walking slowly around the edges of the screen, pausing now and then.
- Mouse control: it always turns toward the cursor; **click** opens the chat beside it; **drag**
  moves it anywhere; **Follow me** makes it walk after the cursor until switched off.
- Robot feel: a glowing "eye" LED on its chip body that pulses while the assistant is replying, and
  a short greeting speech bubble.
- Works on phones: tap to chat, drag to move (no follow mode without a cursor).

## Non-goals

- No new chatbot abilities (it doesn't navigate the site or click things for the visitor). Same
  `/api/chat`, same answers, same lead saving.
- No change to the homepage scroll-trace spider.

## Anti-goals (failure even if it "works")

- Breaking or editing the existing chat, the mascot/trace code or the walking engine.
- Two walking spiders visible at once.
- Blocking the visitor: covering links, buttons or text they are trying to use; janky scrolling.
- Losing the chat for keyboard / screen-reader / reduced-motion users.

## Constraints (from the user: "work on the surface, don't dig into the code")

- **New code only**, in its own folder `apps/web/src/components/robospider/`.
- Existing modules are **imported, never modified**: `ChatPanel` (as-is, same props),
  `engine/rig.ts` (`createRig`), `engine/path.ts` (`mkPath`), `svg/RigSvg.tsx`, `constants`.
- The only edit to existing files: in `app/layout.tsx`, mount `<RoboSpider>` where `<ChatWidget>` is
  mounted today. `ChatWidget.tsx` stays in the repo untouched and is the fallback.
- Homepage coordination reads only public DOM markers that already exist (`[data-footer-logo]`),
  never the trace's internals.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| A | One spider: the homepage trace spider detaches and becomes the chatbot | Truest to "one spider", but means editing the 1,475-line trace component — rejected by the constraint above |
| **B (chosen)** | **A separate chat spider on every page; on the homepage it stays out of sight while the trace spider is on screen** | Leaves the trace untouched; the project rule becomes "one *visible* spider at a time" |
| C | Remove the homepage trace spider | Least work, but loses the site's main animation |

The user picked **B**.

## How it behaves

```
 every page except home        homepage
 ─────────────────────        ────────────────────────────────────────────
 spider roams the screen       trace spider walks the page as today;
 edges, looks at the cursor    chatbot waits in a small round "nest" button
                               (bottom-right, the old chat button's spot).
                               When the trace spider docks into the footer
                               logo ([data-footer-logo] on screen), the robot
                               walks out of the nest; scrolling back up sends
                               it home again. Clicking the nest at any time
                               opens the chat right there.
```

- **Idle:** picks a random point on the screen's edge band (keeping clear of the header and the
  WhatsApp / back-to-top buttons), walks there, rests 3–8 s (breathing, looking at the cursor),
  repeats. Coordinates are viewport-based (position: fixed), so it stays with you while you scroll.
- **Click / Enter / Space** on the spider: stops, opens `ChatPanel` anchored beside it (flipped and
  clamped to stay on screen). Close (×, Escape) → it resumes roaming.
- **Drag** (pointer down + move > 6 px): it follows the pointer with scrambling legs, is dropped
  where released. A drag never opens the chat.
- **Follow me / Stay here:** a small pill attached to the open chat (outside the panel) toggles
  follow mode: it walks toward the cursor and stops ~70 px short. Off by default; desktop only.
- **Talking:** a MutationObserver on the panel's DOM (read-only) notices streaming text; while it
  changes, the eye LED pulses faster.
- **Greeting bubble:** once per visit, ~4 s after it first appears: editable text from Site Content.
- **Page changes:** it lives in the root layout, so it keeps its position across navigations.

## Robot look

Reuses `RigSvg` (8 IK legs + the brand chip body) at a small scale (~0.32 desktop, ~0.26 phone), plus
an overlay drawn by the new component: a round LED "eye" on the chip (accent red, glow) that blinks
when idle and pulses while replying, and a faint scan line across the body when it's thinking.

## Safety and fallback

- **Kill switch in the CMS:** new Site Content group `chatSpider` — `enabled` (default on) and
  `greeting`. Off → the original `ChatWidget` renders exactly as today.
- **Error boundary:** if the spider throws, render the original `ChatWidget` instead.
- **Reduced motion:** no walking or animation; the spider sits still in the corner and still opens
  the chat.
- **Accessibility:** the spider is a real `<button>` with `aria-label="Chat with our AI assistant"`,
  `aria-expanded`, a visible focus ring; the follow toggle is a button too.
- **Clicks pass through:** the overlay is `pointer-events: none`; only the spider's small hit box
  (and the pill/panel) take pointer events. While roaming it avoids the header and the floating
  buttons, and it never stops on top of the open panel.
- **Performance:** one `requestAnimationFrame` loop, paused when the tab is hidden or the spider is
  hidden in the nest.
- **Layering:** spider below the header and the floating buttons (so it never blocks them), chat
  panel above everything, like today.

## Parts

- `robospider/RoboSpider.tsx` — client component: state machine (nest / roam / rest / follow /
  drag / chatting), rAF loop driving `createRig().update(mkPath([from, to]), d, …)`, renders the
  fixed overlay, the button hit area, the LED, the bubble, the pill and the `ChatPanel`.
- `robospider/motion.ts` — pure helpers: pick an edge target avoiding no-go boxes, follow target
  (stop short of the cursor), clamp the panel next to the spider, drag-vs-click threshold.
  Self-check `motion.check.ts` (project convention).
- `robospider/RoboSpiderBoundary.tsx` — error boundary → `ChatWidget`.
- `packages/content`: `DEFAULT_CHAT_SPIDER` + `chatSpiderSchema` (field-level defaults so saved
  content still parses); admin panel entry "Chat spider" in `contentConfig.ts` (config only).
- `app/layout.tsx`: one-line swap of the mount.
- CLAUDE.md: note the robot spider and the updated rule ("one visible spider at a time").

## Left to the builder

Exact speeds, scales, rest times, edge-band margins and z-index numbers; the LED's exact drawing;
greeting default wording.

## Builder check (self-review)

- Does the rig work with a brand-new short path every move? Yes: `rig.update` takes any
  `MascotPath`; feet live in world coordinates, so a new path starting at the body's current position
  continues smoothly. `dAtY` (monotonic-y) is not used.
- Does `ChatPanel` need its own open/close state? It takes `hidden` and `onClose`; mounting rules
  copy `ChatWidget` (mount on first open, keep mounted so a reply keeps streaming).
- Homepage with JS slow / footer marker missing? Then the robot simply stays in the nest — chat
  still works via the nest button.
