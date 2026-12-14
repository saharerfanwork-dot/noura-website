"use client";

import React from "react";

interface ShinyTextProps {
  text: string;
  className?: string;
  speedSec?: number;
}

/**
 * Adapted from ReactBits `ShinyText` (reactbits.dev — Text Animations).
 * Sweeps a subtle warm-amber / teal light sheen across a short label
 * without breaking Persian script legibility.
 */
export const ShinyText: React.FC<ShinyTextProps> = ({
  text,
  className = "",
  speedSec = 4.2,
}) => {
  return (
    <span
      className={`rb-shiny-text inline-block ${className}`}
      style={{ animationDuration: `${speedSec}s` }}
    >
      {text}
    </span>
  );
};
