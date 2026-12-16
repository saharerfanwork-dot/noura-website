"use client";

import React from "react";

interface WaterPourAnimationProps {
  /** Percentage of the glass currently filled (0..100) */
  fillPercent: number;
  /** Unique trigger key incremented on each + press */
  pourKey: number;
}

/**
 * Renders a narrow turquoise pouring stream from the top edge of the selected
 * glass down to its live water surface, plus a surface impact ripple.
 */
export const WaterPourAnimation: React.FC<WaterPourAnimationProps> = ({
  fillPercent,
  pourKey,
}) => {
  if (pourKey <= 0) return null;

  const streamHeightPct = Math.max(12, 100 - fillPercent);

  return (
    <div
      key={pourKey}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      {/* Narrow Turquoise Stream Entering From Top Rim */}
      <div
        className="noura-pour-stream absolute left-1/2 top-0 w-[5px] -translate-x-1/2 rounded-b-full"
        style={{
          height: `${streamHeightPct}%`,
          background:
            "linear-gradient(180deg, rgba(125,211,252,0.95) 0%, #1B7FA8 60%, #0D424D 100%)",
          boxShadow: "0 0 8px rgba(27, 127, 168, 0.55)",
        }}
      />

      {/* Surface Impact Ripple Ring */}
      <div
        className="noura-pour-ripple absolute left-1/2 h-3 w-9 -translate-x-1/2 rounded-full border border-sky-200/90"
        style={{
          bottom: `calc(${Math.max(4, fillPercent)}% - 4px)`,
        }}
      />
    </div>
  );
};
