"use client";

import React, { useMemo, useState } from "react";
import { BarChart3, CalendarRange, History, Sparkles } from "lucide-react";
import { FadeContent } from "../../../components/reactbits/FadeContent";
import { faNum } from "../../../lib/format";
import {
  PERSIAN_WEEKDAYS,
  formatHoursMinutesFa,
} from "./fastingStore";
import { FastingHistoryRecord } from "./fastingTypes";

interface FastingProgressChartProps {
  history: FastingHistoryRecord[];
  selectedPlanHours: number;
  selectedPlanRatio: string;
  onOpenHistory: () => void;
}

type TrendRange = "weekly" | "monthly";

const SHORT_WEEKDAY_LABELS = ["ش", "ی", "د", "س", "چ", "پ", "ج"] as const;

function hoursRounded(ms: number): number {
  return Math.round((Math.max(0, ms) / 3600000) * 10) / 10;
}

/**
 * Compact real-data Fasting Progress & Trend Report («روند فستینگ شما»).
 * Uses actual persisted records from fastingStore without inventing history.
 * Never rewards excessive fasting duration; compares against the chosen plan window.
 */
export const FastingProgressChart: React.FC<FastingProgressChartProps> = ({
  history,
  selectedPlanHours,
  selectedPlanRatio,
  onOpenHistory,
}) => {
  const [range, setRange] = useState<TrendRange>("weekly");
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const summary = useMemo(() => {
    if (history.length === 0) {
      return {
        avgMs: 0,
        completedCount: 0,
        totalCount: 0,
        alignedCount: 0,
      };
    }

    const totalActualMs = history.reduce((sum, r) => sum + r.actualDurationMs, 0);
    const completedCount = history.filter((r) => r.status === "completed").length;
    const alignedCount = history.filter((r) => {
      const ratio = r.actualDurationMs / Math.max(1, r.plannedDurationMs);
      return r.status === "completed" || ratio >= 0.85;
    }).length;

    return {
      avgMs: Math.round(totalActualMs / history.length),
      completedCount,
      totalCount: history.length,
      alignedCount,
    };
  }, [history]);

  // Weekly buckets strictly mapped by weekdayIndex (0 = شنبه .. 6 = جمعه) from real records
  const weeklyBars = useMemo(() => {
    return PERSIAN_WEEKDAYS.map((fullName, idx) => {
      const dayRecords = history.filter((r) => r.weekdayIndex === idx);
      const latest = dayRecords[0] ?? null;
      const avgActualH =
        dayRecords.length > 0
          ? hoursRounded(
              dayRecords.reduce((s, r) => s + r.actualDurationMs, 0) /
                dayRecords.length
            )
          : 0;
      const plannedH =
        latest !== null
          ? hoursRounded(latest.plannedDurationMs)
          : selectedPlanHours;
      return {
        key: `wk-${idx}`,
        shortLabel: SHORT_WEEKDAY_LABELS[idx],
        fullLabel: fullName,
        actualHours: avgActualH,
        plannedHours: plannedH,
        sessions: dayRecords.length,
        status: latest?.status ?? null,
        jalaliDateStr: latest?.jalaliDateStr ?? null,
      };
    });
  }, [history, selectedPlanHours]);

  // Monthly view: chronological recent records grouped up to last 8 recorded entries (never fabricated)
  const monthlyBars = useMemo(() => {
    return [...history]
      .slice(0, 7)
      .reverse()
      .map((rec, i) => ({
        key: `mo-${rec.id}-${i}`,
        shortLabel: rec.jalaliDateStr.split(" ").slice(0, 2).join(" "),
        fullLabel: `${PERSIAN_WEEKDAYS[rec.weekdayIndex] ?? ""} • ${rec.jalaliDateStr}`,
        actualHours: hoursRounded(rec.actualDurationMs),
        plannedHours: hoursRounded(rec.plannedDurationMs),
        sessions: 1,
        status: rec.status,
        jalaliDateStr: rec.jalaliDateStr,
      }));
  }, [history]);

  const activeBars = range === "weekly" ? weeklyBars : monthlyBars;
  const yAxisMax = 24;
  const plannedLinePct = Math.min(
    100,
    Math.round((selectedPlanHours / yAxisMax) * 100)
  );

  const hoveredBar =
    activeBars.find((b) => b.key === hoveredKey) ??
    activeBars.find((b) => b.actualHours > 0) ??
    null;

  return (
    <FadeContent blur={2} duration={420}>
      <div
        data-fasting-progress-section="true"
        className="space-y-3 border-t pt-3.5"
        style={{ borderColor: "var(--hairline)" }}
      >
        {/* Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <BarChart3 className="h-3.5 w-3.5 text-[#0D424D]" />
              <h4 className="font-persian text-xs font-black text-ink-1 sm:text-[13px]">
                روند فستینگ شما
              </h4>
            </div>
            <p className="mt-0.5 text-[10.5px] text-ink-3">
              نگاهی به روند و استمرار برنامه فستینگ شما
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {history.length > 0 && (
              <div
                className="inline-flex rounded-lg border p-0.5 text-[10px]"
                style={{
                  background: "var(--surface-page)",
                  borderColor: "var(--hairline)",
                }}
                role="tablist"
                aria-label="بازه نمایش روند فستینگ"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={range === "weekly"}
                  data-fasting-range-tab="weekly"
                  onClick={() => setRange("weekly")}
                  className={`rounded-md px-2 py-0.5 font-extrabold transition ${
                    range === "weekly"
                      ? "bg-[#0D424D] text-white"
                      : "text-ink-3 hover:text-ink-1"
                  }`}
                >
                  هفتگی
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={range === "monthly"}
                  data-fasting-range-tab="monthly"
                  onClick={() => setRange("monthly")}
                  className={`rounded-md px-2 py-0.5 font-extrabold transition ${
                    range === "monthly"
                      ? "bg-[#0D424D] text-white"
                      : "text-ink-3 hover:text-ink-1"
                  }`}
                >
                  جلسات اخیر
                </button>
              </div>
            )}

            <button
              type="button"
              data-fasting-history-btn
              onClick={onOpenHistory}
              className="inline-flex items-center gap-1 rounded-lg border border-ink-1/12 px-2 py-1 text-[10.5px] font-extrabold text-teal-brand transition hover:border-[#0D424D]/35"
            >
              <History className="h-3 w-3" />
              <span>مشاهده تاریخچه</span>
            </button>
          </div>
        </div>

        {/* Truthful Empty State when no sessions exist */}
        {history.length === 0 ? (
          <div
            data-fasting-chart-empty="true"
            className="flex flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-5 text-center"
            style={{
              background: "var(--surface-page)",
              borderColor: "rgba(13, 66, 77, 0.22)",
            }}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FE8B03]/14 text-[#FE8B03]">
              <Sparkles className="h-4 w-4" />
            </div>
            <p className="mt-2 font-persian text-xs font-black text-ink-1">
              هنوز سابقه‌ای برای نمایش روند ثبت نشده است
            </p>
            <p className="mt-1 max-w-sm text-[11px] leading-5 text-ink-3">
              با شروع و پایان اولین جلسه فستینگ، نمودار مدت واقعی در برابر برنامه{" "}
              {selectedPlanRatio} به‌صورت خودکار اینجا شکل می‌گیرد.
            </p>
          </div>
        ) : (
          <>
            {/* Compact Real-Data Summary Strip (3 truthful metrics) */}
            <div className="grid grid-cols-3 gap-2 text-[10.5px]">
              <div
                className="rounded-xl border px-2.5 py-2"
                style={{
                  background: "var(--surface-page)",
                  borderColor: "var(--hairline)",
                }}
              >
                <div className="text-ink-3">میانگین مدت</div>
                <div className="mt-0.5 font-black text-ink-1">
                  {formatHoursMinutesFa(summary.avgMs)}
                </div>
              </div>

              <div
                className="rounded-xl border px-2.5 py-2"
                style={{
                  background: "var(--surface-page)",
                  borderColor: "var(--hairline)",
                }}
              >
                <div className="text-ink-3">جلسات تکمیل‌شده</div>
                <div className="mt-0.5 font-black tabular-nums text-teal-brand">
                  {faNum(summary.completedCount)} از {faNum(summary.totalCount)}
                </div>
              </div>

              <div
                className="rounded-xl border px-2.5 py-2"
                style={{
                  background: "var(--surface-page)",
                  borderColor: "var(--hairline)",
                }}
              >
                <div className="text-ink-3">هماهنگی با برنامه</div>
                <div className="mt-0.5 font-black tabular-nums text-[#FE8B03]">
                  {faNum(summary.alignedCount)} از {faNum(summary.totalCount)}{" "}
                  مطابق الگو
                </div>
              </div>
            </div>

            {/* Compact Responsive Bar Chart (Horizontal: Days/Sessions, Vertical: Hours) */}
            <div
              data-fasting-chart="true"
              className="rounded-2xl border p-3"
              style={{
                background: "var(--surface-page)",
                borderColor: "var(--hairline)",
              }}
            >
              {/* Legend & Selected Day Readout */}
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                <div className="flex items-center gap-3 font-bold text-ink-2">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-sm bg-[#0D424D]" />
                    تکمیل‌شده طبق برنامه
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-sm bg-[#FE8B03]" />
                    پایان زودتر
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-0.5 w-3 border-t border-dashed border-[#0D424D]/55" />
                    هدف ({faNum(selectedPlanHours)} س)
                  </span>
                </div>

                {hoveredBar && hoveredBar.actualHours > 0 && (
                  <span className="inline-flex items-center gap-1 font-black text-teal-brand">
                    <CalendarRange className="h-3 w-3 text-[#FE8B03]" />
                    {hoveredBar.fullLabel}: {faNum(hoveredBar.actualHours)} از{" "}
                    {faNum(hoveredBar.plannedHours)} ساعت
                  </span>
                )}
              </div>

              <div className="flex items-stretch gap-2">
                {/* Vertical Axis (Hours) */}
                <div className="flex w-7 shrink-0 flex-col justify-between pb-5 text-left text-[9px] font-bold tabular-nums text-ink-3">
                  <span>{faNum(24)}س</span>
                  <span>{faNum(16)}س</span>
                  <span>{faNum(8)}س</span>
                  <span>{faNum(0)}</span>
                </div>

                {/* Plot Area */}
                <div className="relative flex-1">
                  {/* Horizontal Gridlines & Planned Target Line */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 bottom-5">
                    {[0, 33.3, 66.6, 100].map((topPct) => (
                      <div
                        key={topPct}
                        className="absolute inset-x-0 border-t"
                        style={{
                          top: `${topPct}%`,
                          borderColor: "rgba(13, 66, 77, 0.08)",
                        }}
                      />
                    ))}
                    <div
                      className="absolute inset-x-0 border-t border-dashed border-[#0D424D]/45"
                      style={{ bottom: `${plannedLinePct}%` }}
                    />
                  </div>

                  {/* Bars */}
                  <div
                    className="relative grid h-28 items-end gap-1.5"
                    style={{
                      gridTemplateColumns: `repeat(${activeBars.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {activeBars.map((bar) => {
                      const actualPct = Math.min(
                        100,
                        Math.round((bar.actualHours / yAxisMax) * 100)
                      );
                      const plannedPct = Math.min(
                        100,
                        Math.round((bar.plannedHours / yAxisMax) * 100)
                      );
                      const isHovered = hoveredKey === bar.key;
                      const barColor =
                        bar.actualHours === 0
                          ? "bg-ink-1/10"
                          : bar.status === "ended_early"
                          ? "bg-[#FE8B03]"
                          : "bg-[#0D424D]";

                      return (
                        <button
                          key={bar.key}
                          type="button"
                          onMouseEnter={() => setHoveredKey(bar.key)}
                          onFocus={() => setHoveredKey(bar.key)}
                          onClick={() => setHoveredKey(bar.key)}
                          aria-label={`${bar.fullLabel}: ${faNum(
                            bar.actualHours
                          )} ساعت واقعی از ${faNum(bar.plannedHours)} ساعت`}
                          className="group relative flex h-full flex-col items-center justify-end focus:outline-none"
                        >
                          {/* Subtle Planned Duration Ghost Column */}
                          <div className="relative flex h-24 w-full max-w-[26px] items-end justify-center rounded-md bg-white/75">
                            {bar.sessions > 0 && (
                              <div
                                className="pointer-events-none absolute inset-x-0.5 bottom-0 rounded-md border border-dashed border-[#0D424D]/25"
                                style={{ height: `${plannedPct}%` }}
                              />
                            )}
                            {/* Actual Duration Fill */}
                            <div
                              className={`relative z-10 w-full rounded-t-md transition-all duration-300 ${barColor} ${
                                isHovered ? "opacity-95 ring-2 ring-[#FE8B03]/45" : ""
                              }`}
                              style={{
                                height:
                                  bar.actualHours > 0
                                    ? `${Math.max(8, actualPct)}%`
                                    : "3px",
                              }}
                            />
                          </div>

                          <span
                            className={`mt-1 truncate text-[9px] font-extrabold ${
                              isHovered
                                ? "text-[#0D424D]"
                                : bar.actualHours > 0
                                ? "text-ink-2"
                                : "text-ink-4"
                            }`}
                          >
                            {bar.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </FadeContent>
  );
};
