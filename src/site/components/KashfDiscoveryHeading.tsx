"use client";

import React, { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { AnimatedContent } from "../../components/reactbits/AnimatedContent";
import { DiscoveryFloatingIngredients } from "./discovery/DiscoveryFloatingIngredients";

interface KashfDiscoveryHeadingProps {
  subtitle?: string;
}

const DEFAULT_SUBTITLE =
  "ابزارهای هوشمند نورا برای انتخاب آگاهانه‌تر غذا و پیدا کردن مسیر تغذیه متناسب با شما.";

/**
 * Displays the standalone Persian heading «کشف» paired with an optical magnifying
 * glass that smoothly enters and scans «ک» → «ش» → «ف» in true RTL reading order,
 * followed by a concise Discovery Hub introduction.
 *
 * Uses an unbroken cursive word + clipped optical lens layer so Darbareh Pro's
 * Persian letter joining (`کـشـف`) is never broken while each letter genuinely
 * magnifies inside the lens as it passes over.
 */
export const KashfDiscoveryHeading: React.FC<KashfDiscoveryHeadingProps> = ({
  subtitle = DEFAULT_SUBTITLE,
}) => {
  const [reducedMotion, setReducedMotion] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const wordRef = useRef<HTMLSpanElement | null>(null);
  const lensRef = useRef<HTMLDivElement | null>(null);
  const innerWordRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(prefersReduced);
    if (prefersReduced) return;

    let rafId = 0;
    const cycleMs = 6800; // Calm, deliberate scan cycle
    const start = performance.now();

    // Smoothstep helper
    const smooth = (t: number) => {
      const c = Math.max(0, Math.min(1, t));
      return c * c * (3 - 2 * c);
    };

    const tick = (now: number) => {
      const stage = stageRef.current;
      const word = wordRef.current;
      const lens = lensRef.current;
      const inner = innerWordRef.current;

      if (stage && word && lens && inner) {
        const elapsed = (now - start) % cycleMs;
        const p = elapsed / cycleMs; // 0..1

        const wRect = word.getBoundingClientRect();
        const sRect = stage.getBoundingClientRect();
        const wordW = wRect.width;
        const wordH = wRect.height;
        const wordLeft = wRect.left - sRect.left;
        const wordTop = wRect.top - sRect.top;
        const lensSize = lens.offsetWidth || 88;
        const lensR = lensSize / 2;

        // RTL letter centers inside «کشف» (from right to left):
        // 'ک' ≈ 78% from left edge, 'ش' ≈ 50%, 'ف' ≈ 20%
        const xStart = wordLeft + wordW + lensR * 1.15;
        const xKaf = wordLeft + wordW * 0.78;
        const xShin = wordLeft + wordW * 0.5;
        const xFe = wordLeft + wordW * 0.2;
        const xExit = wordLeft - lensR * 0.9;
        const yCenter = wordTop + wordH * 0.52;

        let cx = xStart;
        let cy = yCenter;
        let opacity = 0;
        let lensScale = 0.9;

        if (p < 0.14) {
          // Enter smoothly from right toward «ک»
          const k = smooth(p / 0.14);
          cx = xStart + (xKaf - xStart) * k;
          cy = yCenter - Math.sin(k * Math.PI) * 6;
          opacity = smooth(p / 0.08);
          lensScale = 0.9 + 0.1 * k;
        } else if (p < 0.28) {
          // Dwell softly over «ک»
          cx = xKaf;
          cy = yCenter;
          opacity = 1;
          lensScale = 1;
        } else if (p < 0.42) {
          // Glide from «ک» to «ش»
          const k = smooth((p - 0.28) / 0.14);
          cx = xKaf + (xShin - xKaf) * k;
          cy = yCenter - Math.sin(k * Math.PI) * 4;
          opacity = 1;
          lensScale = 1;
        } else if (p < 0.56) {
          // Dwell softly over «ش»
          cx = xShin;
          cy = yCenter;
          opacity = 1;
          lensScale = 1;
        } else if (p < 0.7) {
          // Glide from «ش» to «ف»
          const k = smooth((p - 0.56) / 0.14);
          cx = xShin + (xFe - xShin) * k;
          cy = yCenter - Math.sin(k * Math.PI) * 4;
          opacity = 1;
          lensScale = 1;
        } else if (p < 0.84) {
          // Dwell softly over «ف»
          cx = xFe;
          cy = yCenter;
          opacity = 1;
          lensScale = 1;
        } else if (p < 0.94) {
          // Glide smoothly away and fade out before calm pause
          const k = smooth((p - 0.84) / 0.1);
          cx = xFe + (xExit - xFe) * k;
          cy = yCenter + k * 4;
          opacity = 1 - k;
          lensScale = 1 - 0.1 * k;
        } else {
          // Calm pause before repeating
          cx = xStart;
          cy = yCenter;
          opacity = 0;
          lensScale = 0.9;
        }

        // Position circular magnifying lens centered at (cx, cy)
        lens.style.opacity = opacity.toFixed(3);
        lens.style.transform = `translate3d(${(cx - lensR).toFixed(1)}px, ${(
          cy - lensR
        ).toFixed(1)}px, 0) scale(${lensScale.toFixed(3)})`;

        // Align magnified copy of «کشف» inside the circular lens so whatever
        // letter is beneath (cx, cy) magnifies seamlessly in-place!
        const mag = 1.24;
        const innerLeft = lensR - (cx - wordLeft) * mag;
        const innerTop = lensR - (cy - wordTop) * mag;
        inner.style.transform = `translate3d(${innerLeft.toFixed(1)}px, ${innerTop.toFixed(
          1
        )}px, 0) scale(${mag})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-[2rem] pb-4 pt-2 sm:pb-6 sm:pt-4">
      <DiscoveryFloatingIngredients />
      <div
        ref={stageRef}
        className="relative z-10 inline-flex items-center gap-4 px-2 py-4 sm:px-3 sm:py-5"
      >
        {/* Base Unbroken Persian Word «کشف» */}
        <h2 className="relative m-0 select-none font-persian text-6xl font-black leading-none text-ink-1 sm:text-7xl lg:text-[5.5rem]">
          <span ref={wordRef} className="inline-block">
            کشف
          </span>
        </h2>

        {/* Reduced-Motion Static Magnifying Glass Fallback */}
        {reducedMotion && (
          <Search
            className="h-9 w-9 text-[#FE8B03] sm:h-11 sm:w-11"
            strokeWidth={2.2}
            aria-hidden="true"
          />
        )}

        {/* Animated Optical Magnifying Glass Scanning ک → ش → ف */}
        {!reducedMotion && (
          <div
            ref={lensRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-10 h-[76px] w-[76px] opacity-0 will-change-transform sm:h-[92px] sm:w-[92px] lg:h-[108px] lg:w-[108px]"
          >
            {/* Circular Optical Glass with Magnified Unbroken «کشف» */}
            <div
              className="relative h-full w-full overflow-hidden rounded-full border-[2.5px] border-[#FE8B03]"
              style={{
                background: "var(--surface-page)",
                boxShadow:
                  "0 10px 28px -8px rgba(254, 139, 3, 0.34), inset 0 0 14px rgba(254, 139, 3, 0.14)",
              }}
            >
              <span
                ref={innerWordRef}
                className="pointer-events-none absolute left-0 top-0 origin-top-left whitespace-nowrap font-persian text-6xl font-black leading-none text-[#FE8B03] will-change-transform sm:text-7xl lg:text-[5.5rem]"
              >
                کشف
              </span>
            </div>

            {/* Sleek Angled Magnifying Glass Handle */}
            <span
              className="absolute -bottom-4 -left-3 h-7 w-[3.5px] origin-top rotate-[38deg] rounded-full bg-[#FE8B03]"
              style={{ boxShadow: "0 4px 10px rgba(254, 139, 3, 0.35)" }}
            />
          </div>
        )}
      </div>

      {/* Discovery Hub Concise Intro Directly Below «کشف» */}
      <div className="relative z-10 mt-2">
        <AnimatedContent distance={14} duration={500}>
          <p className="max-w-2xl font-persian text-sm font-bold leading-relaxed text-ink-2 sm:text-base lg:text-lg">
            {subtitle}
          </p>
        </AnimatedContent>
      </div>
    </div>
  );
};
