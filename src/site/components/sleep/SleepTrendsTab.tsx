"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  ChevronDown,
  Clock,
  Info,
  Moon,
  Pencil,
  Sun,
  Trash2,
} from "lucide-react";
import { faNum } from "../../../lib/format";
import {
  addDaysToKey,
  formatJalaliFull,
  formatJalaliShort,
  parseDateKey,
  toJalali,
} from "../wellness/jalaliCalendar";
import {
  SLEEP_TAGS,
  SleepDocument,
  SleepNightView,
  SleepRecord,
  formatClockFa,
  formatClockOfDate,
  formatSleepDurationFa,
  regularityLabel,
  summariseSleep,
} from "./sleepStore";

interface SleepTrendsTabProps {
  doc: SleepDocument;
  nights: SleepNightView[];
  todayKey: string;
  selectedKey: string;
  onSelectNightOnDayTab: (dateKey: string) => void;
  onEditRecord: (record: SleepRecord) => void;
  onDeleteRecord: (id: string) => void;
}

/**
 * Complete Sleep Trends & History Tab (`روند`) faithfully matching `sleep_reference_page.dart`:
 * - 7-day / 30-day switcher
 * - Interactive SVG Sleep Duration chart vs Sleep Goal (never fills missing nights with 0)
 * - Interactive Bedtime & Wake-up Consistency Timeline vs scheduled target window
 * - Average sleep, bedtime, wake-up, spread/regularity, nights meeting goal, sleep debt, quality
 * - Expandable arithmetic weekly insights
 * - Editable history of nights & naps
 */
export const SleepTrendsTab: React.FC<SleepTrendsTabProps> = ({
  doc,
  nights,
  todayKey,
  selectedKey,
  onSelectNightOnDayTab,
  onEditRecord,
  onDeleteRecord,
}) => {
  const [rangeDays, setRangeDays] = useState<7 | 30>(7);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [insightsOpen, setInsightsOpen] = useState(false);

  const dateKeys = useMemo(() => {
    const startKey = addDaysToKey(todayKey, -(rangeDays - 1));
    return Array.from({ length: rangeDays }, (_, i) => addDaysToKey(startKey, i));
  }, [rangeDays, todayKey]);

  const byDate = useMemo(() => {
    const map = new Map<string, SleepNightView>();
    for (const n of nights) {
      map.set(n.date, n);
    }
    return map;
  }, [nights]);

  const spanNights = useMemo(() => {
    const first = dateKeys[0];
    return nights.filter((n) => n.date >= first && n.date <= todayKey);
  }, [dateKeys, nights, todayKey]);

  const summary = useMemo(
    () => summariseSleep(spanNights, doc.goalMin, doc.annotations),
    [doc.annotations, doc.goalMin, spanNights]
  );

  // Common Sleep Tags counted across span nights
  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const n of spanNights) {
      const annTags = doc.annotations[n.date]?.tags ?? [];
      const combined = Array.from(new Set([...n.tags, ...annTags]));
      for (const t of combined) {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }, [doc.annotations, spanNights]);

  const hoveredKey = hoveredIdx !== null ? dateKeys[hoveredIdx] ?? null : null;
  const hoveredNight = hoveredKey ? byDate.get(hoveredKey) ?? null : null;

  // All chronological manual records (nights + naps) for editable history list
  const recentRecords = useMemo(() => doc.manual.slice(0, 30), [doc.manual]);

  // Consistency plot helper: map time of night around an 18:00 -> next 14:00 (20h) window
  const toEveningOffsetMin = (minutesFromMidnight: number) => {
    // 18:00 (1080) -> 0 .. 14:00 next day (840) -> 1200
    const rel = minutesFromMidnight >= 1080 ? minutesFromMidnight - 1080 : minutesFromMidnight + 360;
    return Math.min(1200, Math.max(0, rel));
  };

  const targetBedOffset = toEveningOffsetMin(doc.bed);
  const targetWakeOffset = Math.max(targetBedOffset + 60, toEveningOffsetMin(doc.wake));

  return (
    <div className="space-y-6" data-sleep-tab-view="trends">
      {/* ── Range Switcher (۷ روز / ۳۰ روز) ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex rounded-full border p-1"
          style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
          role="tablist"
          aria-label="بازه‌ی گزارش خواب"
        >
          {([7, 30] as const).map((r) => {
            const active = rangeDays === r;
            return (
              <button
                key={r}
                type="button"
                role="tab"
                aria-selected={active}
                data-sleep-range={r}
                onClick={() => {
                  setRangeDays(r);
                  setHoveredIdx(null);
                }}
                className="rounded-full px-5 py-1.5 font-persian text-xs font-black transition-colors"
                style={{
                  background: active ? "#0D424D" : "transparent",
                  color: active ? "#FFFFFF" : "var(--ink-2)",
                }}
              >
                {faNum(r)} روز
              </button>
            );
          })}
        </div>

        <span className="font-persian text-xs font-bold text-ink-3">
          {faNum(spanNights.length)} شب از {faNum(rangeDays)} روز دارای داده است
        </span>
      </div>

      {/* ── Chart 1: Interactive Sleep Duration vs Goal ── */}
      <div
        className="rounded-[1.75rem] border p-5 sm:p-6"
        style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
        data-sleep-chart="duration"
      >
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="block font-persian text-xs font-bold text-ink-3">
              میانگین زمان خواب ({faNum(rangeDays)} روز اخیر)
            </span>
            <div
              className="mt-0.5 font-persian text-2xl font-black text-[#0D424D] sm:text-3xl"
              data-sleep-weekly-avg="true"
            >
              {summary ? formatSleepDurationFa(summary.avgAsleep) : "—"}
            </div>
          </div>

          {hoveredKey && (
            <div
              className="rounded-xl border px-3 py-2 font-persian text-xs font-extrabold text-ink-1"
              style={{ background: "#FFF8F0", borderColor: "var(--hairline-strong)" }}
              data-sleep-chart-tooltip="true"
            >
              <div>{formatJalaliShort(hoveredKey)}</div>
              {hoveredNight ? (
                <div className="text-[#0D424D]">
                  {formatSleepDurationFa(hoveredNight.asleepMin)} (
                  {formatClockOfDate(hoveredNight.start)} تا{" "}
                  {formatClockOfDate(hoveredNight.end)})
                </div>
              ) : (
                <div className="text-ink-3">شبی ثبت نشده</div>
              )}
            </div>
          )}
        </div>

        {spanNights.length === 0 ? (
          <div
            className="flex h-44 flex-col items-center justify-center rounded-2xl border border-dashed p-5 text-center"
            style={{ borderColor: "var(--hairline-strong)" }}
            data-sleep-empty-chart="true"
          >
            <BarChart3 className="mb-2 h-6 w-6 text-ink-4" />
            <p className="font-persian text-xs font-bold text-ink-2">
              در این بازه‌ی زمانی خوابی ثبت نشده است
            </p>
            <p className="mt-1 font-persian text-[11px] text-ink-3">
              پس از ثبت اولین شب در تب «روز»، نمودار روند و میانگین خواب اینجا نمایش داده می‌شود.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <svg
              viewBox="0 0 640 210"
              className="h-52 w-full overflow-visible"
              role="img"
              aria-label={`نمودار مدت خواب ${faNum(rangeDays)} روز اخیر`}
            >
              {(() => {
                const maxMin = Math.max(
                  600,
                  doc.goalMin + 60,
                  ...spanNights.map((n) => n.asleepMin + 45)
                );
                const topPlot = 16;
                const botPlot = 170;
                const plotH = botPlot - topPlot;
                const yOf = (mins: number) =>
                  botPlot - (Math.min(maxMin, Math.max(0, mins)) / maxMin) * plotH;
                const goalY = yOf(doc.goalMin);
                const leftPlot = 52;
                const rightPlot = 626;
                const plotW = rightPlot - leftPlot;
                const colW = plotW / dateKeys.length;

                return (
                  <>
                    {/* Hour ticks on Y axis */}
                    {[0, 4, 8, 10]
                      .filter((h) => h * 60 <= maxMin)
                      .map((h) => {
                        const y = yOf(h * 60);
                        return (
                          <g key={h}>
                            <line
                              x1={leftPlot}
                              y1={y}
                              x2={rightPlot}
                              y2={y}
                              stroke="rgba(29,26,24,0.08)"
                              strokeWidth="1"
                            />
                            <text
                              x={leftPlot - 8}
                              y={y + 4}
                              textAnchor="end"
                              fontSize="11"
                              fill="rgba(29,26,24,0.55)"
                            >
                              {faNum(h)} س
                            </text>
                          </g>
                        );
                      })}

                    {/* Goal Dashed Line */}
                    <line
                      x1={leftPlot}
                      y1={goalY}
                      x2={rightPlot}
                      y2={goalY}
                      stroke="#FE8B03"
                      strokeWidth="1.8"
                      strokeDasharray="5 4"
                    />

                    {/* Daily Bars */}
                    {dateKeys.map((k, idx) => {
                      const n = byDate.get(k);
                      const cx = leftPlot + (idx + 0.5) * colW;
                      const bw = rangeDays === 7 ? Math.min(34, colW * 0.48) : Math.max(6, colW * 0.55);
                      const dt = parseDateKey(k);
                      const jDay = dt ? toJalali(dt).day : 0;
                      const showLabel =
                        rangeDays === 7 || idx === 0 || idx === dateKeys.length - 1 || idx % 5 === 0;
                      const active = hoveredIdx === idx || k === selectedKey;

                      if (!n) {
                        return (
                          <g
                            key={k}
                            className="cursor-pointer"
                            onMouseEnter={() => setHoveredIdx(idx)}
                            onMouseLeave={() => setHoveredIdx(null)}
                          >
                            <rect
                              x={cx - bw / 2}
                              y={botPlot - 4}
                              width={bw}
                              height={4}
                              rx="2"
                              fill="rgba(29,26,24,0.12)"
                            />
                            {showLabel && (
                              <text
                                x={cx}
                                y="190"
                                textAnchor="middle"
                                fontSize="10.5"
                                fill="rgba(29,26,24,0.55)"
                              >
                                {k === todayKey ? "امروز" : faNum(jDay)}
                              </text>
                            )}
                          </g>
                        );
                      }

                      const y = yOf(n.asleepMin);
                      const h = Math.max(6, botPlot - y);
                      const metGoal = n.asleepMin >= doc.goalMin;

                      return (
                        <g
                          key={k}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onMouseLeave={() => setHoveredIdx(null)}
                          onClick={() => onSelectNightOnDayTab(k)}
                        >
                          <rect
                            x={cx - bw / 2}
                            y={y}
                            width={bw}
                            height={h}
                            rx={rangeDays === 7 ? 7 : 3}
                            fill={metGoal ? "rgba(13, 66, 77, 0.2)" : "rgba(254, 139, 3, 0.16)"}
                            stroke={metGoal ? "#0D424D" : "#FE8B03"}
                            strokeWidth={active ? 2.5 : 1.75}
                          />
                          {showLabel && (
                            <text
                              x={cx}
                              y="190"
                              textAnchor="middle"
                              fontSize="10.5"
                              fontWeight={k === selectedKey ? "800" : "600"}
                              fill={k === selectedKey ? "#0D424D" : "rgba(29,26,24,0.65)"}
                            >
                              {k === todayKey ? "امروز" : faNum(jDay)}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </>
                );
              })()}
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-ink-3">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm border-2 border-[#0D424D] bg-[#0D424D]/15" />
                  <span>ثبت دستی (رسیده به هدف)</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm border-2 border-[#FE8B03] bg-[#FE8B03]/15" />
                  <span>کمتر از هدف</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#C76A1A]">
                  <span className="inline-block w-4 border-t-2 border-dashed border-[#FE8B03]" />
                  <span>هدف ({formatSleepDurationFa(doc.goalMin)})</span>
                </span>
              </div>
              <span>روزهای بدون داده به‌صورت صفر خواب در میانگین حساب نمی‌شوند.</span>
            </div>
          </div>
        )}
      </div>

      {/* ── Chart 2: Sleep Schedule & Bedtime/Wake Consistency ── */}
      <div
        className="rounded-[1.75rem] border p-5 sm:p-6"
        style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
        data-sleep-chart="consistency"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-persian text-sm font-black text-ink-1 sm:text-base">
              ثبات ساعت خواب و بیداری در مقایسه با برنامه
            </h4>
            <p className="font-persian text-[11px] font-medium text-ink-3">
              بازه هدف شما: {formatClockFa(doc.bed)} تا {formatClockFa(doc.wake)}
            </p>
          </div>
          {summary && (
            <span className="rounded-full bg-[#0D424D]/10 px-3 py-1 font-persian text-xs font-black text-[#0D424D]">
              نظم: {regularityLabel(summary.spread)} (±{faNum(Math.round(summary.spread))} دقیقه)
            </span>
          )}
        </div>

        {spanNights.length === 0 ? (
          <p className="font-persian text-xs text-ink-3">
            با ثبت حداقل یک شب خواب، بازه‌ی خواب واقعی شما در مقایسه با برنامه‌ی هدف رسم می‌شود.
          </p>
        ) : (
          <div className="space-y-2.5">
            {spanNights.slice(0, 7).map((n) => {
              const bedMin = n.start.getHours() * 60 + n.start.getMinutes();
              const wakeMin = n.end.getHours() * 60 + n.end.getMinutes();
              const leftPct = (toEveningOffsetMin(bedMin) / 1200) * 100;
              const rightEnd = Math.max(
                toEveningOffsetMin(bedMin) + 30,
                toEveningOffsetMin(wakeMin)
              );
              const widthPct = Math.min(100 - leftPct, ((rightEnd - toEveningOffsetMin(bedMin)) / 1200) * 100);
              const targetLeft = (targetBedOffset / 1200) * 100;
              const targetWidth = Math.min(
                100 - targetLeft,
                ((targetWakeOffset - targetBedOffset) / 1200) * 100
              );

              return (
                <div key={n.id} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <span className="col-span-3 truncate font-persian font-bold text-ink-2 sm:col-span-2">
                    {formatJalaliShort(n.date)}
                  </span>
                  <div className="relative col-span-6 h-5 overflow-hidden rounded-full bg-black/[0.05] sm:col-span-8">
                    {/* Scheduled Target Window Shading */}
                    <div
                      className="absolute top-0 bottom-0 border-x border-dashed border-[#FE8B03]/60 bg-[#FE8B03]/12"
                      style={{ left: `${targetLeft}%`, width: `${targetWidth}%` }}
                    />
                    {/* Actual Sleep Span */}
                    <div
                      className="absolute top-1 bottom-1 rounded-full bg-[#0D424D]"
                      style={{ left: `${leftPct}%`, width: `${Math.max(4, widthPct)}%` }}
                    />
                  </div>
                  <span className="col-span-3 text-left font-mono text-[11px] font-bold text-ink-2 sm:col-span-2">
                    {formatClockOfDate(n.start)}–{formatClockOfDate(n.end)}
                  </span>
                </div>
              );
            })}
            <div className="flex justify-between pt-1 font-mono text-[10px] text-ink-4" dir="ltr">
              <span>18:00</span>
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
            </div>
          </div>
        )}
      </div>

      {/* ── Summary Metrics Grid (`sleep_reference_page.dart`) ── */}
      {summary && (
        <div
          className="grid grid-cols-2 gap-3 sm:grid-cols-5"
          data-sleep-summary-metrics="true"
        >
          <div className="rounded-2xl border p-4" style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}>
            <span className="block font-persian text-[11px] font-bold text-ink-3">میانگین رفتن به بستر</span>
            <span className="mt-1 block font-persian text-lg font-black tabular-nums text-ink-1">
              {formatClockFa(summary.avgBed)}
            </span>
          </div>
          <div className="rounded-2xl border p-4" style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}>
            <span className="block font-persian text-[11px] font-bold text-ink-3">میانگین بیداری</span>
            <span className="mt-1 block font-persian text-lg font-black tabular-nums text-ink-1">
              {formatClockFa(summary.avgWake)}
            </span>
          </div>
          <div className="rounded-2xl border p-4" style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}>
            <span className="block font-persian text-[11px] font-bold text-ink-3">پراکندگی ساعت خواب</span>
            <span className="mt-1 block font-persian text-lg font-black text-ink-1">
              {faNum(Math.round(summary.spread))} دقیقه
            </span>
          </div>
          <div className="rounded-2xl border p-4" style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}>
            <span className="block font-persian text-[11px] font-bold text-ink-3">شب‌های رسیده به هدف</span>
            <span className="mt-1 block font-persian text-lg font-black text-[#0D424D]">
              {faNum(summary.metGoal)} از {faNum(summary.nights)}
            </span>
          </div>
          <div className="col-span-2 rounded-2xl border p-4 sm:col-span-1" style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}>
            <span className="block font-persian text-[11px] font-bold text-ink-3">کمبود نسبت به هدف</span>
            <span className="mt-1 block font-persian text-base font-black text-[#FE8B03]">
              {summary.debtMin === 0 ? "ندارید" : formatSleepDurationFa(summary.debtMin)}
            </span>
          </div>
        </div>
      )}

      {/* ── Expandable Weekly Sleep Insights ── */}
      <div
        className="rounded-2xl border p-4 sm:px-6"
        style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
      >
        <button
          type="button"
          onClick={() => setInsightsOpen((v) => !v)}
          className="flex w-full items-center justify-between font-persian text-xs font-black text-ink-1 sm:text-sm"
        >
          <span className="inline-flex items-center gap-2">
            <Info className="h-4 w-4 text-[#0D424D]" />
            <span>تحلیل و مشاهده‌ی خواب هفته‌ی اخیر</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${insightsOpen ? "rotate-180" : ""}`}
          />
        </button>

        {insightsOpen && (
          <div className="mt-3 space-y-2 border-t pt-3 font-persian text-xs leading-relaxed text-ink-2" style={{ borderColor: "var(--hairline)" }}>
            {!summary ? (
              <p>با ثبت حداقل یک شب خواب، خلاصه‌ی عددی خواب شما در این بخش محاسبه می‌شود.</p>
            ) : (
              <>
                <p>
                  • میانگین خواب شما در این بازه{" "}
                  <strong>{formatSleepDurationFa(summary.avgAsleep)}</strong> بوده است که{" "}
                  {summary.avgAsleep >= doc.goalMin
                    ? "با هدف انتخابی‌تان هماهنگ است."
                    : `${formatSleepDurationFa(doc.goalMin - summary.avgAsleep)} کمتر از هدف روزانه‌ی شماست.`}
                </p>
                {summary.nights >= 3 ? (
                  <p>
                    • پراکندگی ساعت خواب و بیداری شما حدود{" "}
                    <strong>{faNum(Math.round(summary.spread))} دقیقه</strong> ({regularityLabel(summary.spread)}) است.
                  </p>
                ) : (
                  <p>• برای سنجش ثبات ساعت خواب، دست‌کم ۳ شب در این بازه نیاز است.</p>
                )}
                {topTags.length > 0 && (
                  <p>
                    • پرتکرارترین عوامل همراه ثبت‌شده:{" "}
                    {topTags
                      .map(([tag, c]) => `${SLEEP_TAGS[tag as keyof typeof SLEEP_TAGS]} (${faNum(c)} بار)`)
                      .join("، ")}.
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* ── Sleep History List (`تاریخچه‌ی خواب`) ── */}
      <div
        className="rounded-[1.75rem] border p-5 sm:p-6"
        style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
        data-sleep-history-list="true"
      >
        <div className="mb-4 flex items-center justify-between">
          <h4 className="font-persian text-sm font-black text-ink-1 sm:text-base">
            تاریخچه‌ی خواب و چرت‌ها
          </h4>
          <span className="font-persian text-xs font-bold text-ink-3">
            {faNum(recentRecords.length)} مورد ثبت‌شده
          </span>
        </div>

        {recentRecords.length === 0 ? (
          <p className="font-persian text-xs text-ink-3">
            هنوز خواب یا چرتی ثبت نشده است.
          </p>
        ) : (
          <div className="space-y-2.5">
            {recentRecords.map((rec) => {
              const s = new Date(rec.startIso);
              const e = new Date(rec.endIso);
              const mins = Math.round((e.getTime() - s.getTime()) / 60000);
              const dateKey =
                `${String(e.getFullYear()).padStart(4, "0")}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;

              return (
                <div
                  key={rec.id}
                  data-sleep-history-item={rec.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5"
                  style={{ background: "var(--surface-card, #FFF8F0)", borderColor: "var(--hairline)" }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectNightOnDayTab(dateKey)}
                    className="flex flex-1 items-start gap-3 text-right"
                  >
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0D424D]/10 text-[#0D424D]">
                      {rec.kind === "nap" ? (
                        <Sun className="h-4 w-4 text-[#FE8B03]" />
                      ) : (
                        <Moon className="h-4 w-4 text-[#0D424D]" />
                      )}
                    </span>
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-persian text-xs font-black text-ink-1 sm:text-[13px]">
                          {formatJalaliFull(dateKey)}
                        </span>
                        <span className="rounded-full bg-black/[0.05] px-2 py-0.5 font-persian text-[10px] font-bold text-ink-3">
                          {rec.kind === "nap" ? "چرت روزانه" : "ثبت دستی"}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 font-persian text-[11px] font-semibold text-ink-3">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>
                            {formatClockOfDate(s)} تا {formatClockOfDate(e)}
                          </span>
                        </span>
                        <span>•</span>
                        <span className="font-black text-[#0D424D]">
                          {formatSleepDurationFa(mins)}
                        </span>
                      </div>
                      {rec.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {rec.tags.map((t) => (
                            <span
                              key={t}
                              className="rounded-md bg-[#FE8B03]/10 px-2 py-0.5 font-persian text-[10px] font-bold text-[#9A4E0B]"
                            >
                              {SLEEP_TAGS[t]}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditRecord(rec)}
                      data-sleep-edit-item={rec.id}
                      aria-label="ویرایش ثبت خواب"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border text-ink-2 hover:bg-white hover:text-[#0D424D]"
                      style={{ borderColor: "var(--hairline-strong)" }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(rec.id)}
                      data-sleep-delete-item={rec.id}
                      aria-label="حذف ثبت خواب"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border text-ink-3 hover:bg-white hover:text-[#B9382C]"
                      style={{ borderColor: "var(--hairline-strong)" }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
