# Site-guide spider — design

Date: 26 Dec 2026 · Status: approved in chat (user also approved a small addition to `ChatPanel.tsx`)

## Intent

When a visitor asks the chat to show them something ("show me your mobile apps", "how does a project
run?"), the robot spider doesn't just answer — it takes them there: the page changes if needed, the
spot scrolls into view and glows, and the spider walks over and points at it with a short line.

## Decisions

- **New chat tool `show_on_site`** in `/api/chat`: `{ place, highlight?, say }`.
  - `place`: one of an allowlist built on the server from the live content — static pages (`/`, `/about`,
    `/services`, `/portfolio`, `/blog`, `/contact`), homepage sections (the existing `SITE_SECTIONS`
    anchors such as `/#process`), and every `/services/<slug>`, `/portfolio/<slug>`, `/blog/<slug>`.
    Anything else is refused with the list of valid places (the model retries); it never reaches the browser.
  - `highlight`: optional project slug — that project's card is the thing to point at.
  - `say`: one short line (≤ 90 chars) shown in the spider's bubble; plain text.
  - The tool streams a new event `{ type: "guide", place, highlight, say }`.
- **ChatPanel (approved exception):** on a `guide` event, dispatch
  `window.dispatchEvent(new CustomEvent("robospider:guide", { detail }))`. Nothing else changes; unknown
  to anyone listening, the event is harmless.
- **RoboSpider listens** for `robospider:guide`:
  1. Hides the chat panel (conversation kept) so the page is visible.
  2. Navigates with the Next router if the path differs (internal paths only — re-checked in the browser).
  3. Waits (≤ 3 s) for the target element: `highlight` → the card containing `a[href="/portfolio/<slug>"]`;
     a `#hash` → that element; otherwise the page's `h1`.
  4. Scrolls it to the centre and gives it a red glow for 4 s (`data-robo-highlight`, CSS injected by the
     spider layer).
  5. Walks beside it (new mode `guide`, follow speed) and rests facing it with its front legs reaching
     toward it; the bubble shows `say`. On the homepage it doesn't walk (trace spider rule): scroll +
     glow + bubble from the nest.
- Kill switch, error boundary and reduced motion behave as today (reduced motion: scroll + glow, no walk,
  `behavior: "auto"`).

## Non-goals

No new pages, no filtering the portfolio grid, no external links, no auto-opening the chat afterwards.

## Pure logic (self-checked)

- `apps/web/src/lib/guidePlaces.ts`: `guidePlaces({ services, projects, posts }) → string[]` and
  `isGuidePlace(place, places)`.
- `apps/web/src/components/robospider/guide.ts`: `guideTarget(place, highlight?) → { path, hash, selector } | null`
  — rejects anything not starting with a single `/`, builds the selector.

## Files

Create `lib/guidePlaces.ts` (+ check), `robospider/guide.ts` (+ check). Modify `app/api/chat/route.ts`
(tool + prompt line), `lib/chat.ts` (event type), `components/chat/ChatPanel.tsx` (one branch),
`robospider/RoboSpider.tsx` (listener + `guide` mode), `robospider/modes.ts` (type), CLAUDE.md.
