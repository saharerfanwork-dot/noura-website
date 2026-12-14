"use client";

import React from "react";

interface GlareHoverProps {
  children: React.ReactNode;
  className?: string;
  glareColor?: string;
}

/**
 * Adapted from ReactBits `GlareHover` (reactbits.dev — Animations).
 * Sweeps a diagonal subtle light reflection across the surface on hover.
 */
export const GlareHover: React.FC<GlareHoverProps> = ({
  children,
  className = "",
  glareColor = "rgba(255, 244, 233, 0.22)",
}) => {
  return (
    <div
      className={`rb-glare-host relative overflow-hidden ${className}`}
      style={{ ["--rb-glare-color" as string]: glareColor }}
    >
      <div aria-hidden="true" className="rb-glare-sweep pointer-events-none" />
      <div className="relative z-[1] h-full">{children}</div>
    </div>
  );
};
