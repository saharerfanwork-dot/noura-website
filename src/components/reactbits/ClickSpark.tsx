"use client";

import React, { useRef, useState } from "react";

interface SparkBurst {
  id: number;
  x: number;
  y: number;
}

interface ClickSparkProps {
  children: React.ReactNode;
  sparkColor?: string;
  sparkCount?: number;
  className?: string;
}

/**
 * Adapted from ReactBits `ClickSpark` (reactbits.dev — Animations).
 * Emits a crisp radial micro-spark burst from the exact pointer tap/click point.
 */
export const ClickSpark: React.FC<ClickSparkProps> = ({
  children,
  sparkColor = "#1B7FA8",
  sparkCount = 8,
  className = "",
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [bursts, setBursts] = useState<SparkBurst[]>([]);
  const nextId = useRef(0);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const id = ++nextId.current;
    const burst = { id, x: e.clientX - rect.left, y: e.clientY - rect.top };
    setBursts((prev) => [...prev.slice(-4), burst]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 520);
  };

  return (
    <div ref={ref} onClick={handleClick} className={`relative ${className}`}>
      {children}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {bursts.map((burst) => (
          <div
            key={burst.id}
            className="absolute"
            style={{ left: burst.x, top: burst.y }}
          >
            {Array.from({ length: sparkCount }).map((_, idx) => {
              const angle = (360 / sparkCount) * idx;
              return (
                <span
                  key={idx}
                  className="rb-spark-ray absolute block h-2.5 w-0.5 rounded-full"
                  style={{
                    backgroundColor: sparkColor,
                    ["--spark-rot" as string]: `${angle}deg`,
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
