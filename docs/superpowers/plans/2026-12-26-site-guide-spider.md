# Site-Guide Spider Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The chat can send the robot spider to a page/section/project card, where it scrolls it into view, makes it glow and points at it.

**Architecture:** Claude tool `show_on_site` (server, allowlisted places) → NDJSON `guide` event → `ChatPanel` re-emits it as a `robospider:guide` window event → `RoboSpider` navigates, highlights and walks there.

**Tech Stack:** Next.js 15, React 19, Anthropic SDK `betaZodTool` + zod v4 (chat route), assert self-checks via `npx tsx`.

**Spec:** `docs/superpowers/specs/2026-12-26-site-guide-spider-design.md`

## Global Constraints

- Only `ChatPanel.tsx` gets one new `else if` branch; no other chat or mascot code changes.
- Places are allowlisted on the server; the browser re-checks the path is internal (`/…`, not `//…`).
- `say` ≤ 90 characters, rendered as text (never HTML).
- Homepage: no walking (scroll + glow + bubble from the nest). Reduced motion: no walking, instant scroll.

## Review Focus

- A `place` with a query or hash for a page that doesn't exist (`/portfolio/nope`) → refused server-side. Test in Task 1.
- Protocol-relative or absolute URLs (`//evil.com`, `https://x`) reaching the browser → `guideTarget` returns null. Test in Task 2.
- A `highlight` slug with selector-breaking characters (`a"]`) → rejected (slug must match `^[a-z0-9-]+$`). Test in Task 2.
- The target element never appears (slow page) → give up after 3 s without throwing; spider resumes roaming.
- Chat open while guiding → panel hides; reopening shows the same conversation.

---

### Task 1: Server allowlist + tool

**Files:** Create `apps/web/src/lib/guidePlaces.ts`, `apps/web/src/lib/guidePlaces.check.ts`; modify `apps/web/src/app/api/chat/route.ts`, `apps/web/src/lib/chat.ts`.

**Interfaces:** Produces `guidePlaces(input: { services: { title: string }[]; projects: { title: string }[]; posts: { slug: string }[] }): string[]`, `isGuidePlace(place: string, places: string[]): boolean`; `ChatEvent` gains `{ type: "guide"; place: string; highlight?: string; say: string }`.

- [ ] Write `guidePlaces.check.ts`: contains `/`, `/portfolio`, `/#process`, `/portfolio/docscan` for a project titled "DocScan", `/services/web-development` for "Web Development", `/blog/x` for slug `x`; `isGuidePlace("/portfolio/nope")` false; `isGuidePlace("https://evil.com")` false.
- [ ] Run → fails (module missing). Implement. Run → passes.
- [ ] In the chat route: build places in `getPrompt()` (cache alongside the prompt), add the `show_on_site` tool (zod: `place` string max 200, `highlight` optional `^[a-z0-9-]+$` max 120, `say` string max 90) whose `run` refuses non-allowlisted places with the list, else `send({ type: "guide", ... })`; add one prompt rule: offer to show things on the site and use `show_on_site` when the visitor asks to see something.
- [ ] `tsc` + lint web. Commit `feat(chat): show_on_site tool with server allowlist`.

### Task 2: Browser side

**Files:** Create `robospider/guide.ts` + `guide.check.ts`; modify `components/chat/ChatPanel.tsx`, `robospider/RoboSpider.tsx`, `robospider/modes.ts`, CLAUDE.md.

**Interfaces:** Produces `guideTarget(place: string, highlight?: string): { path: string; hash: string | null; selector: string } | null`.

- [ ] Write `guide.check.ts`: `guideTarget("/portfolio", "docscan")` → `{ path: "/portfolio", hash: null, selector: 'a[href="/portfolio/docscan"]' }`; `guideTarget("/#process")` → `{ path: "/", hash: "process", selector: "#process" }`; `guideTarget("/about")` selector `"h1"`; `guideTarget("//evil.com")`, `guideTarget("https://x")`, `guideTarget("/x", 'a"]')` → null.
- [ ] Run → fails. Implement. Run → passes.
- [ ] ChatPanel: `else if (event.type === "guide") window.dispatchEvent(new CustomEvent("robospider:guide", { detail: event }))`.
- [ ] RoboSpider: listener per spec (hide panel, `router.push`, poll ≤ 3 s, `scrollIntoView`, `data-robo-highlight` for 4 s, mode `guide` walk beside the element, rest + reach, bubble text = `say`); homepage/reduced-motion variants.
- [ ] `tsc` + lint; browser check on dev: ask "show me DocScan" → page changes to /portfolio (or case study), card glows, spider walks over, bubble shows. Commit `feat(robospider): guide visitors to what they ask about`.
