"use client";

import React from "react";

interface BorderGlowProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Adapted from ReactBits `BorderGlow` (reactbits.dev — Components) and
 * Noura's own CSS-driven implementation (`NouraReactApp/components/ai/BorderGlow.tsx`).
 * Animates a registered `@property --glow-angle` purely on the compositor
 * (zero per-frame React state re-renders).
 */
export const BorderGlow: React.FC<BorderGlowProps> = ({
  children,
  className = "",
}) => {
  return (
    <div className={`rb-border-glow relative isolate ${className}`}>
      <div aria-hidden="true" className="rb-glow-ring" />
      <div className="relative z-[1]">{children}</div>
    </div>
  );
};
