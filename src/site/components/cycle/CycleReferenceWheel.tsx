"use client";

import React from "react";
import { Calendar, CheckCircle2, Info, Sparkles } from "lucide-react";
import { faNum } from "../../../lib/format";
import {
  addDaysToKey,
  diffDaysKeys,
  formatJalaliShort,
} from "../wellness/jalaliCalendar";
import {
  CYCLE_PHASE_GUIDES,
  CYCLE_PHASE_ORDER,
  CyclePhaseId,
} from "./cycleCalculation";
import {
  CycleDocument,
  JournalForecast,
  getObservedBleedingDays,
  isCycleEntryEmpty,
} from "./cycleStore";

interface CycleReferenceWheelProps {
  doc: CycleDocument;
  forecast: JournalForecast | null;
  anchorKey: string;
  selectedKey: string;
  todayKey: string;
  onSelectDate: (dateKey: string) => void;
  selectedPhase: CyclePhaseId;
  onSelectPhase: (phase: CyclePhaseId) => void;
}

const CX = 150;
const CY = 150;
const R = 114;

function polar(cx: number, cy: number, r: number, angleDegFromTop: number) {
  const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const p1 = polar(cx, cy, r, startDeg);
  const p2 = polar(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
}

/**
 * Faithful segmented cycle ring matching Flutter's `CycleReferenceWheel` (`_ClueWheelPainter`),
 * paired with an interactive 4-phase visualization & nutrition guidance strip.
 */
export const CycleReferenceWheel: React.FC<CycleReferenceWheelProps> = ({
  doc,
  forecast,
  anchorKey,
  selectedKey,
  todayKey,
  onSelectDate,
  selectedPhase,
  onSelectPhase,
}) => {
  const observed = getObservedBleedingDays(doc);
  const length = forecast?.length ?? doc.cycleLen;
  const periodLen = forecast?.periodLength ?? doc.periodLen;
  const rawDay = diffDaysKeys(anchorKey, selectedKey) + 1;
  const count = Math.min(90, Math.max(15, length, rawDay));

  const ovIndex = Math.max(periodLen + 1, length - 14); // 0-based index
  const showPredictions =
    !doc.preferences.paused &&
    doc.preferences.predictions &&
    !doc.preferences.hormonal;
  const showFertility = showPredictions && doc.preferences.fertility;

  const sweep = 360 / count;
  const gapDeg = Math.min(4.8, sweep * 0.36);

  const selectedIdx = Math.min(count - 1, Math.max(0, rawDay - 1));
  const markerDeg = (selectedIdx + 0.5) * sweep;
  const markerPos = polar(CX, CY, R, markerDeg);

  const activeGuide = CYCLE_PHASE_GUIDES[selectedPhase];
  const activeRange = forecast?.phaseRanges[selectedPhase];

  const isSelectedObserved = observed.has(selectedKey);
  const isSelectedFuture = selectedKey > todayKey;

  const currentPhaseLabel =
    forecast === null
      ? "دفتر روزانه"
      : forecast.phase === "late"
        ? "تأخیر در ثبت قاعدگی"
        : CYCLE_PHASE_GUIDES[forecast.highlightPhase].label;

  return (
    <div className="space-y-6">
      {/* ── Segmented Cycle Ring (exact Clue/Nora Flutter structure) ── */}
      <div className="flex flex-col items-center">
        <div className="relative flex h-[256px] w-[256px] items-center justify-center sm:h-[288px] sm:w-[288px]">
          <svg
            viewBox="0 0 300 300"
            className="h-full w-full overflow-visible"
            role="img"
            aria-label={`نمای دایره‌ای چرخه، روز ${faNum(Math.max(1, rawDay))}`}
          >
            {/* Subtle inner reference ring */}
            <circle
              cx={CX}
              cy={CY}
              r={R - 18}
              fill="none"
              stroke="rgba(29, 26, 24, 0.08)"
              strokeWidth="1"
              strokeDasharray="3 5"
            />

            {/* Day Segments */}
            {Array.from({ length: count }, (_, i) => {
              const dateKey = addDaysToKey(anchorKey, i);
              const isObserved = observed.has(dateKey);
              const isFertile =
                showFertility && i >= ovIndex - 5 && i <= ovIndex + 1;
              const isPredictedPeriod = showPredictions && i < periodLen;
              const hasLog = !isCycleEntryEmpty(doc.days[dateKey]);
              const isSelected = i === selectedIdx;

              const startDeg = i * sweep + gapDeg / 2;
              const endDeg = (i + 1) * sweep - gapDeg / 2;
              const midDeg = (startDeg + endDeg) / 2;
              const dotPos = polar(CX, CY, R - 18, midDeg);

              let stroke = "rgba(29, 26, 24, 0.12)";
              if (isObserved) {
                stroke = "#B83B68";
              } else if (isFertile) {
                stroke = "rgba(13, 66, 77, 0.55)";
              } else if (isPredictedPeriod) {
                stroke = "rgba(184, 59, 104, 0.28)";
              }

              return (
                <g
                  key={dateKey}
                  className="cursor-pointer"
                  onClick={() => onSelectDate(dateKey)}
                >
                  {/* Invisible wider hit target */}
                  <path
                    d={describeArc(CX, CY, R, startDeg, endDeg)}
                    fill="none"
                    stroke="transparent"
                    strokeWidth="26"
                  />
                  <path
                    d={describeArc(CX, CY, R, startDeg, endDeg)}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={isSelected ? 15 : 11}
                    strokeLinecap="round"
                    className="transition-all duration-200"
                  />
                  {hasLog && (
                    <circle
                      cx={dotPos.x}
                      cy={dotPos.y}
                      r={2.5}
                      fill="#0D424D"
                    />
                  )}
                </g>
              );
            })}

            {/* Active Selected Day Marker */}
            <g className="transition-all duration-300">
              <circle
                cx={markerPos.x}
                cy={markerPos.y}
                r={10.5}
                fill="#B83B68"
                stroke="#FFF4E9"
                strokeWidth={2.5}
              />
              <circle cx={markerPos.x} cy={markerPos.y} r={3.5} fill="#FFFDF9" />
            </g>
          </svg>

          {/* Center Summary Readout */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-10 text-center">
            <span className="font-persian text-xs font-bold text-ink-3">
              روز چرخه
            </span>
            <span className="mt-0.5 font-persian text-4xl font-black tabular-nums text-ink-1 sm:text-5xl">
              {faNum(Math.max(1, rawDay))}
            </span>
            <span className="mt-1 font-persian text-xs font-extrabold text-[#B83B68]">
              {currentPhaseLabel}
            </span>
            <span className="mt-1 rounded-full bg-white/80 px-2.5 py-0.5 font-persian text-[10.5px] font-bold text-ink-3">
              {isSelectedObserved
                ? "خونریزی ثبت‌شده"
                : isSelectedFuture
                  ? "برآورد آینده"
                  : "برآورد تقویمی"}
            </span>
          </div>
        </div>

        {/* Ring Color Legend */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11.5px] font-bold text-ink-2">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B83B68]" />
            <span>قاعدگی ثبت‌شده</span>
          </span>
          {showPredictions && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-[#B83B68] bg-[#B83B68]/20" />
              <span>برآورد قاعدگی</span>
            </span>
          )}
          {showFertility && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-[#0D424D] bg-[#0D424D]/25" />
              <span>برآورد باروری</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#0D424D]" />
            <span>روز دارای ثبت تجربه</span>
          </span>
        </div>
      </div>

      {/* ── Interactive 4-Phase Segmented Breakdown & Date Ranges ── */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-persian text-xs font-black text-ink-2">
            چهار مرحله‌ی چرخه (برای مشاهده جزئیات هر فاز انتخاب کنید)
          </span>
          <span className="font-persian text-[11px] font-semibold text-ink-3">
            بازه تاریخ مراحل بر پایه‌ی برآورد تقویمی است
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {CYCLE_PHASE_ORDER.map((id) => {
            const g = CYCLE_PHASE_GUIDES[id];
            const range = forecast?.phaseRanges[id];
            const isCurrent = forecast?.highlightPhase === id;
            const isSelected = selectedPhase === id;

            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectPhase(id)}
                data-cycle-phase-btn={id}
                className="flex flex-col items-start justify-between rounded-2xl border p-3 text-right transition-all"
                style={{
                  background: isSelected ? `${g.color}14` : "var(--surface-page)",
                  borderColor: isSelected ? g.color : "var(--hairline-strong)",
                }}
              >
                <div className="flex w-full items-center justify-between gap-1.5">
                  <span className="flex items-center gap-1.5 font-persian text-xs font-black text-ink-1">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ background: g.color }}
                    />
                    <span>{g.label}</span>
                  </span>
                  {isCurrent && (
                    <span
                      className="rounded-full px-1.5 py-0.5 font-persian text-[9.5px] font-black text-white"
                      style={{ background: g.color }}
                    >
                      فاز فعلی
                    </span>
                  )}
                </div>

                {range ? (
                  <div className="mt-2 space-y-0.5">
                    <span className="block font-persian text-[11px] font-extrabold text-ink-2">
                      روز {faNum(range.startDay)} تا {faNum(range.endDay)}
                    </span>
                    <span className="block font-persian text-[10.5px] font-medium text-ink-3">
                      {formatJalaliShort(range.startKey)} – {formatJalaliShort(range.endKey)}
                      {range.isEstimated ? " (تخمینی)" : " (ثبت‌شده)"}
                    </span>
                  </div>
                ) : (
                  <span className="mt-2 font-persian text-[10.5px] font-medium text-ink-3">
                    {g.approxPosition}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Phase Scientific Description & Nutrition Panel */}
        <div
          className="rounded-2xl border p-4 sm:p-5"
          style={{
            background: "var(--surface-page)",
            borderColor: `${activeGuide.color}38`,
          }}
          data-cycle-phase-detail={activeGuide.id}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" style={{ color: activeGuide.color }} />
              <h4 className="font-persian text-sm font-black text-ink-1 sm:text-base">
                راهنمای مرحله‌ی {activeGuide.label}
              </h4>
            </div>
            {activeRange && (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.04] px-2.5 py-1 font-persian text-[11px] font-bold text-ink-2">
                <Calendar className="h-3 w-3" />
                <span>
                  {formatJalaliShort(activeRange.startKey)} تا{" "}
                  {formatJalaliShort(activeRange.endKey)}
                </span>
              </span>
            )}
          </div>

          <p className="mt-2 font-persian text-xs font-bold leading-relaxed text-ink-1 sm:text-[13.5px]">
            {activeGuide.summary}
          </p>

          {activeGuide.helpful.length > 0 && (
            <div className="mt-3 space-y-1.5">
              <span className="block font-persian text-[11.5px] font-black text-[#0D424D]">
                مفید است
              </span>
              <ul className="space-y-1">
                {activeGuide.helpful.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 font-persian text-xs font-semibold leading-relaxed text-ink-2"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D424D]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeGuide.moderate.length > 0 && (
            <div className="mt-3 space-y-1.5">
              <span className="block font-persian text-[11.5px] font-black text-[#B83B68]">
                بهتر است متعادل یا محدود شود
              </span>
              <ul className="space-y-1">
                {activeGuide.moderate.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 font-persian text-xs font-semibold leading-relaxed text-ink-2"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B83B68]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div
            className="mt-3.5 flex items-start gap-2 rounded-xl p-3 font-persian text-[11.5px] font-medium leading-relaxed text-ink-3"
            style={{ background: "rgba(29, 26, 24, 0.035)" }}
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink-3" />
            <span>
              <strong>چرا این توصیه؟</strong> {activeGuide.why}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
