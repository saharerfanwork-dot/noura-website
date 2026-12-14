"use client";

import React, { useRef, useState } from "react";

interface MagnetProps {
  children: React.ReactNode;
  magnetStrength?: number;
  className?: string;
}

/**
 * Adapted from ReactBits `Magnet` (reactbits.dev — Animations).
 * Applies gentle spring-physics cursor attraction to primary CTAs on mouse hover.
 */
export const Magnet: React.FC<MagnetProps> = ({
  children,
  magnetStrength = 0.22,
  className = "",
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * magnetStrength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * magnetStrength;
    setActive(true);
    setOffset({ x: Math.max(-10, Math.min(10, dx)), y: Math.max(-8, Math.min(8, dy)) });
  };

  const handleLeave = () => {
    setActive(false);
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`inline-block will-change-transform ${className}`}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition: active
          ? "transform 120ms ease-out"
          : "transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1)",
      }}
    >
      {children}
    </div>
  );
};
