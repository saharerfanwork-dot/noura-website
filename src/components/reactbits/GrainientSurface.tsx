"use client";

import React from "react";
import { assetPath } from "../../lib/assetPath";

interface GrainientSurfaceProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Inspired by ReactBits `Grainient` (reactbits.dev/c/backgrounds/grainient) and
 * Noura's own `shaders/grainient.frag` palette (`#FFFAF6`, `#FFE2BD`, `#D5E5E7`
 * in light; `#1D1A18`, `#203539`, `#2B4A50` in dark) layered with Noura's real
 * `paper_grain.png` tile for subtle editorial warmth at 60fps with zero WebGL overhead.
 */
export const GrainientSurface: React.FC<GrainientSurfaceProps> = ({
  children,
  className = "",
}) => {
  return (
    <div className={`rb-grainient relative overflow-hidden ${className}`}>
      <div aria-hidden="true" className="rb-grainient-mesh pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045] mix-blend-multiply dark:mix-blend-soft-light"
        style={{
          backgroundImage: `url(${assetPath("/home/paper_grain.png")})`,
          backgroundRepeat: "repeat",
          backgroundSize: "180px 180px",
        }}
      />
      <div className="relative z-[1]">{children}</div>
    </div>
  );
};
