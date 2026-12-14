"use client";

import React from "react";
import { faNum } from "../../../lib/format";
import {
  CYCLE_PHASE_GUIDES,
  CYCLE_PHASE_ORDER,
  CycleCalculationResult,
  CyclePhaseId,
  formatJalali,
} from "./cycleCalculation";

interface CycleFourPhaseWheelProps {
  calc: CycleCalculationResult;
  selectedPhase: CyclePhaseId;
  onSelectPhase: (phase: CyclePhaseId) => void;
}

const CX = 150;
const CY = 150;
const R = 112;
const CIRCUMFERENCE = 2 * Math.PI * R;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

export const CycleFourPhaseWheel: React.FC<CycleFourPhaseWheelProps> = ({
  calc,
  selectedPhase,
  onSelectPhase,
}) => {
  const totalLen = Math.max(21, calc.cycleLength || 28);
  const pLen = Math.min(totalLen - 8, Math.max(3, calc.periodLength || 5));
  const ovStart = Math.max(pLen + 2, calc.ovulationDay - 2);
  const ovEnd = Math.min(totalLen - 2, calc.ovulationDay + 1);

  const durations: Record<CyclePhaseId, number> = {
    menstrual: pLen,
    follicular: Math.max(2, ovStart - pLen - 1),
    ovulation: Math.max(3, ovEnd - ovStart + 1),
    luteal: Math.max(3, totalLen - ovEnd),
  };

  const sumDur =
    durations.menstrual +
    durations.follicular +
    durations.ovulation +
    durations.luteal;

  // Build 4 segments with a small visual gap between each
  const gapDeg = 4;
  let runningDeg = 0;
  const segments = CYCLE_PHASE_ORDER.map((id) => {
    const sweepDeg = (durations[id] / sumDur) * 360 - gapDeg;
    const startDeg = runningDeg + gapDeg / 2;
    runningDeg += (durations[id] / sumDur) * 360;
    const arcLen = (sweepDeg / 360) * CIRCUMFERENCE;
    const dashOffset = -(startDeg / 360) * CIRCUMFERENCE;
    const midDeg = startDeg + sweepDeg / 2;
    return {
      id,
      guide: CYCLE_PHASE_GUIDES[id],
      arcLen,
      dashOffset,
      midDeg,
      startDeg,
      sweepDeg,
    };
  });

  // Animated orbital marker angle when user has recorded cycle data
  const clampedDay = calc.cycleDay
    ? Math.min(totalLen, Math.max(1, calc.cycleDay))
    : 1;
  const markerDeg = ((clampedDay - 0.5) / totalLen) * 360;
  const markerPos = polarToCartesian(CX, CY, R, markerDeg);

  const activeGuide = CYCLE_PHASE_GUIDES[selectedPhase];

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Large Circular 4-Phase SVG Ring */}
      <div className="relative flex h-[272px] w-[272px] items-center justify-center sm:h-[312px] sm:w-[312px]">
        <svg
          viewBox="0 0 300 300"
          className="h-full w-full overflow-visible"
          role="img"
          aria-label="نمودار دایره‌ای چهار فاز چرخه قاعدگی"
        >
          {/* Subtle inner orbit guide */}
          <circle
            cx={CX}
            cy={CY}
            r={R - 22}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.08"
            strokeWidth="1"
            strokeDasharray="3 5"
          />

          {/* Four Phase Arcs rotated so day 1 starts at top (12 o'clock) */}
          <g transform={`rotate(-90 ${CX} ${CY})`}>
            {segments.map((seg) => {
              const isSelected = selectedPhase === seg.id;
              const isCurrent = calc.hasData && calc.highlightPhase === seg.id;
              return (
                <circle
                  key={seg.id}
                  cx={CX}
                  cy={CY}
                  r={R}
                  fill="none"
                  stroke={seg.guide.color}
                  strokeWidth={isSelected ? 22 : isCurrent ? 18 : 13}
                  strokeOpacity={isSelected ? 1 : isCurrent ? 0.85 : 0.34}
                  strokeDasharray={`${seg.arcLen} ${CIRCUMFERENCE}`}
                  strokeDashoffset={seg.dashOffset}
                  strokeLinecap="round"
                  className="cursor-pointer transition-all duration-300 hover:opacity-95"
                  onClick={() => onSelectPhase(seg.id)}
                />
              );
            })}
          </g>

          {/* Animated Orbital Day Marker (only when user has recorded data) */}
          {calc.hasData && !calc.startInFuture && (
            <g>
              <circle
                cx={markerPos.x}
                cy={markerPos.y}
                r="11"
                fill={
                  calc.highlightPhase
                    ? CYCLE_PHASE_GUIDES[calc.highlightPhase].color
                    : "#B83B68"
                }
                fillOpacity="0.22"
                className="animate-pulse"
              />
              <circle
                cx={markerPos.x}
                cy={markerPos.y}
                r="5.5"
                fill="#FFFFFF"
                stroke={
                  calc.highlightPhase
                    ? CYCLE_PHASE_GUIDES[calc.highlightPhase].color
                    : "#B83B68"
                }
                strokeWidth="3"
              />
            </g>
          )}
        </svg>

        {/* Center Readout */}
        <div className="pointer-events-none absolute inset-10 flex flex-col items-center justify-center rounded-full text-center">
          <span
            className="text-[11px] font-extrabold"
            style={{ color: activeGuide.color }}
          >
            {calc.hasData && calc.highlightPhase === selectedPhase
              ? "فاز فعلی شما"
              : "فاز انتخاب‌شده"}
          </span>
          <span
            className="mt-0.5 font-persian text-2xl font-black sm:text-[1.75rem]"
            style={{ color: activeGuide.color }}
          >
            {activeGuide.label}
          </span>

          {calc.hasData && !calc.startInFuture && calc.cycleDay !== null ? (
            <>
              <span className="mt-1.5 rounded-full bg-ink-1/[0.06] px-3 py-0.5 text-xs font-black text-ink-1">
                روز {faNum(calc.cycleDay)} چرخه
              </span>
              {calc.nextPeriodDate && (
                <span className="mt-1.5 text-[11px] font-bold text-ink-3">
                  پریود بعدی (برآورد): {formatJalali(calc.nextPeriodDate)}
                </span>
              )}
            </>
          ) : (
            <span className="mt-1.5 max-w-[155px] text-[11px] leading-5 text-ink-3">
              برای مشاهده جایگاه فعلی، تاریخ قاعدگی را ثبت کنید
            </span>
          )}
        </div>
      </div>

      {/* Four Interactive Phase Selector Pills */}
      <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
        {CYCLE_PHASE_ORDER.map((id) => {
          const g = CYCLE_PHASE_GUIDES[id];
          const isSelected = selectedPhase === id;
          const isCurrent = calc.hasData && calc.highlightPhase === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectPhase(id)}
              className={`relative flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-extrabold transition ${
                isSelected
                  ? "text-white shadow-sm"
                  : "bg-ink-1/[0.03] text-ink-2 hover:bg-ink-1/[0.07]"
              }`}
              style={{
                backgroundColor: isSelected ? g.color : undefined,
                borderColor: isSelected
                  ? g.color
                  : isCurrent
                  ? g.color
                  : "var(--hairline)",
              }}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{
                  backgroundColor: isSelected ? "#FFFFFF" : g.color,
                }}
              />
              <span>{g.label}</span>
              {isCurrent && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[9px] font-black ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-ink-1/[0.08] text-ink-1"
                  }`}
                >
                  فعلی
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
