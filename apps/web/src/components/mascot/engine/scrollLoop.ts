import { prefersReducedMotion } from "./reducedMotion";

/**
 * Polls `getWidth()` across consecutive rAF+50ms-timeout pairs until it
 * stabilizes (or `maxTries` is exhausted), then calls `onReady`. Guards
 * against measuring section boxes mid-reflow / mid-font-load on mount.
 */
export function settleThenLayout(getWidth: () => number, onReady: () => void, maxTries = 12): () => void {
  let cancelled = false;
  let tries = 0;
  let lastWidth = -1;
  let raf = 0;
  let timeout: ReturnType<typeof setTimeout> | undefined;

  function check() {
    if (cancelled) return;
    const width = getWidth();
    if (width === lastWidth || tries >= maxTries) {
      onReady();
      return;
    }
    lastWidth = width;
    tries++;
    raf = requestAnimationFrame(() => {
      timeout = setTimeout(check, 50);
    });
  }

  check();

  return () => {
    cancelled = true;
    cancelAnimationFrame(raf);
    if (timeout) clearTimeout(timeout);
  };
}

export function createResizeDebouncer(callback: () => void, delay = 60) {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  return () => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(callback, delay);
  };
}

/**
 * Runs `tick` every animation frame regardless of scroll delta (so idle
 * breathing / leg smoothing keep animating), unless the user prefers
 * reduced motion, in which case `tick` runs exactly once and no rAF loop
 * is scheduled at all.
 */
export function startTickLoop(tick: () => void): () => void {
  if (prefersReducedMotion()) {
    tick();
    return () => {};
  }
  let raf = 0;
  let stopped = false;
  function loop() {
    if (stopped) return;
    tick();
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
  };
}

/**
 * Self-healing retry: if a layout pass reports too many collapsed
 * waypoints (DOM not settled yet), retry with exponential backoff.
 */
export function createSelfHealRetry(relayout: () => void, maxDelay = 2000) {
  let attempt = 0;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  return {
    retry() {
      const delay = Math.min(60 * Math.pow(2, attempt), maxDelay);
      attempt++;
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(relayout, delay);
    },
    reset() {
      attempt = 0;
      if (timeout) clearTimeout(timeout);
    },
    dispose() {
      if (timeout) clearTimeout(timeout);
    },
  };
}
