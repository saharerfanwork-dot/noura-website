"use client";

import React from "react";

interface WaterWaveProps {
  /** Height of the wave crest band in px */
  height?: number;
  /** Boosts wave contrast briefly when liquid level changes */
  rippling?: boolean;
}

/**
 * Continuous horizontal SVG wave surface attached to the top edge of any water body.
 */
export const WaterWave: React.FC<WaterWaveProps> = ({
  height = 10,
  rippling = false,
}) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 right-0 overflow-hidden"
      style={{ top: -height + 1, height }}
    >
      {/* Primary turquoise wave */}
      <svg
        viewBox="0 0 240 16"
        preserveAspectRatio="none"
        className="noura-water-wave-a h-full w-[200%]"
      >
        <path
          d="M0 8 Q 15 2, 30 8 T 60 8 T 90 8 T 120 8 T 150 8 T 180 8 T 210 8 T 240 8 L 240 16 L 0 16 Z"
          fill="#1B7FA8"
          fillOpacity={rippling ? "0.95" : "0.86"}
        />
      </svg>

      {/* Secondary lighter crest wave */}
      <svg
        viewBox="0 0 240 16"
        preserveAspectRatio="none"
        className="noura-water-wave-b absolute inset-0 h-full w-[200%]"
      >
        <path
          d="M0 9 Q 15 14, 30 9 T 60 9 T 90 9 T 120 9 T 150 9 T 180 9 T 210 9 T 240 9 L 240 16 L 0 16 Z"
          fill="#38A3CC"
          fillOpacity={rippling ? "0.52" : "0.35"}
        />
      </svg>
    </div>
  );
};
