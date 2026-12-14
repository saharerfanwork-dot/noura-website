"use client";

import React, { useEffect, useRef, useState } from "react";

interface TextTypeProps {
  phrases: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number;
  className?: string;
}

/**
 * Adapted from ReactBits `TextType` (reactbits.dev — Text Animations) and
 * Noura's own Persian-hardened implementation (`NouraReactApp/components/TextType.tsx`).
 * Uses `Array.from()` codepoints so Persian glyphs + ZWNJ never split mid-sequence.
 */
export const TextType: React.FC<TextTypeProps> = ({
  phrases,
  typingSpeed = 52,
  deletingSpeed = 28,
  pauseDuration = 1900,
  className = "",
}) => {
  const key = JSON.stringify(phrases);
  const [shown, setShown] = useState(phrases[0] ?? "");
  const mountedRef = useRef(false);

  useEffect(() => {
    const list = (JSON.parse(key) as string[]).filter(Boolean);
    if (list.length === 0) return;

    // Preserve deterministic SSR first paint, then begin typing loop after mount
    let timer = 0;
    let phrase = 0;
    let count = mountedRef.current ? 0 : Array.from(list[0]).length;
    let deleting = !mountedRef.current;
    mountedRef.current = true;

    const tick = () => {
      const chars = Array.from(list[phrase]);
      if (!deleting) {
        count = Math.min(chars.length, count + 1);
        setShown(chars.slice(0, count).join(""));
        if (count >= chars.length) {
          deleting = true;
          timer = window.setTimeout(tick, pauseDuration);
          return;
        }
        timer = window.setTimeout(tick, typingSpeed);
        return;
      }
      count = Math.max(0, count - 1);
      setShown(chars.slice(0, count).join(""));
      if (count === 0) {
        deleting = false;
        phrase = (phrase + 1) % list.length;
        timer = window.setTimeout(tick, 320);
        return;
      }
      timer = window.setTimeout(tick, deletingSpeed);
    };

    timer = window.setTimeout(tick, pauseDuration);
    return () => window.clearTimeout(timer);
  }, [key, typingSpeed, deletingSpeed, pauseDuration]);

  return (
    <span className={`inline-flex items-center ${className}`}>
      <span>{shown}</span>
      <span
        aria-hidden="true"
        className="rb-caret ms-0.5 inline-block h-[1em] w-[2px] rounded-full bg-[#FF8F00]"
      />
    </span>
  );
};
