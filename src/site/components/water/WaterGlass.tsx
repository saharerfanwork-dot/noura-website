"use client";

import React, { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { faNum } from "../../../lib/format";
import { WATER_GLASS_CAPACITY_ML } from "./waterState";

interface WaterGlassProps {
  index: number;
  amountMl: number;
  onAdd: (index: number) => void;
  onRemove: (index: number) => void;
}

/**
 * Delicate, realistic transparent drinking glass (250 ml) with tapered walls,
 * SVG-clipped turquoise liquid, continuous horizontal surface wave, tiny bubbles,
 * and a realistic top-down pouring stream + impact ripple on `+`.
 */
export const WaterGlass: React.FC<WaterGlassProps> = ({
  index,
  amountMl,
  onAdd,
  onRemove,
}) => {
  const uid = useId().replace(/:/g, "");
  const [pourKey, setPourKey] = useState(0);
  const [isPouring, setIsPouring] = useState(false);
  const [rippling, setRippling] = useState(false);

  const fillRatio = Math.max(0, Math.min(1, amountMl / WATER_GLASS_CAPACITY_ML));
  const fillPct = Math.round(fillRatio * 100);
  const isFull = amountMl >= WATER_GLASS_CAPACITY_ML;
  const isEmpty = amountMl <= 0;

  // Interior liquid coordinates in SVG viewBox (0 0 72 96):
  // Top rim y = 18, glass inner floor y = 84 -> usable liquid height = 62 (from y=22 to y=84)
  const liquidTopY = 84 - fillRatio * 62;
  const liquidHeight = Math.max(0, fillRatio * 62 + 8);

  const triggerRipple = () => {
    setRippling(true);
    window.setTimeout(() => setRippling(false), 720);
  };

  const handleAdd = () => {
    if (isFull) return;
    setPourKey((k) => k + 1);
    setIsPouring(true);
    triggerRipple();
    onAdd(index);
    window.setTimeout(() => setIsPouring(false), 700);
  };

  const handleRemove = () => {
    if (isEmpty) return;
    triggerRipple();
    onRemove(index);
  };

  const clipId = `glass-clip-${uid}`;
  const gradId = `glass-liquid-${uid}`;

  return (
    <div
      data-water-glass={index + 1}
      data-fill-pct={fillPct}
      className="flex flex-col items-center justify-between rounded-2xl border border-[#1B7FA8]/15 bg-white/65 px-1.5 pb-2 pt-2 transition-colors hover:border-[#1B7FA8]/35"
    >
      {/* Delicate Transparent Drinking Glass SVG */}
      <div className="relative flex h-[76px] w-[58px] items-center justify-center sm:h-[82px] sm:w-[62px]">
        <svg
          viewBox="0 0 72 96"
          fill="none"
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            {/* Interior glass cavity clipPath (tapered drinking glass walls) */}
            <clipPath id={clipId}>
              <path d="M14 20 L58 20 L53 84 C52.6 87 46 89 36 89 C26 89 19.4 87 19 84 Z" />
            </clipPath>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38A3CC" stopOpacity="0.88" />
              <stop offset="45%" stopColor="#1B7FA8" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#0D424D" stopOpacity="0.96" />
            </linearGradient>
          </defs>

          {/* Back Rim Ellipse */}
          <ellipse
            cx="36"
            cy="18"
            rx="23"
            ry="4.2"
            fill="#E0F2FE"
            fillOpacity="0.26"
            stroke="#0D424D"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />

          {/* Clipped Liquid Body + Continuous Wave Surface + Subtle Bubbles */}
          <g clipPath={`url(#${clipId})`}>
            <g
              style={{
                transform: `translateY(${liquidTopY}px)`,
                transition: "transform 580ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {amountMl > 0 && (
                <>
                  {/* Main liquid column */}
                  <rect
                    x="10"
                    y="4"
                    width="52"
                    height={liquidHeight + 16}
                    fill={`url(#${gradId})`}
                  />

                  {/* Animated Horizontal Dual Wave Crest */}
                  <g className="noura-water-wave-a">
                    <path
                      d="M0 4 Q 9 0, 18 4 T 36 4 T 54 4 T 72 4 T 90 4 T 108 4 T 126 4 T 144 4 L 144 14 L 0 14 Z"
                      fill="#1B7FA8"
                      fillOpacity={rippling ? "0.96" : "0.86"}
                    />
                  </g>
                  <g className="noura-water-wave-b">
                    <path
                      d="M0 5 Q 9 8.5, 18 5 T 36 5 T 54 5 T 72 5 T 90 5 T 108 5 T 126 5 T 144 5 L 144 14 L 0 14 Z"
                      fill="#7DD3FC"
                      fillOpacity={rippling ? "0.52" : "0.34"}
                    />
                  </g>

                  {/* Tiny Infrequent Translucent Bubbles */}
                  <circle
                    cx="26"
                    cy="24"
                    r="1.4"
                    fill="#FFFFFF"
                    fillOpacity="0.55"
                    className="noura-bubble-rise"
                  />
                  <circle
                    cx="44"
                    cy="32"
                    r="1.1"
                    fill="#FFFFFF"
                    fillOpacity="0.48"
                    className="noura-bubble-rise"
                    style={{ animationDelay: "1.9s" }}
                  />
                </>
              )}
            </g>

            {/* Surface Impact Ripple & Micro Splashes during + Pour */}
            {isPouring && (
              <g key={`rip-${pourKey}`}>
                <ellipse
                  cx="36"
                  cy={Math.min(82, liquidTopY + 3)}
                  rx="13"
                  ry="3"
                  stroke="#BAE6FD"
                  strokeWidth="1.5"
                  className="noura-pour-ripple"
                  style={{ transformOrigin: `36px ${Math.min(82, liquidTopY + 3)}px` }}
                />
              </g>
            )}
          </g>

          {/* Realistic Pouring Stream Entering Directly From Above Rim to Liquid Surface */}
          {isPouring && (
            <g key={`stream-${pourKey}`}>
              <rect
                x="34"
                y="-8"
                width="4"
                height={Math.max(24, liquidTopY + 12)}
                rx="2"
                fill="#1B7FA8"
                className="noura-pour-stream"
                style={{ transformOrigin: "36px -8px" }}
              />
              <rect
                x="35.3"
                y="-8"
                width="1.3"
                height={Math.max(22, liquidTopY + 10)}
                rx="0.65"
                fill="#BAE6FD"
                fillOpacity="0.85"
                className="noura-pour-stream"
                style={{ transformOrigin: "36px -8px" }}
              />
            </g>
          )}

          {/* Tapered Transparent Drinking Glass Outer Outline & Thick Glass Base */}
          <path
            d="M13 18 L18.5 84.5 C19 88.5 26 91 36 91 C46 91 53 88.5 53.5 84.5 L59 18"
            stroke={isFull ? "#1B7FA8" : "#0D424D"}
            strokeOpacity={isFull ? "0.78" : "0.38"}
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Thick Bottom Glass Curve */}
          <path
            d="M19.5 82.5 C23 86 49 86 52.5 82.5"
            stroke="#0D424D"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />
          {/* Front Rim Lip */}
          <path
            d="M13 18 C13 21.6 59 21.6 59 18"
            stroke="#1B7FA8"
            strokeOpacity="0.55"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          {/* Subtle Left Glass Reflection Highlight */}
          <path
            d="M19 28 L22.5 76"
            stroke="#FFFFFF"
            strokeOpacity="0.72"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M52 28 L49.5 62"
            stroke="#FFFFFF"
            strokeOpacity="0.4"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Glass Name & Live Volume */}
      <div className="mt-1 text-center">
        <div className="text-[10.5px] font-black leading-tight text-ink-1">
          لیوان {faNum(index + 1)}
        </div>
        <div
          dir="ltr"
          className="text-[9.5px] font-bold tabular-nums text-[#0D424D]/80"
        >
          {faNum(amountMl)} ml
        </div>
      </div>

      {/* Always-Visible Accessible + and - Controls */}
      <div className="mt-1.5 flex w-full items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={handleAdd}
          disabled={isFull}
          aria-label={`افزودن آب به لیوان ${faNum(index + 1)}`}
          className="inline-flex h-7 w-7 min-h-[28px] min-w-[28px] items-center justify-center rounded-lg border border-[#1B7FA8]/35 bg-white text-[#1B7FA8] transition hover:bg-[#1B7FA8] hover:text-white active:scale-90 disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={handleRemove}
          disabled={isEmpty}
          aria-label={`کاهش آب از لیوان ${faNum(index + 1)}`}
          className="inline-flex h-7 w-7 min-h-[28px] min-w-[28px] items-center justify-center rounded-lg border border-[#0D424D]/25 bg-white text-[#0D424D] transition hover:bg-[#0D424D] hover:text-white active:scale-90 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
