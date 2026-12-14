"use client";

import React, { useEffect, useRef, useState } from "react";

interface BlurTextProps {
  text: string;
  delay?: number;
  direction?: "top" | "bottom";
  className?: string;
  threshold?: number;
}

/**
 * Adapted from ReactBits `BlurText` (reactbits.dev — Text Animations).
 * Strictly animates by WORDS (never by characters) so Persian cursive
 * ligatures and ZWNJ joins remain 100% intact. Respects reduced motion.
 */
export const BlurText: React.FC<BlurTextProps> = ({
  text,
  delay = 45,
  direction = "top",
  className = "",
  threshold = 0.1,
}) => {
  const words = text.split(" ");
  const ref = useRef<HTMLSpanElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setInView(true);
      return;
    }
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  const offset = direction === "top" ? "-12px" : "12px";

  return (
    <span ref={ref} className={`inline ${className}`}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span
            className="inline-block will-change-[transform,opacity,filter]"
            style={{
              opacity: inView ? 1 : 0,
              filter: inView ? "blur(0px)" : "blur(7px)",
              transform: inView ? "translateY(0px)" : `translateY(${offset})`,
              transition: `opacity 480ms cubic-bezier(0.22,1,0.36,1) ${idx * delay}ms, filter 520ms cubic-bezier(0.22,1,0.36,1) ${idx * delay}ms, transform 520ms cubic-bezier(0.22,1,0.36,1) ${idx * delay}ms`,
            }}
          >
            {word}
          </span>
          {idx < words.length - 1 ? " " : ""}
        </React.Fragment>
      ))}
    </span>
  );
};
