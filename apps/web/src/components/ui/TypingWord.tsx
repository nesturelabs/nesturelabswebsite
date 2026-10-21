"use client";

import { useEffect, useRef, useState } from "react";

export function TypingWord({ words }: { words: string[] }) {
  const [text, setText] = useState(words[0] ?? "");
  const stateRef = useRef({ w: 0, i: words[0]?.length ?? 0, deleting: false });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || words.length < 2) return;
    let timeout: ReturnType<typeof setTimeout>;

    const step = () => {
      const s = stateRef.current;
      const current = words[s.w];
      if (!s.deleting && s.i < current.length) {
        s.i++;
      } else if (!s.deleting && s.i >= current.length) {
        s.deleting = true;
        setText(current);
        timeout = setTimeout(step, 1800);
        return;
      } else if (s.deleting && s.i > 0) {
        s.i--;
      } else {
        s.deleting = false;
        s.w = (s.w + 1) % words.length;
      }
      setText(words[s.w].slice(0, s.i));
      timeout = setTimeout(step, s.deleting ? 45 : 95);
    };

    timeout = setTimeout(step, 2200);
    return () => clearTimeout(timeout);
  }, [words]);

  return (
    <span className="text-accent nl-glow-text">
      {text}
      <span className="nl-caret ml-1.5 inline-block h-[0.78em] w-[3px] translate-y-[0.1em] bg-accent" aria-hidden="true" />
    </span>
  );
}
