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
 * animates `start → end` on first scroll-in, and smoothly transitions from the
 * currently displayed value whenever `end` updates dynamically afterwards.
 */
export const CountUp: React.FC<CountUpProps> = ({
  end,
  start = 0,
  duration = 900,
  className = "",
  suffix = "",
  prefix = "",
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState<number>(end);
  const valueRef = useRef<number>(end);
  const hasAnimated = useRef(false);
  const isVisibleRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  const animateBetween = (fromVal: number, toVal: number, ms: number) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (
      fromVal === toVal ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      valueRef.current = toVal;
      setValue(toVal);
      return;
    }

    const startTime = performance.now();
    const frame = (now: number) => {
      const progress = Math.min(1, (now - startTime) / Math.max(120, ms));
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(fromVal + (toVal - fromVal) * eased);
      valueRef.current = next;
      setValue(next);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(frame);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      hasAnimated.current = true;
      isVisibleRef.current = true;
      valueRef.current = end;
      setValue(end);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        isVisibleRef.current = true;
        if (!hasAnimated.current) {
          hasAnimated.current = true;
          io.disconnect();
          animateBetween(start, end, duration);
        }
      },
      { threshold: 0.15 }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
    // Initial scroll-in observer runs once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hasAnimated.current) {
      valueRef.current = end;
      setValue(end);
      return;
    }
    animateBetween(valueRef.current, end, Math.min(duration, 420));
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [end, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {faNum(value)}
      {suffix}
    </span>
  );
};
