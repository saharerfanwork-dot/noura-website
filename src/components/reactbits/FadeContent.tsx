"use client";

import React, { useEffect, useRef, useState } from "react";

interface FadeContentProps {
  children: React.ReactNode;
  blur?: boolean | number;
  duration?: number;
  delay?: number;
  threshold?: number;
  initialOpacity?: number;
  once?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Adapted from ReactBits `FadeContent` (reactbits.dev/animations/fade-content)
 * for Next.js + RTL Persian UI with `prefers-reduced-motion` support.
 */
export const FadeContent: React.FC<FadeContentProps> = ({
  children,
  blur = false,
  duration = 700,
  delay = 0,
  threshold = 0.1,
  initialOpacity = 0,
  once = true,
  className = "",
  style,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  const durationMs = duration > 10 ? duration : duration * 1000;
  const delayMs = delay > 10 ? delay : delay * 1000;
  const blurPx = typeof blur === "number" ? blur : blur ? 10 : 0;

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
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once, threshold]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : initialOpacity,
        filter: blurPx > 0 ? (inView ? "blur(0px)" : `blur(${blurPx}px)`) : undefined,
        transition: `opacity ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, filter ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
