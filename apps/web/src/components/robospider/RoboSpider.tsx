"use client";

import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { langOf, stripLang } from "@/lib/i18n";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createRig, type RigSnapshot } from "@/components/mascot/engine/rig";
import { mkPath, type MascotPath } from "@/components/mascot/engine/path";
import { prefersReducedMotion } from "@/components/mascot/engine/reducedMotion";
import { RigGlowFilterDefs, RigSvg } from "@/components/mascot/svg/RigSvg";
import { RobotEye } from "./RobotEye";
import {
  clampToView,
  edgeTarget,
  followTarget,
  isDrag,
  panelPosition,
  type Box,
  type Pt,
} from "./motion";
import { modeAfterClose, modeOnOpen, type Mode } from "./modes";
import { guideTarget } from "./guide";
import { pageHint, type PageHints } from "./hints";

// Loaded on first open, like ChatWidget does, so pages where nobody chats don't pay for it.
const ChatPanel = dynamic(
  () => import("@/components/chat/ChatPanel").then((m) => m.ChatPanel),
  { ssr: false },
);

const ROAM_SPEED = 90; // px/s
const FOLLOW_SPEED = 160;
const HOME_SPEED = 260; // hurrying back to the homepage nest, so it shares the screen with the trace spider only briefly
const LEAD_IN = 90; // path segment behind the spider, so the gait carries on instead of snapping per move
const HIT = 56; // hit box (px), centred on the body

const view = () => ({ w: window.innerWidth, h: window.innerHeight });
const rigScale = () => (window.innerWidth < 640 ? 0.26 : 0.32);
const nestPoint = (): Pt => ({
  x: window.innerWidth - 46,
  y: window.innerHeight - 172,
});
const panelSize = () => ({
  w: Math.min(380, window.innerWidth - 40),
  h: Math.min(560, window.innerHeight - 230),
});

/** Header and the WhatsApp / back-to-top stack: the spider never stops on top of them. */
function noGoBoxes(): Box[] {
  const { w, h } = view();
  const boxes: Box[] = [{ x: w - 96, y: h - 240, w: 96, h: 240 }];
  const header = document.querySelector("header")?.getBoundingClientRect();
  if (header) boxes.push({ x: 0, y: 0, w, h: header.bottom + 12 });
  return boxes;
}

export function RoboSpider({
  companyName,
  greeting,
  hints,
}: {
  companyName: string;
  greeting: string;
  hints: PageHints;
}) {
  // Without the language segment, so /si behaves like the English site.
  const pathname = stripLang(usePathname());
  const onHome = pathname === "/";

  const [mode, setModeState] = useState<Mode>(onHome ? "nest" : "roam");
  const modeRef = useRef<Mode>(mode);
  const setMode = useCallback((m: Mode) => {
    modeRef.current = m;
    setModeState(m);
  }, []);

  const [snapshot, setSnapshot] = useState<RigSnapshot | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMounted, setChatMounted] = useState(false);
  const [following, setFollowing] = useState(false);
  const [talking, setTalking] = useState(false);
  const [bubble, setBubble] = useState(false);
  const [bubbleText, setBubbleText] = useState<string | null>(null); // a guide or page-hint line replaces the greeting
  const bubbleRef = useRef(false);
  bubbleRef.current = bubble;
  // Bumped on every new bubble line, so its 6 s countdown restarts instead of inheriting an older one.
  const [bubbleSeq, setBubbleSeq] = useState(0);
  const highlighted = useRef<{
    el: Element;
    timer: ReturnType<typeof setTimeout>;
  } | null>(null);
  const hintsRef = useRef(hints);
  hintsRef.current = hints;
  const [finePointer, setFinePointer] = useState(false);
  const [still, setStill] = useState(false); // prefers-reduced-motion
  // Everything below reads window, so render nothing until mounted (no server render, no hydration mismatch).
  const [ready, setReady] = useState(false);
  const footerOnScreen = useRef(false);
  const router = useRouter();
  // While guiding: the spot it points at (front legs reach for it) and until when.
  const pointAt = useRef<Pt | null>(null);
  const pointUntil = useRef(0);

  const rig = useRef(createRig());
  const pos = useRef<Pt>({ x: 0, y: 0 });
  const heading = useRef(Math.PI); // facing left, towards the page, when it first appears
  const path = useRef<MascotPath | null>(null);
  const d = useRef(0);
  const restUntil = useRef(0);
  const cursor = useRef<Pt | null>(null);
  const press = useRef<{ start: Pt; dragging: boolean } | null>(null);
  const suppressClick = useRef(false);
  const button = useRef<HTMLButtonElement>(null);
  const panelWrap = useRef<HTMLDivElement>(null);
  const followingRef = useRef(false);
  followingRef.current = following;
  const chatOpenRef = useRef(false);
  chatOpenRef.current = chatOpen;

  /** Walk from where it stands to `to`, starting a short lead-in behind it along its current heading. */
  const walkTo = useCallback((to: Pt) => {
    const from = pos.current;
    const back: [number, number] = [
      from.x - Math.cos(heading.current) * LEAD_IN,
      from.y - Math.sin(heading.current) * LEAD_IN,
    ];
    path.current = mkPath([back, [from.x, from.y], [to.x, to.y]]);
    d.current = LEAD_IN;
  }, []);

  // Pointer type, reduced motion, and the starting spot.
  useEffect(() => {
    setFinePointer(window.matchMedia("(pointer: fine)").matches);
    const reduce = prefersReducedMotion();
    setStill(reduce);
    pos.current = reduce
      ? { x: window.innerWidth - 60, y: window.innerHeight - 260 }
      : nestPoint();
    setReady(true);
  }, []);

  // Homepage: stay in the nest while the scroll-trace spider is on screen, i.e. until its footer logo is.
  useEffect(() => {
    if (!onHome) {
      if (modeRef.current === "nest") setMode("roam");
      return;
    }
    if (modeRef.current !== "chat") setMode("nest");
    const logo = document.querySelector("[data-footer-logo]");
    if (!logo) return;
    const io = new IntersectionObserver(([entry]) => {
      footerOnScreen.current = entry.isIntersecting;
      const m = modeRef.current;
      if (entry.isIntersecting && m === "nest" && !chatOpenRef.current) {
        pos.current = nestPoint();
        setMode("roam");
      } else if (
        !entry.isIntersecting &&
        m !== "nest" &&
        m !== "chat" &&
        m !== "drag"
      ) {
        setMode("nest");
      }
    });
    io.observe(logo);
    return () => io.disconnect();
  }, [onHome, setMode]);

  // The animation loop: only while the spider is out and motion is allowed.
  useEffect(() => {
    if (still) {
      setSnapshot(
        rig.current.update(mkPath([[pos.current.x, pos.current.y]]), 0, {
          scale: rigScale(),
          moving: false,
          heading: Math.PI,
          snap: true,
        }),
      );
      return;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const m = modeRef.current;
      const c = cursor.current;

      // Decide where to go.
      if (m === "drag" && c) {
        // Picked up: it hangs right under the pointer, legs at rest, instead of chasing it.
        pos.current = { x: c.x, y: c.y };
        path.current = null;
      } else if (m === "follow" && c) {
        const t = followTarget(pos.current, c);
        const end = path.current?.at(path.current.length);
        if (t && (!end || Math.hypot(end.x - t.x, end.y - t.y) > 40)) walkTo(t);
        if (!t) path.current = null;
      } else if (m === "nest") {
        // Homepage: sit small and still in the corner, waiting for a question. Walk back if it was out.
        const home = nestPoint();
        // Head straight home: drop any walk that doesn't end at the nest (e.g. a roam leg in progress).
        const end = path.current?.at(path.current.length);
        const headingHome =
          end && Math.hypot(end.x - home.x, end.y - home.y) <= 3;
        if (
          !headingHome &&
          Math.hypot(home.x - pos.current.x, home.y - pos.current.y) > 3
        )
          walkTo(home);
      } else if (m === "roam" && !path.current) {
        walkTo(edgeTarget(view(), noGoBoxes(), Math.random));
      } else if (m === "rest" && now > restUntil.current) {
        setMode("roam");
      }

      // Advance along the path.
      const p = path.current;
      let moving = false;
      if (
        p &&
        (m === "roam" || m === "follow" || m === "nest" || m === "guide")
      ) {
        const speed =
          m === "follow" || m === "guide"
            ? FOLLOW_SPEED
            : m === "nest"
              ? HOME_SPEED
              : ROAM_SPEED;
        d.current = Math.min(p.length, d.current + speed * dt);
        const at = p.at(d.current);
        pos.current = { x: at.x, y: at.y };
        heading.current = at.a;
        moving = d.current < p.length - 0.5;
        if (!moving) {
          path.current = null;
          if (m === "roam") {
            restUntil.current = now + 3000 + Math.random() * 5000;
            setMode("rest");
          } else if (m === "guide") {
            restUntil.current = now + 8000; // stay by what it's showing for a while
            setMode("rest");
          }
        }
      }

      // Standing still: face the cursor when it's near, and reach for it.
      // Guiding: look at and reach for the highlighted spot instead of the cursor.
      const showing =
        pointAt.current && now < pointUntil.current ? pointAt.current : null;
      const near =
        showing ??
        (m !== "drag" &&
        c &&
        Math.hypot(c.x - pos.current.x, c.y - pos.current.y) < 220
          ? c
          : null);
      if (!moving && near)
        heading.current = Math.atan2(
          near.y - pos.current.y,
          near.x - pos.current.x,
        );
      const here = moving && p ? p : mkPath([[pos.current.x, pos.current.y]]);
      setSnapshot(
        rig.current.update(here, moving ? d.current : 0, {
          scale: rigScale() * (m === "nest" && !moving ? 0.75 : 1),
          moving,
          idle: !moving,
          heading: moving ? undefined : heading.current,
          reach: near ? [near.x, near.y] : null,
        }),
      );

      if (button.current) {
        button.current.style.transform = `translate(${pos.current.x - HIT / 2}px, ${pos.current.y - HIT / 2}px)`;
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const onVisibility = () =>
      document.hidden ? cancelAnimationFrame(raf) : start();
    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [still, walkTo, setMode]);

  // Track the cursor; keep the spider on screen through resizes.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || press.current)
        cursor.current = { x: e.clientX, y: e.clientY };
    };
    const onLeave = () => {
      if (!press.current) cursor.current = null;
    };
    const onResize = () => {
      pos.current = clampToView(pos.current, view());
      path.current = null;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Escape closes the chat, as with the old button.
  useEffect(() => {
    if (!chatOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeChat();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // "Talking": the panel's text is changing (a reply streaming in). Read-only observation of ChatPanel's DOM.
  useEffect(() => {
    const el = panelWrap.current;
    if (!el || !chatMounted) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const mo = new MutationObserver(() => {
      setTalking(true);
      clearTimeout(timer);
      timer = setTimeout(() => setTalking(false), 500);
    });
    mo.observe(el, { subtree: true, childList: true, characterData: true });
    return () => {
      mo.disconnect();
      clearTimeout(timer);
    };
  }, [chatMounted]);

  // Greeting bubble: once per visit, a few seconds after the spider first walks out.
  useEffect(() => {
    if (sessionStorage.getItem("robospider-greeted")) return;
    const show = setTimeout(() => {
      sessionStorage.setItem("robospider-greeted", "1");
      setBubble(true);
      setBubbleSeq((n) => n + 1);
    }, 4000);
    return () => clearTimeout(show);
  }, []);
  useEffect(() => {
    if (!bubble) return;
    const hide = setTimeout(() => {
      setBubble(false);
      setBubbleText(null);
    }, 6000);
    return () => clearTimeout(hide);
  }, [bubble, bubbleSeq]);

  // Page-aware hint: a few seconds into a page, offer a line that fits it (once per page per visit).
  useEffect(() => {
    const key = `robospider-hint:${pathname}`;
    if (sessionStorage.getItem(key)) return;
    const timer = setTimeout(() => {
      if (chatOpenRef.current || bubbleRef.current) return; // never talk over the chat or another bubble
      const text = pageHint(
        pathname,
        document.querySelector("h1")?.textContent ?? null,
        hintsRef.current,
      );
      if (!text) return;
      sessionStorage.setItem(key, "1");
      setBubbleText(text);
      setBubble(true);
      setBubbleSeq((n) => n + 1);
    }, 6000);
    return () => clearTimeout(timer);
  }, [pathname]);

  // "Show me…" from the chat (ChatPanel re-emits the show_on_site tool as this window event).
  useEffect(() => {
    const onGuide = (e: Event) => {
      const detail =
        (
          e as CustomEvent<{
            place?: unknown;
            highlight?: unknown;
            say?: unknown;
          }>
        ).detail ?? {};
      const target =
        typeof detail.place === "string"
          ? guideTarget(
              detail.place,
              typeof detail.highlight === "string"
                ? detail.highlight
                : undefined,
              langOf(window.location.pathname),
            )
          : null;
      if (!target) return;
      if (chatOpenRef.current) closeRef.current(); // the page is what they asked to see; the chat stays mounted
      if (window.location.pathname !== target.path)
        router.push(target.path, { scroll: false });

      let tries = 0;
      const find = () => {
        const hit = document.querySelector(target.selector);
        // A project link sits inside its card: point at the whole card.
        const el =
          (typeof detail.highlight === "string"
            ? hit?.closest("article, [data-mascot-card]")
            : null) ?? hit;
        if (!el) {
          if (++tries < 30) setTimeout(find, 100); // up to 3 s for the new page to render
          return;
        }
        el.scrollIntoView({
          behavior: still ? "auto" : "smooth",
          block: "center",
        });
        // A newer guide replaces the old glow (and its timer) rather than having that timer clear this one.
        if (highlighted.current) {
          clearTimeout(highlighted.current.timer);
          highlighted.current.el.removeAttribute("data-robo-highlight");
        }
        el.setAttribute("data-robo-highlight", "");
        highlighted.current = {
          el,
          timer: setTimeout(
            () => el.removeAttribute("data-robo-highlight"),
            4000,
          ),
        };
        setBubbleText(
          typeof detail.say === "string" ? detail.say.slice(0, 90) : null,
        );
        setBubble(true);
        setBubbleSeq((n) => n + 1);
        // Walk over once the smooth scroll has settled; on the homepage it stays in the nest (trace spider rule).
        setTimeout(
          () => {
            const r = el.getBoundingClientRect();
            pointAt.current = {
              x: r.left + r.width / 2,
              y: r.top + r.height / 2,
            };
            pointUntil.current = performance.now() + 9000;
            if (still || modeRef.current === "nest") return;
            const side =
              r.right + 60 < window.innerWidth ? r.right + 40 : r.left - 40;
            walkTo(clampToView({ x: side, y: r.top + r.height / 2 }, view()));
            setMode("guide");
          },
          still ? 0 : 800,
        );
      };
      find();
    };
    window.addEventListener("robospider:guide", onGuide);
    return () => window.removeEventListener("robospider:guide", onGuide);
  }, [router, still, walkTo, setMode]);

  function openChat() {
    setBubble(false);
    setChatMounted(true);
    setChatOpen(true);
    path.current = null;
    setMode(modeOnOpen(modeRef.current));
  }
  function closeChat() {
    setChatOpen(false);
    setMode(
      modeAfterClose({
        onHome,
        footerOnScreen: footerOnScreen.current,
        following: followingRef.current,
      }),
    );
  }
  function toggleChat() {
    if (chatOpen) closeChat();
    else openChat();
  }

  // Click vs drag on the spider itself.
  function onPointerDown(e: ReactPointerEvent<HTMLButtonElement>) {
    // No dragging out of the homepage nest: that would put a walking spider beside the scroll-trace one.
    if (still || modeRef.current === "nest") return;
    press.current = { start: { x: e.clientX, y: e.clientY }, dragging: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: ReactPointerEvent<HTMLButtonElement>) {
    const p = press.current;
    if (!p) return;
    cursor.current = { x: e.clientX, y: e.clientY };
    if (!p.dragging && isDrag(p.start, cursor.current)) {
      p.dragging = true;
      setBubble(false);
      setMode("drag");
    }
    // Move it here, not only in the animation frame, so a drag never lags or gets lost on a slow device.
    if (p.dragging) {
      pos.current = clampToView(cursor.current, view());
      e.currentTarget.style.transform = `translate(${pos.current.x - HIT / 2}px, ${pos.current.y - HIT / 2}px)`;
    }
  }
  function onPointerUp() {
    const p = press.current;
    press.current = null;
    if (p?.dragging) {
      suppressClick.current = true; // a drag never opens the chat
      path.current = null;
      if (chatOpen) setMode("chat");
      else {
        restUntil.current = performance.now() + 6000;
        setMode(followingRef.current ? "follow" : "rest");
      }
    }
  }

  // The spider re-renders every frame; the chat panel (with its markdown) must not. A stable onClose plus a
  // memoised element lets React skip it entirely unless the chat opens or closes.
  const closeRef = useRef(closeChat);
  closeRef.current = closeChat;
  const stableClose = useCallback(() => closeRef.current(), []);
  const panelEl = useMemo(
    () => (
      <ChatPanel
        companyName={companyName}
        hidden={!chatOpen}
        onClose={stableClose}
      />
    ),
    [companyName, chatOpen, stableClose],
  );

  if (!ready) return null;

  const spiderAt = pos.current;
  const showPill = finePointer && chatOpen && !still && mode !== "nest";
  // The follow pill sits above the panel, so place the two as one block.
  const block = panelSize();
  const panelAt = panelPosition(
    spiderAt,
    { w: block.w, h: block.h + (showPill ? 40 : 0) },
    view(),
  );
  const label = chatOpen ? "Close chat" : "Chat with our AI assistant";

  return (
    <>
      <style>{`[data-robo-highlight]{outline:2px solid #E50914;outline-offset:6px;border-radius:18px;box-shadow:0 0 0 8px rgba(229,9,20,.12),0 0 48px rgba(229,9,20,.45);transition:box-shadow .3s}`}</style>
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[45] h-full w-full overflow-visible"
      >
        <defs>
          <RigGlowFilterDefs />
        </defs>
        {snapshot && (
          <>
            <RigSvg snapshot={snapshot} />
            <RobotEye
              x={snapshot.body.x}
              y={snapshot.body.y}
              scale={snapshot.body.scale}
              mode={talking ? "talking" : "idle"}
            />
          </>
        )}
      </svg>
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-expanded={chatOpen}
        onClick={() => {
          if (suppressClick.current) {
            suppressClick.current = false;
            return;
          }
          toggleChat();
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={`fixed left-0 top-0 z-[45] touch-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent ${mode === "nest" ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}`}
        style={{
          width: HIT,
          height: HIT,
          transform: `translate(${spiderAt.x - HIT / 2}px, ${spiderAt.y - HIT / 2}px)`,
        }}
      />

      {bubble && !chatOpen && (
        <button
          type="button"
          onClick={openChat}
          className="fixed z-[60] max-w-[240px] rounded-2xl border border-border bg-[#0E0E0F]/95 px-4 py-3 text-left text-[13px] leading-snug text-foreground shadow-[0_0_24px_rgba(229,9,20,0.25)]"
          style={{
            left: Math.max(
              12,
              Math.min(spiderAt.x - 250, window.innerWidth - 252),
            ),
            top: Math.max(12, spiderAt.y - 90),
          }}
        >
          {bubbleText ?? greeting}
        </button>
      )}

      {chatMounted && (
        <div
          ref={panelWrap}
          className="fixed z-[60]"
          style={{
            left: panelAt.x,
            top: panelAt.y,
            visibility: chatOpen ? "visible" : "hidden",
          }}
        >
          {showPill && (
            <button
              type="button"
              onClick={() => setFollowing((f) => !f)}
              aria-pressed={following}
              className="mb-2 rounded-full border border-border bg-[#0E0E0F]/95 px-3.5 py-1.5 font-mono text-[10.5px] tracking-[0.12em] text-muted hover:text-foreground"
            >
              {following ? "🕷 STAY HERE" : "🕷 FOLLOW ME"}
            </button>
          )}
          {panelEl}
        </div>
      )}
    </>
  );
}
