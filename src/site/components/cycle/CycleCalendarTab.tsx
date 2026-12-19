"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  Eraser,
  Filter,
  Pencil,
  RotateCcw,
} from "lucide-react";
import { faNum } from "../../../lib/format";
import {
  JALALI_WEEKDAYS_SHORT,
  buildJalaliMonthGrid,
  formatJalaliFull,
  formatJalaliMonthYear,
  shiftJalaliMonth,
  toJalali,
  parseDateKey,
} from "../wellness/jalaliCalendar";
import {
  CYCLE_CATEGORY_MAP,
  CycleCategoryId,
  CycleDocument,
  EMPTY_ENTRY,
  FLOW_NAMES,
  FLOW_ORDER,
  FlowLevel,
  getExperienceCounts,
  getObservedBleedingDays,
  getPredictedCycleMark,
  isCycleEntryEmpty,
} from "./cycleStore";

interface CycleCalendarTabProps {
  doc: CycleDocument;
  selectedKey: string;
  todayKey: string;
  onSelectDate: (dateKey: string) => void;
  onOpenDayEditor: (dateKey: string) => void;
  onSaveFlowBatch: (changes: Record<string, FlowLevel | null>) => string | null;
}

/**
 * Complete Menstrual Cycle Calendar Tab ported from `cycle_reference_page.dart`:
 * - Monthly Jalali calendar grid with month navigation
 * - Experience filters (up to 3 recorded tags)
 * - Visually distinct recorded bleeding vs predicted period vs predicted ovulation/fertile days
 * - Interactive multi-day batch bleeding painter ("ویرایش چند روز قاعدگی")
 * - Selected day recorded journal summary & quick edit trigger
 */
export const CycleCalendarTab: React.FC<CycleCalendarTabProps> = ({
  doc,
  selectedKey,
  todayKey,
  onSelectDate,
  onOpenDayEditor,
  onSaveFlowBatch,
}) => {
  const initialJalali = useMemo(() => {
    const dt = parseDateKey(selectedKey) ?? parseDateKey(todayKey) ?? new Date();
    return toJalali(dt);
  }, [selectedKey, todayKey]);

  const [viewYear, setViewYear] = useState(initialJalali.year);
  const [viewMonth, setViewMonth] = useState(initialJalali.month);
  const [filters, setFilters] = useState<string[]>([]);
  const [filterOpen, setFilterOpen] = useState(false);

  // Batch multi-day flow painting mode matching Flutter `CycleFlowEditor`
  const [paintMode, setPaintMode] = useState(false);
  const [brush, setBrush] = useState<FlowLevel | null>("medium");
  const [draftChanges, setDraftChanges] = useState<Record<string, FlowLevel | null>>({});
  const [batchError, setBatchError] = useState<string | null>(null);

  const observed = useMemo(() => getObservedBleedingDays(doc), [doc]);
  const cells = useMemo(() => buildJalaliMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const experienceOptions = useMemo(() => getExperienceCounts(doc), [doc]);

  const selectedEntry = doc.days[selectedKey] ?? EMPTY_ENTRY;
  const isSelectedObserved = observed.has(selectedKey);
  const selectedPrediction = getPredictedCycleMark(doc, selectedKey, todayKey);
  const isSelectedFuture = selectedKey > todayKey;

  const shiftMonth = (delta: number) => {
    const next = shiftJalaliMonth(viewYear, viewMonth, delta);
    setViewYear(next.year);
    setViewMonth(next.month);
  };

  const jumpToday = () => {
    const dt = parseDateKey(todayKey) ?? new Date();
    const j = toJalali(dt);
    setViewYear(j.year);
    setViewMonth(j.month);
    onSelectDate(todayKey);
  };

  const toggleFilter = (key: string) => {
    setFilters((prev) => {
      if (prev.includes(key)) return prev.filter((x) => x !== key);
      if (prev.length >= 3) return prev;
      return [...prev, key];
    });
  };

  const handleCellClick = (dateKey: string) => {
    onSelectDate(dateKey);
    if (!paintMode) return;
    if (dateKey > todayKey) {
      setBatchError("روزهای آینده را نمی‌توان به‌عنوان قاعدگی ثبت‌شده علامت زد.");
      return;
    }
    setBatchError(null);
    setDraftChanges((prev) => {
      const next = { ...prev };
      if (dateKey in next && next[dateKey] === brush) {
        delete next[dateKey];
      } else {
        next[dateKey] = brush;
      }
      return next;
    });
  };

  const handleSaveBatch = () => {
    const err = onSaveFlowBatch(draftChanges);
    if (err) {
      setBatchError(err);
      return;
    }
    setDraftChanges({});
    setBatchError(null);
    setPaintMode(false);
  };

  const draftCount = Object.keys(draftChanges).length;

  return (
    <div className="space-y-5" data-cycle-tab-view="calendar">
      {/* ── Top Action Bar: Filter + Multi-Day Flow Mode ── */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 font-persian text-xs font-extrabold transition-colors"
            style={{
              background: filters.length > 0 ? "rgba(184, 59, 104, 0.1)" : "var(--surface-page)",
              borderColor: filters.length > 0 ? "#B83B68" : "var(--hairline-strong)",
              color: filters.length > 0 ? "#B83B68" : "var(--ink-1)",
            }}
          >
            <Filter className="h-3.5 w-3.5" />
            <span>
              {filters.length > 0 ? `${faNum(filters.length)} فیلتر فعال` : "فیلتر تجربه‌ها"}
            </span>
          </button>

          {filters.length > 0 && (
            <button
              type="button"
              onClick={() => setFilters([])}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 font-persian text-xs font-bold text-ink-3 hover:text-ink-1"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>پاک کردن</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setPaintMode((v) => !v);
            setDraftChanges({});
            setBatchError(null);
          }}
          data-cycle-batch-flow-toggle="true"
          className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-persian text-xs font-extrabold transition-colors"
          style={{
            background: paintMode ? "#B83B68" : "rgba(184, 59, 104, 0.08)",
            borderColor: paintMode ? "#B83B68" : "rgba(184, 59, 104, 0.25)",
            color: paintMode ? "#FFFFFF" : "#B83B68",
          }}
        >
          <Droplets className="h-3.5 w-3.5" />
          <span>{paintMode ? "بستن ویرایش سریع روزها" : "ویرایش چند روز قاعدگی"}</span>
        </button>
      </div>

      {/* Experience Filter Drawer */}
      {filterOpen && (
        <div
          className="rounded-2xl border p-4"
          style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
        >
          <p className="mb-2.5 font-persian text-xs font-bold text-ink-2">
            حداکثر ۳ تجربه را انتخاب کنید تا روزهای دارای آن علامت روی تقویم مشخص شوند:
          </p>
          {experienceOptions.length === 0 ? (
            <p className="font-persian text-xs text-ink-3">
              ابتدا علائم یا حال‌وهوای روزانه ثبت کنید تا اینجا برای فیلتر نمایش داده شوند.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {experienceOptions.map((item) => {
                const k = `${item.categoryId}:${item.optionKey}`;
                const active = filters.includes(k);
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => toggleFilter(k)}
                    className="rounded-full border px-3 py-1 font-persian text-xs font-bold transition-colors"
                    style={{
                      background: active ? "#0D424D" : "var(--surface-card, #FFF8F0)",
                      borderColor: active ? "#0D424D" : "var(--hairline-strong)",
                      color: active ? "#FFFFFF" : "var(--ink-2)",
                    }}
                  >
                    {item.label} ({faNum(item.count)})
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Batch Multi-Day Bleeding Brush Palette */}
      {paintMode && (
        <div
          className="space-y-3 rounded-2xl border p-4"
          style={{
            background: "rgba(184, 59, 104, 0.05)",
            borderColor: "rgba(184, 59, 104, 0.25)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-persian text-xs font-black text-[#9C3058]">
              شدت خونریزی را انتخاب و روی روزهای گذشته یا امروز کلیک کنید
            </span>
            <span className="font-persian text-[11px] font-bold text-ink-3">
              لکه‌بینی به‌تنهایی شروع یک چرخه‌ی تازه محسوب نمی‌شود
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {FLOW_ORDER.map((fl) => (
              <button
                key={fl}
                type="button"
                onClick={() => setBrush(fl)}
                className="rounded-full border px-3.5 py-1.5 font-persian text-xs font-extrabold transition-colors"
                style={{
                  background: brush === fl ? "#B83B68" : "var(--surface-page)",
                  borderColor: brush === fl ? "#B83B68" : "var(--hairline-strong)",
                  color: brush === fl ? "#FFFFFF" : "var(--ink-1)",
                }}
              >
                {FLOW_NAMES[fl]}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setBrush(null)}
              className="inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 font-persian text-xs font-extrabold transition-colors"
              style={{
                background: brush === null ? "#1D1A18" : "var(--surface-page)",
                borderColor: brush === null ? "#1D1A18" : "var(--hairline-strong)",
                color: brush === null ? "#FFFFFF" : "var(--ink-2)",
              }}
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>پاک‌کن</span>
            </button>
          </div>
          {batchError && (
            <p className="font-persian text-xs font-bold text-[#B83B68]">{batchError}</p>
          )}
          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setPaintMode(false);
                setDraftChanges({});
              }}
              className="rounded-full px-4 py-1.5 font-persian text-xs font-bold text-ink-3 hover:text-ink-1"
            >
              انصراف
            </button>
            <button
              type="button"
              disabled={draftCount === 0}
              onClick={handleSaveBatch}
              data-cycle-batch-save="true"
              className="rounded-full px-5 py-2 font-persian text-xs font-black text-white disabled:opacity-45"
              style={{ background: "#B83B68" }}
            >
              ذخیره‌ی تغییرات ({faNum(draftCount)})
            </button>
          </div>
        </div>
      )}

      {/* ── Main Layout: Monthly Grid + Selected Day Details ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Monthly Jalali Calendar Grid */}
        <div
          className="rounded-[1.75rem] border p-4 sm:p-6 lg:col-span-7"
          style={{
            background: "var(--surface-page)",
            borderColor: "var(--hairline-strong)",
          }}
        >
          {/* Month Header Controls */}
          <div className="mb-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="ماه قبل"
              data-cycle-cal-prev="true"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border text-ink-1 hover:bg-black/[0.04]"
              style={{ borderColor: "var(--hairline-strong)" }}
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <h4
                className="font-persian text-base font-black text-ink-1 sm:text-lg"
                data-cycle-cal-month-label="true"
              >
                {formatJalaliMonthYear(viewYear, viewMonth)}
              </h4>
              <button
                type="button"
                onClick={jumpToday}
                className="rounded-full bg-[#B83B68]/10 px-2.5 py-1 font-persian text-[11px] font-extrabold text-[#B83B68]"
              >
                امروز
              </button>
            </div>

            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="ماه بعد"
              data-cycle-cal-next="true"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border text-ink-1 hover:bg-black/[0.04]"
              style={{ borderColor: "var(--hairline-strong)" }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>

          {/* Weekday Row */}
          <div className="mb-2 grid grid-cols-7 gap-1 text-center">
            {JALALI_WEEKDAYS_SHORT.map((wd) => (
              <span
                key={wd}
                className="py-1 font-persian text-xs font-extrabold text-ink-3"
              >
                {wd}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {cells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} className="h-10 sm:h-11" />;
              const { key, day } = cell;
              const entry = doc.days[key];
              const drafted = key in draftChanges ? draftChanges[key] : undefined;
              const isObserved =
                drafted !== undefined
                  ? drafted !== null && drafted !== "spotting"
                  : observed.has(key);
              const isSpotting = drafted === "spotting" || (!isObserved && entry?.flow === "spotting");
              const pred = isObserved ? null : getPredictedCycleMark(doc, key, todayKey);
              const isToday = key === todayKey;
              const isSelected = key === selectedKey;

              const matchesFilter =
                filters.length === 0
                  ? !isCycleEntryEmpty(entry) && Object.values(entry?.categories ?? {}).some((v) => v && v.length > 0)
                  : filters.some((f) => {
                      const [catId, opt] = f.split(":") as [CycleCategoryId, string];
                      return entry?.categories?.[catId]?.includes(opt) ?? false;
                    });

              let bg = "transparent";
              let color = "var(--ink-1)";
              let border = "1px solid transparent";

              if (isObserved) {
                bg = "#B83B68";
                color = "#FFFFFF";
              } else if (isSpotting) {
                bg = "rgba(184, 59, 104, 0.14)";
                color = "#9C3058";
                border = "1px solid rgba(184, 59, 104, 0.45)";
              } else if (pred === "period") {
                bg = "rgba(184, 59, 104, 0.10)";
                color = "#9C3058";
                border = "1.5px dashed rgba(184, 59, 104, 0.72)";
              } else if (pred === "ovulation") {
                bg = "rgba(13, 66, 77, 0.14)";
                color = "#0D424D";
                border = "1.5px dashed #0D424D";
              } else if (pred === "fertile") {
                bg = "rgba(13, 66, 77, 0.08)";
                color = "#0D424D";
              }

              if (isSelected) {
                border = isObserved ? "2.5px solid #1D1A18" : "2px solid #1D1A18";
              } else if (isToday && !isObserved) {
                border = "1.5px solid rgba(29, 26, 24, 0.45)";
              }

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleCellClick(key)}
                  data-cycle-cal-day={key}
                  aria-label={formatJalaliFull(key)}
                  aria-pressed={isSelected}
                  className="relative flex h-10 flex-col items-center justify-center rounded-xl font-persian text-xs font-extrabold tabular-nums transition-transform active:scale-95 sm:h-11 sm:text-[13px]"
                  style={{ background: bg, color, border }}
                >
                  <span>{faNum(day)}</span>
                  <span className="mt-0.5 flex items-center gap-0.5">
                    {matchesFilter && (
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ background: isObserved ? "#FFFFFF" : "#0D424D" }}
                      />
                    )}
                    {key in draftChanges && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FE8B03]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Calendar Legend */}
          <div
            className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-3.5 text-[11px] font-bold text-ink-2"
            style={{ borderColor: "var(--hairline)" }}
          >
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[#B83B68]" />
              <span>ثبت قاعدگی</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border border-dashed border-[#B83B68] bg-[#B83B68]/15" />
              <span>پیش‌بینی قاعدگی</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border border-dashed border-[#0D424D] bg-[#0D424D]/15" />
              <span>پیش‌بینی باروری</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#0D424D]" />
              <span>ثبت تجربه</span>
            </span>
          </div>
        </div>

        {/* Selected Date Details Card */}
        <div
          className="flex flex-col justify-between rounded-[1.75rem] border p-5 sm:p-6 lg:col-span-5"
          style={{
            background: "var(--surface-page)",
            borderColor: "var(--hairline-strong)",
          }}
          data-cycle-selected-day-card={selectedKey}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: "var(--hairline)" }}>
              <div>
                <span className="block font-persian text-[11px] font-bold text-ink-3">
                  جزئیات روز انتخاب‌شده
                </span>
                <h4 className="font-persian text-base font-black text-ink-1">
                  {formatJalaliFull(selectedKey)}
                </h4>
              </div>

              {isSelectedObserved ? (
                <span className="rounded-full bg-[#B83B68] px-3 py-1 font-persian text-[11px] font-extrabold text-white">
                  قاعدگی ثبت‌شده
                </span>
              ) : selectedPrediction === "period" ? (
                <span className="rounded-full border border-dashed border-[#B83B68] bg-[#B83B68]/10 px-3 py-1 font-persian text-[11px] font-extrabold text-[#9C3058]">
                  پیش‌بینی قاعدگی
                </span>
              ) : selectedPrediction === "ovulation" ? (
                <span className="rounded-full border border-dashed border-[#0D424D] bg-[#0D424D]/10 px-3 py-1 font-persian text-[11px] font-extrabold text-[#0D424D]">
                  تخمک‌گذاری احتمالی
                </span>
              ) : selectedPrediction === "fertile" ? (
                <span className="rounded-full bg-[#0D424D]/10 px-3 py-1 font-persian text-[11px] font-extrabold text-[#0D424D]">
                  پیش‌بینی پنجره باروری
                </span>
              ) : null}
            </div>

            {selectedEntry.flow && (
              <div className="flex items-center gap-2 font-persian text-xs font-extrabold text-[#B83B68]">
                <Droplets className="h-4 w-4" />
                <span>خون‌ریزی ثبت‌شده: {FLOW_NAMES[selectedEntry.flow]}</span>
              </div>
            )}

            {/* Recorded Symptom Chips */}
            {Object.values(selectedEntry.categories).some((v) => v && v.length > 0) ? (
              <div className="space-y-2">
                <span className="block font-persian text-xs font-bold text-ink-3">
                  تجربه‌ها و علائم ثبت‌شده
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(selectedEntry.categories).map(([catId, vals]) =>
                    (vals ?? []).map((optKey) => (
                      <span
                        key={`${catId}-${optKey}`}
                        className="rounded-lg border px-2.5 py-1 font-persian text-xs font-bold text-ink-1"
                        style={{
                          background: "var(--surface-card, #FFF8F0)",
                          borderColor: "var(--hairline)",
                        }}
                      >
                        {CYCLE_CATEGORY_MAP[catId as CycleCategoryId]?.options[optKey] ?? optKey}
                      </span>
                    ))
                  )}
                </div>
              </div>
            ) : (
              !selectedEntry.flow &&
              !selectedEntry.note &&
              selectedEntry.temperature == null &&
              !selectedEntry.lh && (
                <p className="font-persian text-xs font-medium leading-relaxed text-ink-3">
                  {isSelectedFuture
                    ? "ثبت علائم برای تاریخ آینده امکان‌پذیر نیست؛ روزهای پیش‌بینی‌شده تنها برآورد تقویمی هستند."
                    : "برای این تاریخ، تجربه یا یادداشتی ثبت نشده است."}
                </p>
              )
            )}

            {selectedEntry.temperature != null && (
              <div className="font-persian text-xs font-bold text-ink-2">
                دمای پایه:{" "}
                {selectedEntry.temperature
                  .toFixed(1)
                  .replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])}{" "}
                °C
              </div>
            )}

            {selectedEntry.lh && (
              <div className="font-persian text-xs font-bold text-ink-2">
                آزمون LH:{" "}
                {selectedEntry.lh === "positive"
                  ? "مثبت"
                  : selectedEntry.lh === "negative"
                    ? "منفی"
                    : "نامشخص"}
              </div>
            )}

            {selectedEntry.note && (
              <div
                className="rounded-xl p-3 font-persian text-xs font-semibold leading-relaxed text-ink-2"
                style={{ background: "rgba(29, 26, 24, 0.04)" }}
              >
                {selectedEntry.note}
              </div>
            )}
          </div>

          <div className="mt-5 pt-3">
            <button
              type="button"
              disabled={isSelectedFuture}
              onClick={() => onOpenDayEditor(selectedKey)}
              data-cycle-edit-day="true"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2.5 font-persian text-xs font-black transition-colors disabled:opacity-45"
              style={{
                background: "rgba(184, 59, 104, 0.1)",
                borderColor: "rgba(184, 59, 104, 0.3)",
                color: "#9C3058",
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>
                {isCycleEntryEmpty(selectedEntry)
                  ? "ثبت تجربه‌ی این روز"
                  : "ویرایش تجربه‌های این روز"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
