"use client";

import React from "react";
import { faNum } from "../../../lib/format";
import { WATER_DAILY_GOAL_ML } from "./waterState";
import { DropletBurst, WaterDropletAnimation } from "./WaterDropletAnimation";
import { WaterWave } from "./WaterWave";

interface DailyWaterReservoirProps {
  totalMl: number;
  bursts: DropletBurst[];
  rippling: boolean;
}

/**
 * Horizontal rectangular daily water reservoir representing the 2,000 ml goal
 * with continuous surface wave motion, falling droplets, and readable Persian metrics.
 */
export const DailyWaterReservoir: React.FC<DailyWaterReservoirProps> = ({
  totalMl,
  bursts,
  rippling,
}) => {
  const remainingMl = Math.max(0, WATER_DAILY_GOAL_ML - totalMl);
  const percent = Math.min(
    100,
    Math.round((totalMl / WATER_DAILY_GOAL_ML) * 100)
  );

  return (
    <div className="space-y-2.5">
      {/* Horizontal Rectangular Water Container */}
      <div
        className="relative h-24 w-full overflow-hidden rounded-2xl border sm:h-28"
        style={{
          background: "rgba(255, 255, 255, 0.76)",
          borderColor:
            percent >= 100 ? "#1B7FA8" : "rgba(27, 127, 168, 0.32)",
          boxShadow: "inset 0 2px 10px rgba(13, 66, 77, 0.08)",
        }}
        role="progressbar"
        aria-label="مخزن پیشرفت آب روزانه"
        aria-valuemin={0}
        aria-valuemax={WATER_DAILY_GOAL_ML}
        aria-valuenow={totalMl}
      >
        {/* Top Glass Reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-1.5 z-10 h-1.5 rounded-full bg-white/45"
        />

        {/* Proportional Rising Liquid Body */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 transition-[height] duration-500 ease-out"
          style={{
            height: `${percent}%`,
            background:
              "linear-gradient(180deg, rgba(45, 168, 212, 0.88) 0%, #1B7FA8 45%, #0D424D 100%)",
          }}
        >
          {percent > 0 && <WaterWave height={10} rippling={rippling} />}
        </div>

        {/* Falling Droplets & Impact Ripples */}
        <WaterDropletAnimation bursts={bursts} waterLevelPct={percent} />

        {/* Readable Persian Progress Overlay */}
        <div className="relative z-30 flex h-full flex-col justify-between px-4 py-3 sm:px-5">
          <div className="flex items-center justify-between gap-2 text-xs font-black">
            <span
              className={`rounded-full px-2.5 py-0.5 backdrop-blur-sm ${
                percent >= 65
                  ? "bg-[#0D424D]/75 text-white"
                  : "bg-white/85 text-ink-1"
              }`}
            >
              مصرف امروز: {faNum(totalMl)} میلی‌لیتر
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 tabular-nums backdrop-blur-sm ${
                percent >= 100
                  ? "bg-[#FE8B03] text-white"
                  : percent >= 65
                  ? "bg-[#0D424D]/75 text-white"
                  : "bg-white/85 text-[#1B7FA8]"
              }`}
            >
              {faNum(percent)}٪ تکمیل
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-extrabold">
            <span
              className={`rounded-full px-2.5 py-0.5 backdrop-blur-sm ${
                percent >= 25
                  ? "bg-[#0D424D]/70 text-sky-100"
                  : "bg-white/85 text-ink-2"
              }`}
            >
              هدف روزانه: {faNum(WATER_DAILY_GOAL_ML)} میلی‌لیتر
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 backdrop-blur-sm ${
                percent >= 25
                  ? "bg-[#0D424D]/70 text-sky-100"
                  : "bg-white/85 text-ink-2"
              }`}
            >
              {remainingMl > 0
                ? `باقیمانده: ${faNum(remainingMl)} میلی‌لیتر`
                : "هدف روزانه تکمیل شد"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
