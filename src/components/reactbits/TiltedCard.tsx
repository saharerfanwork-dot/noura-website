"use client";

import React, { useRef, useState } from "react";

interface TiltedCardProps {
  children: React.ReactNode;
  className?: string;
  rotateAmplitude?: number;
  scaleOnHover?: number;
  restingTiltDeg?: number;
}

/**
 * Adapted from ReactBits `TiltedCard` (reactbits.dev — Components).
 * Smooth 3D perspective tilt tracking desktop cursor position with
 * graceful flat fallback on coarse touch devices & reduced motion.
 */
export const TiltedCard: React.FC<TiltedCardProps> = ({
  children,
  className = "",
  rotateAmplitude = 7,
  scaleOnHover = 1.015,
  restingTiltDeg = -1,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState<string>("");
  const [hovering, setHovering] = useState(false);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-py * rotateAmplitude * 2).toFixed(2);
    const ry = (px * rotateAmplitude * 2).toFixed(2);
    setHovering(true);
    setTransform(
      `perspective(960px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(${scaleOnHover}, ${scaleOnHover}, 1)`
    );
  };

  const handleLeave = () => {
    setHovering(false);
    setTransform("");
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`will-change-transform ${className}`}
      style={{
        transform:
          transform || `perspective(960px) rotateZ(${restingTiltDeg}deg)`,
        transition: hovering
          ? "transform 110ms ease-out"
          : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {children}
    </div>
  );
};
