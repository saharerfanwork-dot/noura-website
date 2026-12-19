"use client";

import React, { useEffect, useRef } from "react";
import { Pause, Play } from "lucide-react";
import { assetPath } from "../../../lib/assetPath";

export interface WheelFeatureItem {
  id: string;
  label: string;
  shortLabel?: string;
}

interface GlowingFeatureWheelProps {
  items: WheelFeatureItem[];
  activeIndex: number;
  autoRotating: boolean;
  onSelectIndex: (index: number, isManual: boolean) => void;
  onToggleAutoRotate: () => void;
}

const SIZE = 600;
const CX = SIZE / 2;
const CY = SIZE / 2;
const OUTER_R = 236;
const INNER_R = 72;
const TEXT_R = 160;
const SEGMENT_COUNT = 9;
const SEG_DEG = 360 / SEGMENT_COUNT; // 40 deg each
const AUTO_DEG_PER_MS = 360 / (SEGMENT_COUNT * 5500); // ~5.5s per segment

/** Split longer Persian labels into balanced 2-line stacks for maximum legibility. */
const LABEL_LINES: Record<string, string[]> = {
  "ثبت غذا": ["ثبت غذا"],
  "تغذیه و رژیم غذایی": ["تغذیه و", "رژیم غذایی"],
  "چی بخورم؟": ["چی بخورم؟"],
  "پایش خواب": ["پایش خواب"],
  "چرخه قاعدگی": ["چرخه قاعدگی"],
  "فستینگ": ["فستینگ"],
  "پایش آب بدن": ["پایش آب", "بدن"],
  "فعالیت بدنی و ورزش": ["فعالیت بدنی", "و ورزش"],
  "آمار و تحلیل سلامت": ["آمار و تحلیل", "سلامت"],
};

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function buildWedgePath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  endDeg: number
) {
  const p1 = polarToCartesian(cx, cy, outerR, startDeg);
  const p2 = polarToCartesian(cx, cy, outerR, endDeg);
  const p3 = polarToCartesian(cx, cy, innerR, endDeg);
  const p4 = polarToCartesian(cx, cy, innerR, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${p1.x} ${p1.y}`,
    `A ${outerR} ${outerR} 0 ${large} 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${innerR} ${innerR} 0 ${large} 0 ${p4.x} ${p4.y}`,
    "Z",
  ].join(" ");
}

function normalizeDeg(deg: number) {
  return ((deg % 360) + 360) % 360;
}

/**
 * Large interactive 9-segment rotating wheel with refined Nora-orange luminous glow
 * and outward zoom/expansion on the active segment (rendered on top z-layer).
 * Uses direct DOM transform updates via requestAnimationFrame (zero re-renders/frame).
 */
export const GlowingFeatureWheel: React.FC<GlowingFeatureWheelProps> = ({
  items,
  activeIndex,
  autoRotating,
  onSelectIndex,
  onToggleAutoRotate,
}) => {
  const wheelRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef<number>(normalizeDeg(-(activeIndex * SEG_DEG + SEG_DEG / 2)));
  const lastActiveRef = useRef<number>(activeIndex);

  useEffect(() => {
    lastActiveRef.current = activeIndex;
  }, [activeIndex]);

  const snapToIndex = (index: number) => {
    if (!wheelRef.current) return;
    const targetMod = normalizeDeg(-(index * SEG_DEG + SEG_DEG / 2));
    const currentMod = normalizeDeg(angleRef.current);
    let delta = targetMod - currentMod;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const nextAngle = angleRef.current + delta;
    angleRef.current = nextAngle;
    wheelRef.current.style.transition =
      "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)";
    wheelRef.current.style.transform = `rotate(${nextAngle}deg)`;
  };

  useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;

    if (!autoRotating) {
      snapToIndex(activeIndex);
      return;
    }

    el.style.transition = "none";
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(80, now - lastTime);
      lastTime = now;

      angleRef.current += dt * AUTO_DEG_PER_MS;
      el.style.transform = `rotate(${angleRef.current}deg)`;

      const pointerLocalDeg = normalizeDeg(-angleRef.current);
      const nextIdx = Math.floor(pointerLocalDeg / SEG_DEG) % items.length;
      if (nextIdx !== lastActiveRef.current) {
        lastActiveRef.current = nextIdx;
        onSelectIndex(nextIdx, false);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRotating, items.length]);

  const handleSegmentClick = (idx: number) => {
    lastActiveRef.current = idx;
    snapToIndex(idx);
    onSelectIndex(idx, true);
  };

  const toFa = (n: number) =>
    String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

  // Render inactive segments first and the active segment LAST so it sits cleanly on top
  const orderedIndices: number[] = [];
  for (let i = 0; i < items.length; i++) {
    if (i !== activeIndex) orderedIndices.push(i);
  }
  if (activeIndex >= 0 && activeIndex < items.length) {
    orderedIndices.push(activeIndex);
  }

  return (
    <div className="flex w-full flex-col items-center">
      {/* Large Responsive Wheel Stage */}
      <div className="relative flex w-full max-w-[340px] items-center justify-center sm:max-w-[460px] lg:max-w-[540px] xl:max-w-[560px]">
        {/* Ambient Nora-Orange Luminous Aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 rounded-full blur-[54px]"
          style={{
            background:
              "radial-gradient(circle, rgba(254,139,3,0.36) 0%, rgba(254,139,3,0.14) 48%, rgba(255,244,233,0) 74%)",
          }}
        />

        {/* Top 12 o'clock Active Position Indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center sm:top-1"
        >
          <span className="h-3.5 w-3.5 rounded-full bg-[#FE8B03] shadow-[0_0_20px_5px_rgba(254,139,3,0.7)]" />
          <span
            className="h-0 w-0 border-x-[9px] border-t-[13px] border-x-transparent border-t-[#FE8B03]"
            style={{ filter: "drop-shadow(0 3px 8px rgba(254,139,3,0.6))" }}
          />
        </div>

        {/* Rotating Layer (SVG wedges + crisp HTML Persian labels sharing one GPU transform) */}
        <div
          ref={wheelRef}
          className="relative z-10 h-full w-full aspect-square will-change-transform"
          style={{
            transform: `rotate(${normalizeDeg(-(activeIndex * SEG_DEG + SEG_DEG / 2))}deg)`,
          }}
        >
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="h-full w-full select-none overflow-visible"
            role="tablist"
            aria-label="چرخه‌ی تعاملی امکانات اپلیکیشن نورا"
          >
            <defs>
              <linearGradient id="noraRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FE8B03" stopOpacity="0.98" />
                <stop offset="45%" stopColor="#FFD096" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#FE8B03" stopOpacity="0.98" />
              </linearGradient>
              <filter id="noraGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="activeWedgeGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="9" result="outerBlur" />
                <feFlood floodColor="#FE8B03" floodOpacity="0.58" result="glowColor" />
                <feComposite in="glowColor" in2="outerBlur" operator="in" result="softGlow" />
                <feMerge>
                  <feMergeNode in="softGlow" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <linearGradient id="activeWedgeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FF9E2C" />
                <stop offset="100%" stopColor="#F27D00" />
              </linearGradient>
            </defs>

            {/* Outer Luminous Track + Animated Light Trail */}
            <circle
              cx={CX}
              cy={CY}
              r={OUTER_R + 22}
              fill="none"
              stroke="rgba(254,139,3,0.18)"
              strokeWidth="2.2"
            />
            <circle
              cx={CX}
              cy={CY}
              r={OUTER_R + 22}
              fill="none"
              stroke="url(#noraRingGrad)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="240 1400"
              filter="url(#noraGlow)"
              className="origin-center animate-[spin_9s_linear_infinite] motion-reduce:animate-none"
              style={{ transformOrigin: `${CX}px ${CY}px` }}
            />

            {/* Soft Cream Wheel Backdrop */}
            <circle
              cx={CX}
              cy={CY}
              r={OUTER_R + 5}
              fill="#FFFFFF"
              stroke="rgba(254,139,3,0.38)"
              strokeWidth="1.8"
            />

            {/* 9 Wedges (active rendered LAST on top with outward zoom) */}
            {orderedIndices.map((idx) => {
              const item = items[idx];
              const startDeg = idx * SEG_DEG;
              const endDeg = startDeg + SEG_DEG;
              const midDeg = startDeg + SEG_DEG / 2;
              const isActive = idx === activeIndex;

              const rad = ((midDeg - 90) * Math.PI) / 180;
              const popDist = isActive ? 12 : 0;
              const tx = Math.cos(rad) * popDist;
              const ty = Math.sin(rad) * popDist;

              const path = buildWedgePath(
                CX,
                CY,
                INNER_R,
                OUTER_R,
                startDeg,
                endDeg
              );

              return (
                <g
                  key={item.id}
                  role="tab"
                  tabIndex={0}
                  aria-selected={isActive}
                  aria-label={item.label}
                  onClick={() => handleSegmentClick(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSegmentClick(idx);
                    }
                  }}
                  style={{
                    transformOrigin: `${CX}px ${CY}px`,
                    transform: isActive
                      ? `translate(${tx}px, ${ty}px) scale(1.06)`
                      : "translate(0px, 0px) scale(1)",
                    opacity: isActive ? 1 : 0.88,
                    transition:
                      "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease",
                  }}
                  className="cursor-pointer outline-none"
                >
                  <path
                    d={path}
                    fill={
                      isActive
                        ? "url(#activeWedgeGrad)"
                        : idx % 2 === 0
                        ? "#FFF9F2"
                        : "#FFF2E2"
                    }
                    stroke={isActive ? "#FFFFFF" : "rgba(254,139,3,0.32)"}
                    strokeWidth={isActive ? "3.2" : "1.4"}
                    filter={isActive ? "url(#activeWedgeGlow)" : undefined}
                    className="transition-colors duration-300 hover:fill-[#FFE4C2]"
                  />
                </g>
              );
            })}
          </svg>

          {/* Crisp HTML Persian Labels (guarantees native HarfBuzz shaping at every angle) */}
          <div className="pointer-events-none absolute inset-0">
            {items.map((item, idx) => {
              const midDeg = idx * SEG_DEG + SEG_DEG / 2;
              const isActive = idx === activeIndex;
              const rad = ((midDeg - 90) * Math.PI) / 180;
              const rPct = ((TEXT_R + (isActive ? 22 : 0)) / SIZE) * 100;
              const leftPct = 50 + Math.cos(rad) * rPct;
              const topPct = 50 + Math.sin(rad) * rPct;
              const flip = midDeg > 90 && midDeg < 270;
              const textRotation = flip ? midDeg + 90 : midDeg - 90;
              const lines = LABEL_LINES[item.label] ?? [item.shortLabel ?? item.label];

              return (
                <div
                  key={`lbl-${item.id}`}
                  dir="rtl"
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    transform: `translate(-50%, -50%) rotate(${textRotation}deg) ${
                      isActive ? "scale(1.08)" : "scale(1)"
                    }`,
                    transition:
                      "left 420ms cubic-bezier(0.22, 1, 0.36, 1), top 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                  className={`absolute whitespace-nowrap text-center leading-tight ${
                    isActive
                      ? "z-20 text-[12px] font-black text-white sm:text-[13.5px] lg:text-[15px]"
                      : "z-10 text-[10.5px] font-bold text-[#1D1A18] sm:text-[12px] lg:text-[13.5px]"
                  }`}
                >
                  {lines.map((line) => (
                    <div key={line}>{line}</div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        {/* Fixed Center Hub Ring + Official Nora Logo */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 z-20 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[4px] border-[#FE8B03] bg-white p-2 sm:h-28 sm:w-28 sm:p-3 lg:h-32 lg:w-32"
          style={{
            boxShadow:
              "0 0 28px rgba(254,139,3,0.42), inset 0 0 0 5px #FFF4E9",
          }}
        >
          <img
            src={assetPath("/brand/icon-512.png")}
            alt="نشان نورا"
            className="h-full w-full rounded-full object-contain"
          />
        </div>
      </div>

      {/* Subtle Controls Row Below Wheel */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onToggleAutoRotate}
          className="inline-flex items-center gap-2 rounded-full border border-[#FE8B03]/35 bg-white px-4 py-2 text-xs font-extrabold text-[#1D1A18] shadow-sm transition hover:border-[#FE8B03] hover:text-[#FE8B03]"
        >
          {autoRotating ? (
            <>
              <Pause className="h-3.5 w-3.5 text-[#FE8B03]" />
              <span>توقف چرخش خودکار</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-[#FE8B03]" />
              <span>ادامه چرخش خودکار</span>
            </>
          )}
        </button>

        <span className="rounded-full bg-[#0D424D]/10 px-3.5 py-2 text-xs font-extrabold text-[#0D424D]">
          {toFa(activeIndex + 1)} از {toFa(items.length)}
        </span>
      </div>
    </div>
  );
};
