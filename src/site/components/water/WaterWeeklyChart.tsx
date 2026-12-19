"use client";

import React, { useMemo, useState } from "react";
import { faNum } from "../../../lib/format";
import { JALALI_MONTHS, faPlainDigits, gregorianToJalali } from "../cycle/cycleCalculation";
import { WaterHistoryEntry, WaterUnit, getLocalDayKey } from "./waterState";

interface WaterWeeklyChartProps {
  history: WaterHistoryEntry[];
  goalMl: number;
  unit: WaterUnit;
}

const PERSIAN_SHORT_DAYS = ["ی", "د", "س", "چ", "پ", "ج", "ش"];

/**
 * 7-day SVG water intake trend chart ending today:
 * - Connects strictly to real recorded days in `history` (missing days honestly render as 0 ml)
 * - Displays interactive selection tooltip and a dashed target line
 */
export const WaterWeeklyChart: React.FC<WaterWeeklyChartProps> = ({
  history,
  goalMl,
  unit,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number>(6);

  const days = useMemo(() => {
    const map = new Map<string, number>();
    for (const h of history) {
      map.set(h.dayKey, h.totalMl);
    }

    const base = new Date();
    base.setHours(12, 0, 0, 0);
    const out: {
      dayKey: string;
      shortDay: string;
      jalaliLabel: string;
      totalMl: number;
      pct: number;
    }[] = [];

    for (let delta = -6; delta <= 0; delta++) {
      const d = new Date(base);
      d.setDate(base.getDate() + delta);
      const dayKey = getLocalDayKey(d);
      const totalMl = map.get(dayKey) ?? 0;
      const j = gregorianToJalali(d);
      out.push({
        dayKey,
        shortDay: PERSIAN_SHORT_DAYS[d.getDay()],
        jalaliLabel: `${faPlainDigits(j.day)} ${JALALI_MONTHS[j.month - 1]}`,
        totalMl,
        pct: goalMl > 0 ? Math.min(130, Math.round((totalMl / goalMl) * 100)) : 0,
      });
    }
    return out;
  }, [goalMl, history]);

  const maxScale = Math.max(goalMl, ...days.map((d) => d.totalMl), 1000);
  const selectedDay = days[selectedIdx] ?? days[days.length - 1];

  const chartW = 360;
  const chartH = 128;
  const padTop = 14;
  const padBottom = 26;
  const plotH = chartH - padTop - padBottom;
  const goalY = padTop + plotH * (1 - goalMl / maxScale);

  const recordedDaysCount = days.filter((d) => d.totalMl > 0).length;
  const avgRecorded =
    recordedDaysCount > 0
      ? Math.round(
          days.reduce((sum, d) => sum + d.totalMl, 0) / recordedDaysCount
        )
      : 0;

  return (
    <div
      data-water-weekly-chart="true"
      className="relative z-10 mt-4 rounded-2xl border border-[#1B7FA8]/20 bg-white/80 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-black text-[#0D424D]">
          روند ۷ روز اخیر آب (داده‌های واقعی ثبت‌شده)
        </span>
        <span className="rounded-full bg-[#1B7FA8]/10 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[#0D424D]">
          میانگین روزهای ثبت‌شده:{" "}
          {unit === "glass"
            ? `${faNum(Math.round((avgRecorded / 250) * 10) / 10)} لیوان`
            : `${faNum(avgRecorded)} ml`}
        </span>
      </div>

      <div className="mt-3">
        <svg
          viewBox={`0 0 ${chartW} ${chartH}`}
          className="h-32 w-full overflow-visible"
          role="img"
          aria-label="نمودار روند هفتگی مصرف آب"
        >
          {/* Dashed Target Line */}
          <line
            x1="8"
            x2={chartW - 8}
            y1={goalY}
            y2={goalY}
            stroke="#FE8B03"
            strokeOpacity="0.6"
            strokeWidth="1.3"
            strokeDasharray="4 4"
          />

          {days.map((d, idx) => {
            const slotW = (chartW - 16) / 7;
            const barW = 24;
            const x = 8 + idx * slotW + (slotW - barW) / 2;
            const rawH = (d.totalMl / maxScale) * plotH;
            const barH = d.totalMl > 0 ? Math.max(8, rawH) : 3;
            const y = padTop + plotH - barH;
            const isSelected = idx === selectedIdx;
            const metGoal = d.totalMl >= goalMl;

            return (
              <g
                key={d.dayKey}
                onClick={() => setSelectedIdx(idx)}
                className="cursor-pointer"
              >
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={barH}
                  rx="6"
                  fill={
                    d.totalMl === 0
                      ? "rgba(27, 127, 168, 0.14)"
                      : metGoal
                      ? "#0D424D"
                      : isSelected
                      ? "#FE8B03"
                      : "#1B7FA8"
                  }
                />
                {isSelected && (
                  <circle
                    cx={x + barW / 2}
                    cy={Math.max(5, y - 5)}
                    r="2.8"
                    fill="#FE8B03"
                  />
                )}
                <text
                  x={x + barW / 2}
                  y={chartH - 7}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={isSelected ? "800" : "600"}
                  fill={isSelected ? "#0D424D" : "#5A5550"}
                >
                  {d.shortDay}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Day Tooltip Readout */}
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF4E9]/70 px-3 py-2 text-[11px]">
        <span className="font-black text-[#1D1A18]">
          {selectedDay.jalaliLabel}
        </span>
        <span className="font-bold tabular-nums text-[#0D424D]">
          {selectedDay.totalMl > 0
            ? `${faNum(selectedDay.totalMl)} میلی‌لیتر (${faNum(
                Math.round((selectedDay.totalMl / 250) * 10) / 10
              )} لیوان • ${faNum(selectedDay.pct)}٪ هدف)`
            : "در این روز مصرف آبی ثبت نشده است"}
        </span>
      </div>
    </div>
  );
};
