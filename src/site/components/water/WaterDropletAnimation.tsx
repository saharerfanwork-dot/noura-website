"use client";

import React from "react";

export interface DropletBurst {
  id: number;
  xPercent: number;
}

interface WaterDropletAnimationProps {
  bursts: DropletBurst[];
  waterLevelPct: number;
}

/**
 * Renders falling turquoise droplets above the daily reservoir that descend
 * into the water surface and generate subtle circular impact ripples.
 */
export const WaterDropletAnimation: React.FC<WaterDropletAnimationProps> = ({
  bursts,
  waterLevelPct,
}) => {
  if (bursts.length === 0) return null;

  const surfaceBottom = `${Math.max(8, Math.min(92, waterLevelPct))}%`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      {bursts.map((burst) => (
        <React.Fragment key={burst.id}>
          {/* Primary Falling Droplet */}
          <svg
            viewBox="0 0 16 22"
            className="noura-droplet-fall absolute top-0 h-4 w-3 -translate-x-1/2"
            style={{ left: `${burst.xPercent}%` }}
          >
            <path
              d="M8 1C8 1 15 9.5 15 14.5C15 18.4 11.9 21 8 21C4.1 21 1 18.4 1 14.5C1 9.5 8 1 8 1Z"
              fill="#1B7FA8"
              stroke="#7DD3FC"
              strokeWidth="1"
            />
          </svg>

          {/* Secondary Micro Droplet */}
          <svg
            viewBox="0 0 16 22"
            className="noura-droplet-fall absolute top-1 h-2.5 w-2 -translate-x-1/2"
            style={{
              left: `${Math.min(92, burst.xPercent + 4)}%`,
              animationDelay: "90ms",
            }}
          >
            <path
              d="M8 1C8 1 15 9.5 15 14.5C15 18.4 11.9 21 8 21C4.1 21 1 18.4 1 14.5C1 9.5 8 1 8 1Z"
              fill="#38A3CC"
            />
          </svg>

          {/* Impact Circular Ripple on the Reservoir Surface */}
          <span
            className="noura-reservoir-ripple absolute h-3.5 w-14 rounded-full border border-sky-200/90"
            style={{
              left: `${burst.xPercent}%`,
              bottom: surfaceBottom,
              animationDelay: "320ms",
            }}
          />
        </React.Fragment>
      ))}
    </div>
  );
};
