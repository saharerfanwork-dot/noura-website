"use client";

import React from "react";
import { X } from "lucide-react";

interface WaterCompletionCelebrationProps {
  open: boolean;
  onClose: () => void;
}

const FOUNTAIN_DROPS = [
  { dx: "-52px", dy: "-82px", delay: "0.05s", size: "h-2.5 w-2" },
  { dx: "-34px", dy: "-96px", delay: "0.18s", size: "h-3 w-2.5" },
  { dx: "-14px", dy: "-104px", delay: "0.1s", size: "h-2 w-1.5" },
  { dx: "16px", dy: "-102px", delay: "0.24s", size: "h-2.5 w-2" },
  { dx: "36px", dy: "-92px", delay: "0.08s", size: "h-3 w-2.5" },
  { dx: "54px", dy: "-78px", delay: "0.28s", size: "h-2 w-1.5" },
  { dx: "-24px", dy: "-68px", delay: "0.42s", size: "h-2 w-1.5" },
  { dx: "26px", dy: "-66px", delay: "0.36s", size: "h-2 w-1.5" },
];

/**
 * 4-Stage 8-Glass Completion Celebration:
 * Stage 1: Completion recognition & settle
 * Stage 2: Large 3D-inspired transparent glass vessel enters
 * Stage 3: Energetic turquoise water fountain & gravity-arcing droplets burst from opening
 * Stage 4: Refined Persian completion message
 */
export const WaterCompletionCelebration: React.FC<
  WaterCompletionCelebrationProps
> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="تکمیل هدف آب روزانه"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D424D]/35 p-4 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="noura-vessel-enter relative flex w-full max-w-md flex-col items-center overflow-hidden rounded-[2.25rem] border p-6 text-center shadow-2xl sm:p-8"
        style={{
          background: "linear-gradient(180deg, #FFFDF9 0%, #FFF4E9 100%)",
          borderColor: "rgba(27, 127, 168, 0.35)",
        }}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پیام تکمیل هدف آب"
          className="absolute left-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-ink-1/15 bg-white/80 text-ink-2 transition hover:bg-white hover:text-ink-1"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Stage 1 Badge */}
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1B7FA8]/12 px-3.5 py-1 text-[11px] font-black text-[#0D424D]">
          <span className="h-2 w-2 rounded-full bg-[#FE8B03]" />
          ۸ از ۸ لیوان • ۲٬۰۰۰ میلی‌لیتر تکمیل شد
        </span>

        {/* Stage 2 & 3: Large Transparent Glass Vessel + Turquoise Water Fountain */}
        <div className="relative mt-4 flex h-64 w-64 items-end justify-center sm:h-72 sm:w-72">
          {/* Gravity-arcing Droplets Bursting From Vessel Opening */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[116px] z-20 -translate-x-1/2"
          >
            {FOUNTAIN_DROPS.map((drop, i) => (
              <svg
                key={i}
                viewBox="0 0 12 16"
                className={`noura-fountain-drop absolute left-0 top-0 ${drop.size}`}
                style={
                  {
                    "--dx": drop.dx,
                    "--dy": drop.dy,
                    animationDelay: drop.delay,
                  } as React.CSSProperties
                }
              >
                <path
                  d="M6 1C6 1 11 7 11 10.5C11 13.5 8.8 15.5 6 15.5C3.2 15.5 1 13.5 1 10.5C1 7 6 1 6 1Z"
                  fill="#1B7FA8"
                />
              </svg>
            ))}
          </div>

          <svg
            viewBox="0 0 220 240"
            fill="none"
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="nouraVesselLiquid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38A3CC" stopOpacity="0.92" />
                <stop offset="45%" stopColor="#1B7FA8" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#0D424D" stopOpacity="0.98" />
              </linearGradient>
              <linearGradient id="nouraGlassBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
                <stop offset="50%" stopColor="#E0F2FE" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.55" />
              </linearGradient>
              <clipPath id="nouraVesselClip">
                <path d="M84 106 L136 106 L152 156 C158 178 148 214 110 214 C72 214 62 178 68 156 Z" />
              </clipPath>
            </defs>

            {/* Water Fountain Streams Bursting Upward From Opening (y=102) */}
            <g strokeLinecap="round">
              <path
                d="M110 105 C106 64 84 32 58 64"
                stroke="#1B7FA8"
                strokeWidth="3.5"
                className="noura-fountain-stream"
              />
              <path
                d="M110 105 C114 64 136 32 162 64"
                stroke="#1B7FA8"
                strokeWidth="3.5"
                className="noura-fountain-stream"
                style={{ animationDelay: "0.22s" }}
              />
              <path
                d="M110 105 C108 54 96 18 76 46"
                stroke="#38A3CC"
                strokeWidth="2.6"
                className="noura-fountain-stream"
                style={{ animationDelay: "0.45s" }}
              />
              <path
                d="M110 105 C112 54 124 18 144 46"
                stroke="#38A3CC"
                strokeWidth="2.6"
                className="noura-fountain-stream"
                style={{ animationDelay: "0.62s" }}
              />
              <path
                d="M110 105 L110 22"
                stroke="#7DD3FC"
                strokeWidth="3"
                className="noura-fountain-stream"
                style={{ animationDelay: "0.12s" }}
              />
            </g>

            {/* Soft Shadow Under Vessel */}
            <ellipse
              cx="110"
              cy="222"
              rx="50"
              ry="8"
              fill="#0D424D"
              fillOpacity="0.16"
            />

            {/* Vessel Back Glass Rim */}
            <ellipse
              cx="110"
              cy="104"
              rx="28"
              ry="7"
              fill="#E0F2FE"
              fillOpacity="0.55"
              stroke="#1B7FA8"
              strokeWidth="1.6"
            />

            {/* Liquid Inside Vessel */}
            <g clipPath="url(#nouraVesselClip)">
              <rect
                x="56"
                y="128"
                width="108"
                height="94"
                fill="url(#nouraVesselLiquid)"
              />
              <ellipse
                cx="110"
                cy="128"
                rx="40"
                ry="6.5"
                fill="#7DD3FC"
                fillOpacity="0.55"
              />
            </g>

            {/* 3D-Inspired Transparent Glass Carafe Outline & Reflections */}
            <path
              d="M82 104 L84 114 L66 156 C58 182 70 216 110 216 C150 216 162 182 154 156 L136 114 L138 104"
              fill="url(#nouraGlassBody)"
              stroke="#0D424D"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Front Glass Lip */}
            <path
              d="M82 104 C82 109 138 109 138 104"
              stroke="#1B7FA8"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Left Vertical Glass Highlight */}
            <path
              d="M78 158 C73 176 78 196 91 204"
              stroke="#FFFFFF"
              strokeOpacity="0.72"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Subtle Nora Orange Accent Spark at Vessel Rim */}
            <circle cx="139" cy="103" r="3" fill="#FE8B03" />
          </svg>
        </div>

        {/* Stage 4: Refined Persian Completion Message */}
        <div className="mt-2 space-y-2">
          <h3 className="font-persian text-xl font-black text-[#1D1A18] sm:text-2xl">
            آفرین! هدف آب امروز شما تکمیل شد.
          </h3>
          <p className="font-persian text-xs leading-6 text-ink-2 sm:text-sm">
            امروز به اندازه کافی برای آبرسانی بدن خود وقت گذاشتید.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 rounded-xl bg-[#1B7FA8] px-6 py-2.5 text-xs font-black text-white shadow-sm transition hover:bg-[#0D424D]"
        >
          ادامه
        </button>
      </div>
    </div>
  );
};
