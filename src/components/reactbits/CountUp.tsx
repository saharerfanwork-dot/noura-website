"use client";

import React, { useEffect, useRef, useState } from "react";
import { faNum } from "../../lib/format";

interface CountUpProps {
  end: number;
  start?: number;
  duration?: number;
  className?: string;
  suffix?: string;
  prefix?: string;
}

/**
 * Adapted from ReactBits `CountUp` (reactbits.dev — Text Animations).
 * Renders the final value deterministically on SSR (zero hydration mismatch),
 * then smoothly animates `start → end` once scrolled into view using `faNum()`.
 */
export const CountUp: React.FC<CountUpProps> = ({
  end,
  start = 0,
  duration = 1350,
  className = "",
  suffix = "",
  prefix = "",
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState<number>(end);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasAnimated.current) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setValue(end);
      hasAnimated.current = true;
      return;
    }
    if (typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasAnimated.current) return;
        hasAnimated.current = true;
        io.disconnect();

        const startTime = performance.now();
        const frame = (now: number) => {
          const elapsed = now - startTime;
          const progress = Math.min(1, elapsed / duration);
          // Ease out cubic
          const eased = 1 - Math.pow(1 - progress, 3);
          setValue(Math.round(start + (end - start) * eased));
          if (progress < 1) requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      },
      { threshold: 0.2 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [start, end, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {faNum(value)}
      {suffix}
    </span>
  );
};
