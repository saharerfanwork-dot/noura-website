"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  Droplets,
  Info,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { faNum } from "../../../lib/format";
import { formatJalaliFull, formatJalaliShort } from "../wellness/jalaliCalendar";
import {
  CycleDocument,
  FIGO_NORMAL_CYCLE_MAX,
  FIGO_NORMAL_CYCLE_MIN,
  FIGO_NORMAL_PERIOD_MAX,
  JournalForecast,
  JournalPeriod,
  getCompletedCycleIntervals,
  getCycleStatistics,
  getExperienceCounts,
  getJournalPeriods,
  getPersonalCyclePatterns,
} from "./cycleStore";

interface CycleReportsTabProps {
  doc: CycleDocument;
  forecast: JournalForecast | null;
  todayKey: string;
  onAddPeriod: () => void;
  onEditPeriod: (p: JournalPeriod) => void;
  onDeletePeriod: (start: string) => void;
}

/**
 * Complete Menstrual Cycle Reports & Charts Tab (`گزارش`) grounded in
 * `cycle_reference_page.dart` + interactive SVG charts from real user logs:
 * 1. Cycle Length History vs FIGO 24–38d range & estimated next cycle
 * 2. Period Duration History vs FIGO ≤8d range
 * 3. Recorded Symptom / Experience Frequency + Personal Patterns
 * 4. Editable Period History list
 */
export const CycleReportsTab: React.FC<CycleReportsTabProps> = ({
  doc,
  forecast,
  todayKey,
  onAddPeriod,
  onEditPeriod,
  onDeletePeriod,
}) => {
  const stats = useMemo(() => getCycleStatistics(doc, todayKey), [doc, todayKey]);
  const intervals = useMemo(
    () => getCompletedCycleIntervals(doc, todayKey).slice(-6),
    [doc, todayKey]
  );
  const periodsNewestFirst = useMemo(
    () => [...getJournalPeriods(doc)].reverse(),
    [doc]
  );
  const completedPeriodsForChart = useMemo(() => {
    const excluded = new Set(doc.excluded);
    return getJournalPeriods(doc)
      .filter((p) => !excluded.has(p.start) && p.days !== null)
      .slice(-6);
  }, [doc]);
  const experienceCounts = useMemo(() => getExperienceCounts(doc), [doc]);
  const personalPatterns = useMemo(() => getPersonalCyclePatterns(doc), [doc]);
  const excludedSet = useMemo(() => new Set(doc.excluded), [doc.excluded]);

  const [hoveredCycleIdx, setHoveredCycleIdx] = useState<number | null>(null);
  const [hoveredPeriodIdx, setHoveredPeriodIdx] = useState<number | null>(null);

  // Build cycle chart bars: actual completed cycles + optional next predicted bar
  const cycleBars = useMemo(() => {
    const items = intervals.map((it) => ({
      key: it.start,
      label: formatJalaliShort(it.start),
      value: it.length,
      isPredicted: false,
      inFigo: it.length >= FIGO_NORMAL_CYCLE_MIN && it.length <= FIGO_NORMAL_CYCLE_MAX,
    }));
    if (forecast && forecast.until >= 0) {
      items.push({
        key: `pred-${forecast.nextKey}`,
        label: "برآورد بعدی",
        value: forecast.length,
        isPredicted: true,
        inFigo:
          forecast.length >= FIGO_NORMAL_CYCLE_MIN &&
          forecast.length <= FIGO_NORMAL_CYCLE_MAX,
      });
    }
    return items;
  }, [forecast, intervals]);

  const cycleChartMaxY = useMemo(() => {
    const maxVal = cycleBars.reduce((m, b) => Math.max(m, b.value), 42);
    return Math.min(65, Math.max(42, Math.ceil((maxVal + 4) / 5) * 5));
  }, [cycleBars]);

  const activeCycleBar =
    hoveredCycleIdx !== null ? cycleBars[hoveredCycleIdx] ?? null : null;
  const activePeriodBar =
    hoveredPeriodIdx !== null
      ? completedPeriodsForChart[hoveredPeriodIdx] ?? null
      : null;

  const maxExpCount = experienceCounts[0]?.count ?? 1;

  return (
    <div className="space-y-6" data-cycle-tab-view="reports">
      {/* ── Top Summary Metrics Card (6-cycle window matching cycle_reference_page.dart) ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div
          className="rounded-2xl border p-4 sm:p-5"
          style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
        >
          <span className="block font-persian text-xs font-bold text-ink-3">
            طول معمول چرخه (میانگین واقعی)
          </span>
          <div className="mt-1.5 font-persian text-xl font-black text-ink-1">
            {stats.averageCycle !== null
              ? `${faNum(Math.round(stats.averageCycle))} روز`
              : "داده کافی نیست"}
          </div>
          <span className="mt-1 block font-persian text-[11px] font-medium text-ink-3">
            {stats.lengths.length >= 2 && stats.shortest !== null && stats.longest !== null
              ? `کوتاه‌ترین ${faNum(stats.shortest)} / بلندترین ${faNum(stats.longest)} روز (FIGO: ۲۴–۳۸)`
              : "با ثبت حداقل دو شروع قاعدگی محاسبه می‌شود"}
          </span>
        </div>

        <div
          className="rounded-2xl border p-4 sm:p-5"
          style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
        >
          <span className="block font-persian text-xs font-bold text-ink-3">
            طول معمول قاعدگی
          </span>
          <div className="mt-1.5 font-persian text-xl font-black text-ink-1">
            {stats.averagePeriod !== null
              ? `${faNum(Math.round(stats.averagePeriod))} روز`
              : "پایان‌ها ثبت نشده‌اند"}
          </div>
          <span className="mt-1 block font-persian text-[11px] font-medium text-ink-3">
            بازه معمول FIGO تا {faNum(FIGO_NORMAL_PERIOD_MAX)} روز است
          </span>
        </div>

        <div
          className="rounded-2xl border p-4 sm:p-5"
          style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
        >
          <span className="block font-persian text-xs font-bold text-ink-3">
            نظم و اختلاف طول چرخه‌ها
          </span>
          <div className="mt-1.5 font-persian text-xl font-black text-ink-1">
            {stats.variation !== null
              ? `${faNum(stats.variation)} روز اختلاف`
              : "حداقل دو چرخه لازم است"}
          </div>
          <span
            className="mt-1 block font-persian text-[11px] font-bold"
            style={{
              color:
                stats.variation === null
                  ? "var(--ink-3)"
                  : stats.variation > 7
                    ? "#B83B68"
                    : "#0D424D",
            }}
          >
            {stats.variation === null
              ? "نیاز به حداقل سه تاریخ شروع (دو چرخه‌ی کامل)"
              : stats.variation > 7
                ? "نوسان بیش از ۷ روز (نامنظم)"
                : "در محدوده‌ی منظم (تغییر تا ۷ روز)"}
          </span>
        </div>
      </div>

      {/* ── Interactive Charts Grid: Cycle Length & Period Duration ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Chart 1: Cycle Length History */}
        <div
          className="rounded-[1.75rem] border p-5 sm:p-6"
          style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
          data-cycle-chart="lengths"
        >
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="flex items-center gap-2 font-persian text-sm font-black text-ink-1 sm:text-base">
                <BarChart3 className="h-4 w-4 text-[#B83B68]" />
                <span>تاریخچه‌ی طول چرخه‌ها</span>
              </h4>
              <p className="font-persian text-[11px] font-medium text-ink-3">
                مقایسه ۶ چرخه‌ی اخیر با محدوده‌ی معمول ۲۴ تا ۳۸ روز (FIGO)
              </p>
            </div>
            {activeCycleBar && (
              <div
                className="rounded-xl border px-3 py-1.5 font-persian text-[11px] font-extrabold text-ink-1"
                style={{ background: "#FFF8F0", borderColor: "var(--hairline-strong)" }}
              >
                {activeCycleBar.label}: {faNum(activeCycleBar.value)} روز{" "}
                {activeCycleBar.isPredicted ? "(برآورد)" : "(ثبت‌شده)"}
              </div>
            )}
          </div>

          {intervals.length === 0 ? (
            <div
              className="flex h-44 flex-col items-center justify-center rounded-2xl border border-dashed p-5 text-center"
              style={{ borderColor: "var(--hairline-strong)" }}
              data-cycle-empty-chart="lengths"
            >
              <BarChart3 className="mb-2 h-6 w-6 text-ink-4" />
              <p className="font-persian text-xs font-bold text-ink-2">
                هنوز چرخه‌ی کاملی برای رسم نمودار ثبت نشده است
              </p>
              <p className="mt-1 font-persian text-[11px] text-ink-3">
                با ثبت شروع حداقل دو قاعدگی متوالی، طول چرخه‌ی واقعی شما اینجا رسم می‌شود.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative w-full">
                <svg
                  viewBox="0 0 420 190"
                  className="h-48 w-full overflow-visible"
                  role="img"
                  aria-label="نمودار طول چرخه‌های ثبت‌شده"
                >
                  {/* FIGO Normal Band (24 to 38 days) */}
                  {(() => {
                    const topPlot = 16;
                    const botPlot = 152;
                    const plotH = botPlot - topPlot;
                    const yOf = (val: number) =>
                      botPlot - (Math.min(cycleChartMaxY, Math.max(0, val)) / cycleChartMaxY) * plotH;
                    const y38 = yOf(38);
                    const y24 = yOf(24);
                    const avgY =
                      stats.averageCycle !== null ? yOf(stats.averageCycle) : null;
                    const colW = 340 / Math.max(1, cycleBars.length);

                    return (
                      <>
                        {/* Y axis ticks */}
                        {[0, 20, 24, 38, cycleChartMaxY]
                          .filter((v, idx, arr) => arr.indexOf(v) === idx)
                          .map((val) => {
                            const y = yOf(val);
                            return (
                              <g key={val}>
                                <line
                                  x1="46"
                                  y1={y}
                                  x2="404"
                                  y2={y}
                                  stroke="rgba(29,26,24,0.08)"
                                  strokeWidth="1"
                                />
                                <text
                                  x="38"
                                  y={y + 4}
                                  textAnchor="end"
                                  fontSize="10"
                                  fill="rgba(29,26,24,0.55)"
                                >
                                  {faNum(val)}
                                </text>
                              </g>
                            );
                          })}

                        {/* Shaded FIGO 24-38 band */}
                        <rect
                          x="46"
                          y={y38}
                          width="358"
                          height={Math.max(4, y24 - y38)}
                          fill="rgba(13, 66, 77, 0.06)"
                        />

                        {/* Average dashed line */}
                        {avgY !== null && (
                          <line
                            x1="46"
                            y1={avgY}
                            x2="404"
                            y2={avgY}
                            stroke="#0D424D"
                            strokeWidth="1.5"
                            strokeDasharray="4 3"
                          />
                        )}

                        {/* Bars */}
                        {cycleBars.map((bar, i) => {
                          const xCenter = 60 + (i + 0.5) * colW;
                          const bw = Math.min(34, colW * 0.54);
                          const y = yOf(bar.value);
                          const h = Math.max(4, botPlot - y);
                          const active = hoveredCycleIdx === i;

                          return (
                            <g
                              key={bar.key}
                              className="cursor-pointer"
                              onMouseEnter={() => setHoveredCycleIdx(i)}
                              onMouseLeave={() => setHoveredCycleIdx(null)}
                              onClick={() =>
                                setHoveredCycleIdx((prev) => (prev === i ? null : i))
                              }
                            >
                              <rect
                                x={xCenter - bw / 2}
                                y={y}
                                width={bw}
                                height={h}
                                rx="7"
                                fill={
                                  bar.isPredicted
                                    ? "rgba(184, 59, 104, 0.14)"
                                    : bar.inFigo
                                      ? "#B83B68"
                                      : "#FE8B03"
                                }
                                stroke={
                                  bar.isPredicted
                                    ? "#B83B68"
                                    : active
                                      ? "#1D1A18"
                                      : "none"
                                }
                                strokeWidth={bar.isPredicted ? 1.5 : active ? 2 : 0}
                                strokeDasharray={bar.isPredicted ? "4 3" : undefined}
                              />
                              <text
                                x={xCenter}
                                y={y - 6}
                                textAnchor="middle"
                                fontSize="10.5"
                                fontWeight="700"
                                fill="rgba(29,26,24,0.85)"
                              >
                                {faNum(bar.value)}
                              </text>
                              <text
                                x={xCenter}
                                y="172"
                                textAnchor="middle"
                                fontSize="10"
                                fill="rgba(29,26,24,0.65)"
                              >
                                {bar.label}
                              </text>
                            </g>
                          );
                        })}
                      </>
                    );
                  })()}
                </svg>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold text-ink-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#B83B68]" />
                  <span>چرخه ثبت‌شده</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm border border-dashed border-[#B83B68] bg-[#B83B68]/15" />
                  <span>برآورد چرخه‌ی بعدی</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-4 rounded-sm bg-[#0D424D]/15" />
                  <span>بازه معمول FIGO (۲۴–۳۸)</span>
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Chart 2: Period Duration History */}
        <div
          className="rounded-[1.75rem] border p-5 sm:p-6"
          style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
          data-cycle-chart="periods"
        >
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="flex items-center gap-2 font-persian text-sm font-black text-ink-1 sm:text-base">
                <Droplets className="h-4 w-4 text-[#0D424D]" />
                <span>تاریخچه‌ی مدت قاعدگی</span>
              </h4>
              <p className="font-persian text-[11px] font-medium text-ink-3">
                روزهای خونریزی برای دوره‌هایی که پایان آن‌ها ثبت شده است (FIGO ≤ ۸ روز)
              </p>
            </div>
            {activePeriodBar && activePeriodBar.days && (
              <div
                className="rounded-xl border px-3 py-1.5 font-persian text-[11px] font-extrabold text-ink-1"
                style={{ background: "#FFF8F0", borderColor: "var(--hairline-strong)" }}
              >
                {formatJalaliShort(activePeriodBar.start)}: {faNum(activePeriodBar.days)} روز
              </div>
            )}
          </div>

          {completedPeriodsForChart.length === 0 ? (
            <div
              className="flex h-44 flex-col items-center justify-center rounded-2xl border border-dashed p-5 text-center"
              style={{ borderColor: "var(--hairline-strong)" }}
              data-cycle-empty-chart="periods"
            >
              <Droplets className="mb-2 h-6 w-6 text-ink-4" />
              <p className="font-persian text-xs font-bold text-ink-2">
                هنوز قاعدگی با تاریخ پایان ثبت‌شده وجود ندارد
              </p>
              <p className="mt-1 font-persian text-[11px] text-ink-3">
                هنگام ثبت یا ویرایش قاعدگی، تاریخ پایان را وارد کنید تا مدت دقیق آن نمایش داده شود.
              </p>
            </div>
          ) : (
            <div className="relative w-full">
              <svg
                viewBox="0 0 420 190"
                className="h-48 w-full overflow-visible"
                role="img"
                aria-label="نمودار مدت قاعدگی‌های ثبت‌شده"
              >
                {(() => {
                  const maxD = Math.max(
                    10,
                    ...completedPeriodsForChart.map((p) => (p.days ?? 0) + 2)
                  );
                  const topPlot = 16;
                  const botPlot = 152;
                  const plotH = botPlot - topPlot;
                  const yOf = (val: number) =>
                    botPlot - (Math.min(maxD, Math.max(0, val)) / maxD) * plotH;
                  const y8 = yOf(8);
                  const colW = 340 / Math.max(1, completedPeriodsForChart.length);

                  return (
                    <>
                      {[0, 4, 8, maxD]
                        .filter((v, idx, arr) => arr.indexOf(v) === idx)
                        .map((val) => {
                          const y = yOf(val);
                          return (
                            <g key={val}>
                              <line
                                x1="46"
                                y1={y}
                                x2="404"
                                y2={y}
                                stroke="rgba(29,26,24,0.08)"
                                strokeWidth="1"
                              />
                              <text
                                x="38"
                                y={y + 4}
                                textAnchor="end"
                                fontSize="10"
                                fill="rgba(29,26,24,0.55)"
                              >
                                {faNum(val)}
                              </text>
                            </g>
                          );
                        })}

                      <line
                        x1="46"
                        y1={y8}
                        x2="404"
                        y2={y8}
                        stroke="#B83B68"
                        strokeOpacity="0.6"
                        strokeWidth="1.4"
                        strokeDasharray="4 3"
                      />

                      {completedPeriodsForChart.map((p, i) => {
                        const d = p.days ?? 0;
                        const xCenter = 60 + (i + 0.5) * colW;
                        const bw = Math.min(34, colW * 0.52);
                        const y = yOf(d);
                        const h = Math.max(4, botPlot - y);
                        const over = d > FIGO_NORMAL_PERIOD_MAX;
                        const active = hoveredPeriodIdx === i;

                        return (
                          <g
                            key={p.start}
                            className="cursor-pointer"
                            onMouseEnter={() => setHoveredPeriodIdx(i)}
                            onMouseLeave={() => setHoveredPeriodIdx(null)}
                            onClick={() =>
                              setHoveredPeriodIdx((prev) => (prev === i ? null : i))
                            }
                          >
                            <rect
                              x={xCenter - bw / 2}
                              y={y}
                              width={bw}
                              height={h}
                              rx="7"
                              fill={over ? "#FE8B03" : "#0D424D"}
                              stroke={active ? "#1D1A18" : "none"}
                              strokeWidth={active ? 2 : 0}
                            />
                            <text
                              x={xCenter}
                              y={y - 6}
                              textAnchor="middle"
                              fontSize="10.5"
                              fontWeight="700"
                              fill="rgba(29,26,24,0.85)"
                            >
                              {faNum(d)}
                            </text>
                            <text
                              x={xCenter}
                              y="172"
                              textAnchor="middle"
                              fontSize="10"
                              fill="rgba(29,26,24,0.65)"
                            >
                              {formatJalaliShort(p.start)}
                            </text>
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* ── Frequent Recorded Symptoms & Personal Patterns ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div
          className="rounded-[1.75rem] border p-5 sm:p-6 lg:col-span-6"
          style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
          data-cycle-chart="experiences"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h4 className="flex items-center gap-2 font-persian text-sm font-black text-ink-1 sm:text-base">
              <Activity className="h-4 w-4 text-[#B83B68]" />
              <span>تجربه‌های پرتکرار ثبت‌شده</span>
            </h4>
            <span className="font-persian text-[11px] font-bold text-ink-3">
              بر اساس تعداد روزهای ثبت
            </span>
          </div>

          {experienceCounts.length === 0 ? (
            <p className="font-persian text-xs leading-relaxed text-ink-3">
              پس از ثبت تجربه‌ها و علائم روزانه، تعداد روزهای هر مورد به ترتیب فراوانی در این بخش نمایش داده می‌شود.
            </p>
          ) : (
            <div className="space-y-3">
              {experienceCounts.slice(0, 8).map((item) => {
                const pct = Math.max(8, Math.round((item.count / maxExpCount) * 100));
                return (
                  <div key={`${item.categoryId}:${item.optionKey}`} className="space-y-1">
                    <div className="flex items-center justify-between font-persian text-xs font-bold">
                      <span className="text-ink-1">
                        {item.label}{" "}
                        <span className="text-[10.5px] font-medium text-ink-3">
                          ({item.categoryLabel})
                        </span>
                      </span>
                      <span className="tabular-nums text-[#9C3058]">
                        {faNum(item.count)} روز
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-black/[0.06]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, background: "#B83B68" }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {personalPatterns.length > 0 && (
            <div
              className="mt-4 space-y-1.5 rounded-2xl p-3.5"
              style={{ background: "rgba(184, 59, 104, 0.06)" }}
            >
              <span className="block font-persian text-xs font-black text-[#9C3058]">
                الگوهای شمارش‌شده از ثبت‌های شما
              </span>
              {personalPatterns.map((p, i) => (
                <p key={i} className="font-persian text-xs font-semibold text-ink-2">
                  • {p}
                </p>
              ))}
            </div>
          )}

          <p className="mt-4 flex items-center gap-1.5 font-persian text-[11px] font-medium text-ink-3">
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>این اعداد فقط شمارش ثبت‌های خودتان است و تشخیص پزشکی محسوب نمی‌شود.</span>
          </p>
        </div>

        {/* Editable Period History List */}
        <div
          className="rounded-[1.75rem] border p-5 sm:p-6 lg:col-span-6"
          style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
          data-cycle-period-history="true"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h4 className="font-persian text-sm font-black text-ink-1 sm:text-base">
              تاریخچه‌ی چرخه‌ها و قاعدگی‌ها
            </h4>
            <button
              type="button"
              onClick={onAddPeriod}
              data-cycle-add-period-btn="true"
              className="inline-flex items-center gap-1 rounded-full bg-[#B83B68] px-3.5 py-1.5 font-persian text-xs font-black text-white hover:opacity-95"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>افزودن</span>
            </button>
          </div>

          {periodsNewestFirst.length === 0 ? (
            <p className="font-persian text-xs leading-relaxed text-ink-3">
              با ثبت روز شروع و پایان قاعدگی، تاریخچه‌ی چرخه‌های شما در اینجا ساخته و نگهداری می‌شود.
            </p>
          ) : (
            <div className="space-y-2.5">
              {periodsNewestFirst.map((p, idx) => {
                // Compute cycle length to next chronological period if exists
                const olderToNewerIdx = doc.starts.indexOf(p.start);
                const nextStart =
                  olderToNewerIdx >= 0 && olderToNewerIdx + 1 < doc.starts.length
                    ? doc.starts[olderToNewerIdx + 1]
                    : null;
                const cycleLen = intervals.find((x) => x.start === p.start)?.length ?? null;
                const isExcluded = excludedSet.has(p.start);

                return (
                  <div
                    key={p.start}
                    data-cycle-history-item={p.start}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5"
                    style={{
                      background: "var(--surface-card, #FFF8F0)",
                      borderColor: isExcluded ? "rgba(254, 139, 3, 0.35)" : "var(--hairline)",
                    }}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-persian text-xs font-black text-ink-1 sm:text-[13px]">
                          شروع: {formatJalaliFull(p.start)}
                        </span>
                        {idx === 0 && (
                          <span className="rounded-full bg-[#B83B68]/12 px-2 py-0.5 font-persian text-[10px] font-extrabold text-[#B83B68]">
                            جاری
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-persian text-[11px] font-semibold text-ink-3">
                        <span>
                          {p.end && p.days
                            ? `پایان: ${formatJalaliShort(p.end)} (${faNum(p.days)} روز خونریزی)`
                            : "پایان هنوز وارد نشده"}
                        </span>
                        {cycleLen !== null && <span>طول چرخه تا دوره‌ی بعد: {faNum(cycleLen)} روز</span>}
                        {nextStart && cycleLen === null && <span>شروع بعدی ثبت شده</span>}
                      </div>
                      {isExcluded && (
                        <span className="block font-persian text-[10.5px] font-bold text-[#C76A1A]">
                          از محاسبه‌ی میانگین کنار گذاشته شده (ثبت‌ها محفوظ‌اند)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditPeriod(p)}
                        aria-label={`ویرایش ${formatJalaliShort(p.start)}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border text-ink-2 hover:bg-white hover:text-[#B83B68]"
                        style={{ borderColor: "var(--hairline-strong)" }}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePeriod(p.start)}
                        aria-label={`حذف ${formatJalaliShort(p.start)}`}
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
    </div>
  );
};
