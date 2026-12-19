"use client";

import React, { useId } from "react";
import { faNum } from "../../../lib/format";
import { WATER_DAILY_GOAL_ML, WaterUnit } from "./waterState";
import { DropletBurst } from "./WaterDropletAnimation";

interface DailyWaterPitcherProps {
  totalMl: number;
  goalMl?: number;
  unit?: WaterUnit;
  bursts: DropletBurst[];
  rippling: boolean;
  overflowing: boolean;
}

const CASCADE_DROPS = [
  { left: "14%", delay: "0.05s", h: "h-4 w-2.5" },
  { left: "26%", delay: "0.35s", h: "h-3.5 w-2" },
  { left: "38%", delay: "0.18s", h: "h-4 w-2.5" },
  { left: "50%", delay: "0.52s", h: "h-3.5 w-2" },
  { left: "62%", delay: "0.12s", h: "h-4 w-2.5" },
  { left: "74%", delay: "0.42s", h: "h-3.5 w-2" },
  { left: "86%", delay: "0.26s", h: "h-4 w-2.5" },
];

/**
 * Realistic Transparent Glass Water Pitcher below the 8 glasses:
 * - Reflects cumulative daily intake (0..2,000 ml) with clipped animated turquoise liquid
 * - Receives falling droplets entering the pitcher opening on every + glass addition
 * - Triggers an expressive cascading water overflow at 2,000 ml that travels DOWNWARD
 *   and visibly passes IN FRONT OF the lower text/content inside `#spread-water` (z-40, pointer-events-none).
 */
export const DailyWaterPitcher: React.FC<DailyWaterPitcherProps> = ({
  totalMl,
  goalMl = WATER_DAILY_GOAL_ML,
  unit = "glass",
  bursts,
  rippling,
  overflowing,
}) => {
  const uid = useId().replace(/:/g, "");
  const clipId = `pitcher-clip-${uid}`;
  const gradId = `pitcher-liquid-${uid}`;

  const safeGoal = Math.max(1000, goalMl);
  const ratio = Math.max(0, Math.min(1, totalMl / safeGoal));
  const percent = Math.round(ratio * 100);
  const remainingMl = Math.max(0, safeGoal - totalMl);
  const goalGlasses = Math.round((safeGoal / 250) * 10) / 10;
  const totalGlasses = Math.round((totalMl / 250) * 10) / 10;

  // Inside pitcher viewBox (0 0 180 180):
  // Rim opening y = 34, pitcher floor y = 158 -> liquid rises from y=158 up to y=32 when full/overflowing
  const liquidTopY = overflowing ? 28 : 158 - ratio * 124;

  return (
    <div
      className="relative flex flex-col items-center gap-4 rounded-2xl border border-[#1B7FA8]/20 bg-white/80 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
      role="progressbar"
      aria-label="پارچ آب روزانه"
      aria-valuemin={0}
      aria-valuemax={safeGoal}
      aria-valuenow={totalMl}
    >
      {/* ── TRANSPARENT WATER PITCHER SILHOUETTE ───────────────────────── */}
      <div className="relative flex h-40 w-40 shrink-0 items-center justify-center sm:h-44 sm:w-44">
        {/* Falling Droplets Entering the Pitcher Opening */}
        {bursts.map((burst) => (
          <svg
            key={burst.id}
            viewBox="0 0 16 22"
            aria-hidden="true"
            className="noura-droplet-fall pointer-events-none absolute left-1/2 top-0 z-20 h-4 w-3 -translate-x-1/2"
          >
            <path
              d="M8 1C8 1 15 9.5 15 14.5C15 18.4 11.9 21 8 21C4.1 21 1 18.4 1 14.5C1 9.5 8 1 8 1Z"
              fill="#1B7FA8"
              stroke="#7DD3FC"
              strokeWidth="1"
            />
          </svg>
        ))}

        <svg
          viewBox="0 0 180 180"
          fill="none"
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <clipPath id={clipId}>
              {/* Interior cavity of the glass pitcher */}
              <path d="M48 34 L118 34 L122 52 C127 72 135 104 128 138 C124 152 110 160 85 160 C60 160 46 152 42 138 C35 104 43 72 48 52 Z" />
            </clipPath>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38A3CC" stopOpacity="0.88" />
              <stop offset="45%" stopColor="#1B7FA8" stopOpacity="0.93" />
              <stop offset="100%" stopColor="#0D424D" stopOpacity="0.97" />
            </linearGradient>
          </defs>

          {/* Soft Base Shadow */}
          <ellipse
            cx="85"
            cy="168"
            rx="46"
            ry="6"
            fill="#0D424D"
            fillOpacity="0.12"
          />

          {/* Subtle Glass Handle on Right Side */}
          <path
            d="M121 56 C148 56 154 78 148 106 C144 124 132 132 126 132"
            stroke="#0D424D"
            strokeOpacity="0.34"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M121 56 C148 56 154 78 148 106 C144 124 132 132 126 132"
            stroke="#FFFFFF"
            strokeOpacity="0.65"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Pitcher Back Rim / Opening */}
          <ellipse
            cx="83"
            cy="34"
            rx="37"
            ry="7.5"
            fill="#E0F2FE"
            fillOpacity="0.32"
            stroke="#0D424D"
            strokeOpacity="0.28"
            strokeWidth="1.4"
          />

          {/* Clipped Cumulative Turquoise Liquid Inside Pitcher */}
          <g clipPath={`url(#${clipId})`}>
            <g
              style={{
                transform: `translateY(${liquidTopY}px)`,
                transition: "transform 620ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {totalMl > 0 && (
                <>
                  <rect
                    x="30"
                    y="6"
                    width="112"
                    height="155"
                    fill={`url(#${gradId})`}
                  />
                  {/* Continuous Animated Horizontal Wave Surface */}
                  <g className="noura-water-wave-a">
                    <path
                      d="M0 6 Q 15 0, 30 6 T 60 6 T 90 6 T 120 6 T 150 6 T 180 6 T 210 6 T 240 6 L 240 18 L 0 18 Z"
                      fill="#1B7FA8"
                      fillOpacity={rippling || overflowing ? "0.96" : "0.88"}
                    />
                  </g>
                  <g className="noura-water-wave-b">
                    <path
                      d="M0 7 Q 15 12, 30 7 T 60 7 T 90 7 T 120 7 T 150 7 T 180 7 T 210 7 T 240 7 L 240 18 L 0 18 Z"
                      fill="#7DD3FC"
                      fillOpacity={rippling || overflowing ? "0.58" : "0.38"}
                    />
                  </g>
                  {/* Subtle Bubbles Inside Pitcher */}
                  <circle
                    cx="68"
                    cy="40"
                    r="2"
                    fill="#FFFFFF"
                    fillOpacity="0.5"
                    className="noura-bubble-rise"
                  />
                  <circle
                    cx="98"
                    cy="56"
                    r="1.6"
                    fill="#FFFFFF"
                    fillOpacity="0.45"
                    className="noura-bubble-rise"
                    style={{ animationDelay: "1.5s" }}
                  />
                </>
              )}
            </g>

            {/* Surface Impact Ripple When Droplets Arrive */}
            {bursts.length > 0 && (
              <ellipse
                cx="83"
                cy={Math.min(152, Math.max(40, liquidTopY + 5))}
                rx="22"
                ry="4.5"
                stroke="#BAE6FD"
                strokeWidth="1.8"
                className="noura-pour-ripple"
                style={{
                  transformOrigin: `83px ${Math.min(152, Math.max(40, liquidTopY + 5))}px`,
                }}
              />
            )}
          </g>

          {/* Pitcher Transparent Glass Body & Pouring Spout */}
          <path
            d="M36 33 C42 35 46 42 47 52 C42 72 34 104 41 139 C45 154 60 162 85 162 C110 162 125 154 129 139 C136 104 128 72 123 52 L120 34"
            stroke={percent >= 100 ? "#1B7FA8" : "#0D424D"}
            strokeOpacity={percent >= 100 ? "0.82" : "0.42"}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Front Rim Lip + Spout Highlight */}
          <path
            d="M36 33 C48 42 114 42 120 34"
            stroke="#1B7FA8"
            strokeOpacity="0.65"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Soft Glass Reflections */}
          <path
            d="M52 62 C47 86 48 118 55 142"
            stroke="#FFFFFF"
            strokeOpacity="0.72"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M116 64 C121 88 120 116 114 136"
            stroke="#FFFFFF"
            strokeOpacity="0.38"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Rim Spill Streams (Stage 1->2 when overflowing) */}
          {overflowing && (
            <g fill="none" strokeLinecap="round">
              {/* Left spout overflow cascade */}
              <path
                d="M44 35 C28 40 22 68 24 118 C25 154 18 190 22 230"
                stroke="#1B7FA8"
                strokeWidth="7"
                strokeOpacity="0.78"
                className="noura-overflow-spill"
              />
              <path
                d="M44 35 C30 42 25 70 26 116 C27 152 21 186 24 224"
                stroke="#7DD3FC"
                strokeWidth="2.5"
                strokeOpacity="0.82"
                className="noura-overflow-spill"
                style={{ animationDelay: "0.18s" }}
              />
              {/* Right rim overflow cascade */}
              <path
                d="M118 35 C132 42 138 72 136 122 C135 158 142 192 138 232"
                stroke="#1B7FA8"
                strokeWidth="6.5"
                strokeOpacity="0.74"
                className="noura-overflow-spill"
                style={{ animationDelay: "0.12s" }}
              />
              {/* Front center rim waterfall sheet */}
              <path
                d="M78 39 C78 72 74 124 80 176 C84 205 78 228 82 250"
                stroke="#38A3CC"
                strokeWidth="9"
                strokeOpacity="0.62"
                className="noura-overflow-spill"
                style={{ animationDelay: "0.24s" }}
              />
            </g>
          )}
        </svg>
      </div>

      {/* ── READABLE PERSIAN DAILY PROGRESS METRICS ───────────────────── */}
      <div className="flex flex-1 flex-col gap-2.5 text-center sm:text-right">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-between">
          <span className="text-xs font-extrabold text-[#0D424D]">
            پارچ جمع کل آب امروز
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-black tabular-nums ${
              percent >= 100
                ? "bg-[#FE8B03] text-white"
                : "bg-[#1B7FA8]/12 text-[#1B7FA8]"
            }`}
          >
            {faNum(percent)}٪ تکمیل
          </span>
        </div>

        <div className="font-persian text-2xl font-black tabular-nums text-[#1D1A18]">
          {unit === "glass" ? (
            <>
              {faNum(totalGlasses)}{" "}
              <span className="text-sm font-bold text-ink-3">
                از {faNum(goalGlasses)} لیوان ({faNum(totalMl)} ml)
              </span>
            </>
          ) : (
            <>
              {faNum(totalMl)}{" "}
              <span className="text-sm font-bold text-ink-3">
                از {faNum(safeGoal)} میلی‌لیتر
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold text-ink-2 sm:justify-start">
          <span className="rounded-lg bg-[#1B7FA8]/8 px-2.5 py-1 text-[#0D424D]">
            {remainingMl > 0
              ? `باقیمانده تا هدف: ${faNum(remainingMl)} میلی‌لیتر`
              : `هدف ${faNum(safeGoal)} میلی‌لیتر تکمیل شد`}
          </span>
          <span className="rounded-lg bg-[#FFF4E9] px-2.5 py-1 text-[#1D1A18]">
            {faNum(totalGlasses)} از {faNum(goalGlasses)} لیوان
          </span>
        </div>
      </div>

      {/* ── EXPRESSIVE DOWNWARD OVERFLOW WATER CASCADE IN FRONT OF LOWER CONTENT ── */}
      {overflowing && (
        <div
          data-water-overflow="active"
          aria-hidden="true"
          className="noura-overflow-veil pointer-events-none absolute -bottom-[220px] -left-5 -right-5 top-[42px] z-40 overflow-visible rounded-[2rem]"
        >
          {/* Translucent Cascading Water Veil Flowing Downward Over Lower Text & Caption */}
          <div
            className="noura-overflow-cascade absolute inset-0 rounded-[2rem]"
            style={{
              background:
                "linear-gradient(180deg, rgba(56,163,204,0) 0%, rgba(56,163,204,0.34) 14%, rgba(27,127,168,0.44) 52%, rgba(13,66,77,0.30) 84%, rgba(27,127,168,0) 100%)",
            }}
          />

          {/* Flowing Vertical Water Ribbons / Shimmer Streaks */}
          <svg
            viewBox="0 0 400 320"
            fill="none"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <path
              d="M55 8 C48 85 68 175 44 315"
              stroke="#38A3CC"
              strokeWidth="12"
              strokeOpacity="0.48"
              strokeLinecap="round"
              className="noura-overflow-spill"
            />
            <path
              d="M135 8 C145 95 120 185 142 315"
              stroke="#1B7FA8"
              strokeWidth="16"
              strokeOpacity="0.42"
              strokeLinecap="round"
              className="noura-overflow-spill"
              style={{ animationDelay: "0.14s" }}
            />
            <path
              d="M210 8 C198 110 222 195 204 315"
              stroke="#7DD3FC"
              strokeWidth="9"
              strokeOpacity="0.58"
              strokeLinecap="round"
              className="noura-overflow-spill"
              style={{ animationDelay: "0.28s" }}
            />
            <path
              d="M285 8 C295 95 274 190 292 315"
              stroke="#1B7FA8"
              strokeWidth="14"
              strokeOpacity="0.4"
              strokeLinecap="round"
              className="noura-overflow-spill"
              style={{ animationDelay: "0.08s" }}
            />
            <path
              d="M350 8 C342 88 362 182 344 315"
              stroke="#38A3CC"
              strokeWidth="10"
              strokeOpacity="0.44"
              strokeLinecap="round"
              className="noura-overflow-spill"
              style={{ animationDelay: "0.22s" }}
            />
          </svg>

          {/* Falling Cascade Droplets Passing Over Lower Text */}
          {CASCADE_DROPS.map((d, idx) => (
            <svg
              key={idx}
              viewBox="0 0 12 16"
              className={`noura-overflow-drop absolute top-4 ${d.h}`}
              style={{ left: d.left, animationDelay: d.delay }}
            >
              <path
                d="M6 1C6 1 11 7 11 10.5C11 13.5 8.8 15.5 6 15.5C3.2 15.5 1 13.5 1 10.5C1 7 6 1 6 1Z"
                fill="#1B7FA8"
                fillOpacity="0.82"
              />
            </svg>
          ))}
        </div>
      )}
    </div>
  );
};
