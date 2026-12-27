"use client";

import { useEffect, useRef, useState } from "react";

/** What a reader sees as one character: a Sinhala letter and its vowel signs are typed together. */
function letters(word: string): string[] {
  if (typeof Intl.Segmenter !== "function") return Array.from(word);
  return Array.from(new Intl.Segmenter().segment(word), (s) => s.segment);
}

/**
 * Types and deletes through `words` on its own line. Rendered as a block
 * with a fixed min-height (2 lines, in `em` so it scales with the headline's
 * font-size) — this is what stops the growing/shrinking text from reflowing
 * the content below it as it types.
 */
export function TypingWord({ words }: { words: string[] }) {
  const [text, setText] = useState(words[0] ?? "");
  const stateRef = useRef({ w: 0, i: letters(words[0] ?? "").length, deleting: false });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || words.length < 2) return;
    let timeout: ReturnType<typeof setTimeout>;

    const step = () => {
      const s = stateRef.current;
      const current = letters(words[s.w]);
      if (!s.deleting && s.i < current.length) {
        s.i++;
      } else if (!s.deleting && s.i >= current.length) {
        s.deleting = true;
        setText(words[s.w]);
        timeout = setTimeout(step, 1800);
        return;
      } else if (s.deleting && s.i > 0) {
        s.i--;
      } else {
        s.deleting = false;
        s.w = (s.w + 1) % words.length;
      }
      setText(letters(words[s.w]).slice(0, s.i).join(""));
      timeout = setTimeout(step, s.deleting ? 45 : 95);
    };

    timeout = setTimeout(step, 2200);
    return () => clearTimeout(timeout);
  }, [words]);

  return <span className="nl-glow-text block min-h-[2.1em] text-accent">{text}</span>;
}
