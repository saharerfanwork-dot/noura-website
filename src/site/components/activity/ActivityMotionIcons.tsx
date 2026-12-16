"use client";

import React from "react";
import { ActivityMotionKind } from "./activityData";

/**
 * Hero Athletic Animation:
 * Minimal running silhouette with alternating legs, gentle bob, turquoise motion trails,
 * and an animated circular progress ring tied to today's exercise goal (60 min reference).
 */
export const ActivityHeroAnimation: React.FC<{
  progressPct: number;
}> = ({ progressPct }) => {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, progressPct));
  const offset = circ * (1 - clamped / 100);

  return (
    <div
      className="relative flex h-36 w-36 shrink-0 items-center justify-center sm:h-40 sm:w-40"
      aria-hidden="true"
    >
      <svg viewBox="0 0 132 132" fill="none" className="h-full w-full">
        {/* Outer Subtle Track */}
        <circle
          cx="66"
          cy="66"
          r={r}
          stroke="#1B7FA8"
          strokeOpacity="0.16"
          strokeWidth="7"
        />
        {/* Animated Circular Progress Ring */}
        <circle
          cx="66"
          cy="66"
          r={r}
          stroke="#1B7FA8"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 66 66)"
          className="transition-all duration-700 ease-out"
        />
        {/* Restrained Orange Accent Dot */}
        <circle cx="66" cy="14" r="3.5" fill="#FE8B03" />

        {/* Subtle Motion Trails Behind Runner */}
        <g stroke="#1B7FA8" strokeLinecap="round">
          <path
            d="M32 54H44"
            strokeWidth="2"
            className="noura-run-trail"
          />
          <path
            d="M27 65H42"
            strokeWidth="2.2"
            className="noura-run-trail"
            style={{ animationDelay: "0.28s" }}
          />
          <path
            d="M33 76H45"
            strokeWidth="1.8"
            className="noura-run-trail"
            style={{ animationDelay: "0.52s" }}
          />
        </g>

        {/* Minimal Athletic Running Silhouette */}
        <g
          className="noura-run-bob"
          stroke="#0D424D"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Head */}
          <circle cx="72" cy="43" r="5.5" fill="#1B7FA8" stroke="none" />
          {/* Torso leaning forward */}
          <path d="M70 51L64 68" stroke="#0D424D" />
          {/* Front & Back Arms */}
          <path d="M68 55L79 59L85 54" stroke="#1B7FA8" strokeWidth="2.8" />
          <path d="M67 56L56 62L51 58" stroke="#0D424D" strokeWidth="2.6" />
          {/* Alternating Legs */}
          <path
            d="M64 68L75 76L71 89"
            stroke="#1B7FA8"
            className="noura-run-leg-a"
          />
          <path
            d="M64 68L54 78L47 84"
            stroke="#0D424D"
            className="noura-run-leg-b"
          />
        </g>
      </svg>
    </div>
  );
};

/**
 * Sport-Specific Animated SVG Illustrations (No Emojis):
 * - running: animated running silhouette + motion trail
 * - cycling: rotating spoked wheels + frame + motion trail
 * - swimming: gliding swimmer over horizontal turquoise wave paths
 * - strength: controlled vertical barbell lift
 * - yoga: calm breathing stretching silhouette
 * - sports: dynamic athletic arc & ball trajectory
 */
export const SportMotionIcon: React.FC<{
  kind: ActivityMotionKind;
  className?: string;
}> = ({ kind, className = "h-10 w-10" }) => {
  switch (kind) {
    case "running":
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M7 22H14M5 27H13"
            stroke="#1B7FA8"
            strokeOpacity="0.55"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="noura-run-trail"
          />
          <g
            className="noura-run-bob"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="29" cy="12" r="3.4" fill="#1B7FA8" />
            <path d="M27 17L23 27" stroke="#0D424D" strokeWidth="2.4" />
            <path d="M26 19L34 22L38 19" stroke="#1B7FA8" strokeWidth="2" />
            <path
              d="M23 27L31 32L29 40"
              stroke="#1B7FA8"
              strokeWidth="2.3"
              className="noura-run-leg-a"
            />
            <path
              d="M23 27L16 33L13 38"
              stroke="#0D424D"
              strokeWidth="2.3"
              className="noura-run-leg-b"
            />
          </g>
        </svg>
      );

    case "cycling":
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M4 34H10"
            stroke="#FE8B03"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="noura-run-trail"
          />
          {/* Rear Rotating Wheel */}
          <g className="noura-wheel-spin">
            <circle cx="14" cy="32" r="7.5" stroke="#1B7FA8" strokeWidth="2" />
            <path
              d="M14 25V39M7 32H21"
              stroke="#1B7FA8"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
          </g>
          {/* Front Rotating Wheel */}
          <g className="noura-wheel-spin">
            <circle cx="35" cy="32" r="7.5" stroke="#1B7FA8" strokeWidth="2" />
            <path
              d="M35 25V39M28 32H42"
              stroke="#1B7FA8"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
          </g>
          {/* Minimal Bicycle Frame */}
          <path
            d="M14 32L23 20H32L35 32M23 20L25 32H14M20 17H26M30 16H35"
            stroke="#0D424D"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "swimming":
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          {/* Gliding Minimal Swimmer */}
          <g className="noura-swim-glide" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="33" cy="17" r="3.2" fill="#0D424D" />
            <path
              d="M13 24L25 21L32 23"
              stroke="#0D424D"
              strokeWidth="2.4"
            />
            <path
              d="M23 21L29 14L35 16"
              stroke="#1B7FA8"
              strokeWidth="2.1"
            />
          </g>
          {/* Flowing Horizontal Turquoise Water Waves */}
          <g className="noura-water-wave-a">
            <path
              d="M2 31 Q 8 27, 14 31 T 26 31 T 38 31 T 50 31 T 62 31"
              stroke="#1B7FA8"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
          <g className="noura-water-wave-b">
            <path
              d="M2 37 Q 8 34, 14 37 T 26 37 T 38 37 T 50 37 T 62 37"
              stroke="#38A3CC"
              strokeOpacity="0.65"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        </svg>
      );

    case "strength":
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          {/* Subtle Controlled Lifting Motion */}
          <g className="noura-lift-motion" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 18H38" stroke="#0D424D" strokeWidth="2.4" />
            <rect x="7" y="13" width="4" height="10" rx="1.5" fill="#1B7FA8" />
            <rect x="37" y="13" width="4" height="10" rx="1.5" fill="#1B7FA8" />
            <rect x="12" y="15" width="2.5" height="6" rx="1" fill="#FE8B03" />
            <rect x="33.5" y="15" width="2.5" height="6" rx="1" fill="#FE8B03" />
          </g>
          <circle cx="24" cy="24" r="3" fill="#0D424D" />
          <path
            d="M24 28V37M18 31L24 29L30 31M20 42L24 37L28 42"
            stroke="#0D424D"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "yoga":
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          {/* Calm Breathing Aura */}
          <circle
            cx="24"
            cy="24"
            r="17"
            stroke="#1B7FA8"
            strokeOpacity="0.22"
            strokeWidth="1.6"
            className="noura-yoga-breathe"
          />
          <g
            className="noura-yoga-breathe"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="24" cy="13" r="3.2" fill="#1B7FA8" />
            <path
              d="M24 18V30"
              stroke="#0D424D"
              strokeWidth="2.4"
            />
            <path
              d="M14 23C17 20 21 20 24 21C27 20 31 20 34 23"
              stroke="#1B7FA8"
              strokeWidth="2.1"
            />
            <path
              d="M14 35C18 31 22 30 24 30C26 30 30 31 34 35C30 37 18 37 14 35Z"
              stroke="#0D424D"
              strokeWidth="2.1"
            />
          </g>
        </svg>
      );

    case "sports":
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M8 34C14 18 28 12 40 16"
            stroke="#1B7FA8"
            strokeDasharray="3 4"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <g className="noura-run-bob">
            <circle
              cx="30"
              cy="22"
              r="9"
              stroke="#0D424D"
              strokeWidth="2"
              fill="#1B7FA8"
              fillOpacity="0.14"
            />
            <path
              d="M23 17C27 20 31 24 37 26M24 28C28 24 32 19 35 15"
              stroke="#1B7FA8"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
          <circle cx="14" cy="34" r="2.5" fill="#FE8B03" />
        </svg>
      );
  }
};
