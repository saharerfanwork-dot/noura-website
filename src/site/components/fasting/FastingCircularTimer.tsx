"use client";

import React from "react";
import { faNum } from "../../../lib/format";
import { formatHmsFa } from "./fastingStore";
import { FastingSessionStatus } from "./fastingTypes";

interface FastingCircularTimerProps {
  elapsedMs: number;
  remainingMs: number;
  plannedDurationMs: number;
  percent: number;
  status: FastingSessionStatus;
  planRatio: string;
  compact?: boolean;
}

/**
 * Live circular fasting progress dial with smooth arc animation,
 * restrained Noura deep-teal and warm-orange accents, and crisp RTL digits.
 */
export const FastingCircularTimer: React.FC<FastingCircularTimerProps> = ({
  elapsedMs,
  remainingMs,
  plannedDurationMs,
  percent,
  status,
  planRatio,
  compact = false,
}) => {
  const r = 104;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, percent));
  const dashOffset = circ * (1 - clamped / 100);

  const elapsedHms = formatHmsFa(elapsedMs);
  const remainingHms = formatHmsFa(remainingMs);
  const totalHours = Math.round((plannedDurationMs / 3600000) * 10) / 10;

  const ringColor =
    status === "completed"
      ? "#0D424D"
      : status === "paused"
      ? "#D97706"
      : status === "fasting"
      ? "#FE8B03"
      : "#0D424D";

  return (
    <div className="relative flex flex-col items-center justify-center">
      <div
        className={`relative flex items-center justify-center ${
          compact
            ? "h-[164px] w-[164px] sm:h-[176px] sm:w-[176px]"
            : "h-[248px] w-[248px] sm:h-[268px] sm:w-[268px]"
        }`}
      >
        <svg viewBox="0 0 240 240" className="h-full w-full -rotate-90">
          {/* Background Track */}
          <circle
            cx="120"
            cy="120"
            r={r}
            fill="none"
            stroke="rgba(13, 66, 77, 0.1)"
            strokeWidth="12"
          />
          {/* Subtle inner milestone ticks */}
          <circle
            cx="120"
            cy="120"
            r={r - 16}
            fill="none"
            stroke="rgba(13, 66, 77, 0.08)"
            strokeWidth="1.5"
            strokeDasharray="2 10"
          />
          {/* Live Progress Arc */}
          <circle
            cx="120"
            cy="120"
            r={r}
            fill="none"
            stroke={ringColor}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset,stroke] duration-500 ease-out"
          />
        </svg>

        {/* Center Live Readout */}
        <div
          className={`absolute flex flex-col items-center justify-center text-center ${
            compact ? "inset-4" : "inset-8"
          }`}
        >
          <span
            className={`rounded-full bg-ink-1/[0.05] px-2 py-0.5 font-extrabold text-teal-brand ${
              compact ? "text-[9.5px]" : "text-[11px] px-2.5"
            }`}
          >
            {planRatio} • {faNum(totalHours)} ساعت
          </span>

          <div
            className={`mt-1.5 font-bold text-ink-3 ${
              compact ? "text-[10px]" : "mt-2 text-[11px]"
            }`}
          >
            {status === "not_started" || status === "ended_early"
              ? "آماده برای شروع"
              : status === "paused"
              ? "متوقف شده"
              : status === "completed"
              ? "تکمیل شد"
              : "سپری‌شده"}
          </div>

          <div
            dir="ltr"
            data-fasting-elapsed-hms
            className={`mt-0.5 font-persian font-black tabular-nums tracking-tight text-ink-1 ${
              compact ? "text-xl sm:text-2xl" : "mt-1 text-3xl sm:text-[2.1rem]"
            }`}
          >
            {elapsedHms.text}
          </div>

          {(status === "fasting" ||
            status === "paused" ||
            status === "completed") && (
            <div
              className={`flex flex-col items-center font-bold text-ink-2 ${
                compact ? "mt-1 text-[9.5px]" : "mt-2 gap-0.5 text-[11px]"
              }`}
            >
              <span data-fasting-remaining-hms dir="ltr" className="tabular-nums">
                مانده: {remainingHms.text}
              </span>
              <span className="font-black text-[#FE8B03]">
                {faNum(clamped)}٪
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
