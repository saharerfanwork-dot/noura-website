"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { faNum } from "../../../lib/format";
import {
  WorkoutRecord,
  loadPersistedActivity,
  workoutDisplayKcal,
} from "../activity/activityData";
import {
  JALALI_MONTHS,
  faPlainDigits,
  gregorianToJalali,
} from "../cycle/cycleCalculation";
import { PERSIAN_WEEKDAYS, getPersianWeekdayIndex } from "../fasting/fastingStore";

export interface DailyMacroTotals {
  kcal: number;
  protein_g: number;
  carb_g: number;
  fat_g: number;
}

export interface DailyNutritionTarget {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

/**
 * Default Mifflin-St Jeor target matching CaloriePlanner.tsx baseline
 * (female, 30y, 166cm, 68kg, activity 1.375, safe cut) — auto-syncs whenever
 * the user updates CaloriePlanner.
 */
export const DEFAULT_NUTRITION_TARGET: DailyNutritionTarget = {
  calories: 1580,
  proteinG: 122,
  carbsG: 166,
  fatG: 47,
};

interface DailyNutritionSummaryProps {
  selectedDayOffset: number; // 0 = today, negative = past days, positive = future days
  onSelectDayOffset: (nextOffset: number) => void;
  dailyTotals: DailyMacroTotals;
  loggedMealsCount: number;
}

function getDateForOffset(baseDate: Date, offsetDays: number): Date {
  const d = new Date(baseDate);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d;
}

export function getDayStorageKey(baseDate: Date, offsetDays: number): string {
  const d = getDateForOffset(baseDate, offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Daily Nutrition Summary grounded directly in the installed Nora Android Demo app
 * (`com.behlife.noura.demo` Home Screen & Calorie Details):
 * - Horizontal 5-day Jalali calendar strip centered on the selected date
 * - Large central circular ring displaying «کالری باقی‌مانده» flanked by «دریافتی» & «سوزانده»
 * - Expandable formula card («جزئیات کالری روز») matching Nora's real exercise-only burn logic
 * - Protein / Carb / Fat macro bars + dynamic context-aware Persian guidance copy
 */
export const DailyNutritionSummary: React.FC<DailyNutritionSummaryProps> = ({
  selectedDayOffset,
  onSelectDayOffset,
  dailyTotals,
  loggedMealsCount,
}) => {
  const [baseDate, setBaseDate] = useState<Date>(() => new Date(2026, 11, 18, 12, 0, 0));
  const [workouts, setWorkouts] = useState<WorkoutRecord[]>([]);
  const [target, setTarget] = useState<DailyNutritionTarget>(DEFAULT_NUTRITION_TARGET);
  const [showFormulaDetails, setShowFormulaDetails] = useState(false);

  useEffect(() => {
    setBaseDate(new Date());

    // Load real activity workouts & listen for live updates from ActivityFitnessSection
    const syncActivity = () => {
      const saved = loadPersistedActivity();
      setWorkouts(saved.workouts);
    };
    const syncTarget = () => {
      try {
        const raw = window.localStorage.getItem("noura-nutrition-target-v1");
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<DailyNutritionTarget>;
        if (
          typeof parsed.calories === "number" &&
          parsed.calories >= 1200 &&
          typeof parsed.proteinG === "number" &&
          typeof parsed.carbsG === "number" &&
          typeof parsed.fatG === "number"
        ) {
          setTarget({
            calories: parsed.calories,
            proteinG: parsed.proteinG,
            carbsG: parsed.carbsG,
            fatG: parsed.fatG,
          });
        }
      } catch {
        // Keep default
      }
    };

    syncActivity();
    syncTarget();

    window.addEventListener("noura:activity-updated", syncActivity);
    window.addEventListener("noura:target-updated", syncTarget);
    return () => {
      window.removeEventListener("noura:activity-updated", syncActivity);
      window.removeEventListener("noura:target-updated", syncTarget);
    };
  }, []);

  // Build 5-day horizontal Jalali strip centered on selectedDayOffset (matching real app)
  const calendarDays = useMemo(() => {
    return [-2, -1, 0, 1, 2].map((delta) => {
      const offset = selectedDayOffset + delta;
      const dateObj = getDateForOffset(baseDate, offset);
      const j = gregorianToJalali(dateObj);
      const weekdayIdx = getPersianWeekdayIndex(dateObj);
      return {
        offset,
        isSelected: offset === selectedDayOffset,
        isToday: offset === 0,
        isFuture: offset > 0,
        weekdayLabel: offset === 0 ? "امروز" : PERSIAN_WEEKDAYS[weekdayIdx],
        weekdayFull: PERSIAN_WEEKDAYS[weekdayIdx],
        jalaliDay: faPlainDigits(j.day),
        jalaliFull: `${PERSIAN_WEEKDAYS[weekdayIdx]}، ${faPlainDigits(j.day)} ${
          JALALI_MONTHS[j.month - 1]
        } ${faPlainDigits(j.year)}`,
      };
    });
  }, [baseDate, selectedDayOffset]);

  const selectedDayMeta = calendarDays[2];
  const selectedDateObj = useMemo(
    () => getDateForOffset(baseDate, selectedDayOffset),
    [baseDate, selectedDayOffset]
  );
  const selectedWeekdayIdx = getPersianWeekdayIndex(selectedDateObj);

  // Real activity calories burned for selected day (future days strictly 0, never double-counted)
  const selectedDateKey = getDayStorageKey(baseDate, selectedDayOffset);
  const burnedKcal = useMemo(() => {
    if (selectedDayOffset > 0) return 0;
    const seenIds = new Set<string>();
    let total = 0;
    for (const w of workouts) {
      const matchesDate = w.dateKey
        ? w.dateKey === selectedDateKey
        : w.dayIndex === selectedWeekdayIdx;
      if (!matchesDate) continue;
      if (seenIds.has(w.id)) continue;
      seenIds.add(w.id);
      total += workoutDisplayKcal(w);
    }
    return Math.round(total);
  }, [selectedDateKey, selectedDayOffset, selectedWeekdayIdx, workouts]);

  // Exact Nora calculation: Remaining = Target − Consumed + Burned
  const consumedKcal = Math.max(0, Math.round(dailyTotals.kcal));
  const netBudget = target.calories + burnedKcal;
  const rawRemaining = netBudget - consumedKcal;
  const exceededBy = rawRemaining < 0 ? Math.abs(rawRemaining) : 0;
  const displayRemaining = Math.max(0, rawRemaining);

  const progressRatio = netBudget > 0 ? consumedKcal / netBudget : 0;
  const ringPct = Math.min(100, Math.max(0, Math.round(progressRatio * 100)));

  const r = 68;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - ringPct / 100);

  // Context-aware, respectful Persian guidance sentence based on real day data
  const contextualMessage = useMemo(() => {
    if (selectedDayOffset > 0) {
      return `برای ${selectedDayMeta.jalaliFull} هنوز وعده‌ای ثبت نشده است؛ پس از رسیدن به این روز می‌توانید وعده‌ها و فعالیت‌ها را ثبت کنید.`;
    }
    if (consumedKcal === 0) {
      return "برای این تاریخ هنوز غذایی ثبت نشده است؛ با ثبت اولین وعده، توازن کالری باقی‌مانده و درشت‌مغذی‌ها به‌صورت زنده به‌روزرسانی می‌شود.";
    }
    if (exceededBy > 0) {
      return `دریافت ثبت‌شده این روز حدود ${faNum(
        exceededBy
      )} کالری بالاتر از سقف برنامه (${faNum(
        netBudget
      )} کالری) است؛ یک روز پرتحرک یا پرانرژی بخشی عادی از مسیر پایدار است و نیازی به سخت‌گیری جبرانی نیست.`;
    }
    if (progressRatio < 0.45) {
      return `تا این لحظه ${faNum(ringPct)}٪ از انرژی هدف روزانه (${faNum(
        consumedKcal
      )} کالری در ${faNum(loggedMealsCount)} وعده) ثبت شده و ${faNum(
        displayRemaining
      )} کالری باقی مانده است؛ ثبت ادامه وعده‌ها تصویر روز را کامل می‌کند.`;
    }
    if (progressRatio < 0.9) {
      return `تاکنون ${faNum(consumedKcal)} کالری دریافت کرده‌اید و ${faNum(
        displayRemaining
      )} کالری تا سقف هدف روزانه باقی مانده است${
        burnedKcal > 0
          ? ` (با احتساب ${faNum(burnedKcal)} کالری فعالیت ثبت‌شده)`
          : ""
      }.`;
    }
    return `دریافت امروز شما (${faNum(consumedKcal)} از ${faNum(
      netBudget
    )} کالری) هماهنگ با برنامه روزانه است؛ در ادامه می‌توانید توازن پروتئین، کربوهیدرات و چربی را نیز مرور کنید.`;
  }, [
    burnedKcal,
    consumedKcal,
    displayRemaining,
    exceededBy,
    loggedMealsCount,
    netBudget,
    progressRatio,
    ringPct,
    selectedDayMeta.jalaliFull,
    selectedDayOffset,
  ]);

  const macroBars = [
    {
      label: "پروتئین",
      actual: dailyTotals.protein_g,
      goal: target.proteinG,
      barColor: "#C51E3A",
      trackColor: "rgba(197, 30, 58, 0.16)",
      textColor: "text-macro-protein",
    },
    {
      label: "کربوهیدرات",
      actual: dailyTotals.carb_g,
      goal: target.carbsG,
      barColor: "#E0AE00",
      trackColor: "rgba(224, 174, 0, 0.18)",
      textColor: "text-[#7A6100]",
    },
    {
      label: "چربی",
      actual: dailyTotals.fat_g,
      goal: target.fatG,
      barColor: "#1B7FA8",
      trackColor: "rgba(27, 127, 168, 0.16)",
      textColor: "text-macro-fat",
    },
  ];

  return (
    <div
      data-daily-nutrition-summary="true"
      className="mt-3 space-y-5 rounded-[1.75rem] border p-4 sm:p-6"
      style={{
        background:
          "linear-gradient(180deg, rgba(255, 244, 233, 0.92) 0%, rgba(255, 250, 245, 0.98) 100%)",
        borderColor: "var(--hairline-strong)",
      }}
    >
      {/* ── A. HORIZONTAL JALALI DAILY CALENDAR SELECTOR (MATCHING NORA APP) ─ */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div
            data-daily-selected-date
            className="font-persian text-xs font-black text-ink-1 sm:text-[13px]"
          >
            {selectedDayMeta.jalaliFull}
          </div>
          <div className="flex items-center gap-1">
            {selectedDayOffset !== 0 && (
              <button
                type="button"
                onClick={() => onSelectDayOffset(0)}
                className="rounded-full border border-[#0D424D]/20 bg-white px-2.5 py-0.5 text-[10.5px] font-black text-[#0D424D] transition hover:border-[#FE8B03]"
              >
                بازگشت به امروز
              </button>
            )}
            <button
              type="button"
              onClick={() => onSelectDayOffset(selectedDayOffset - 1)}
              aria-label="روز قبل"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-ink-2 shadow-xs transition hover:text-[#0D424D]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSelectDayOffset(selectedDayOffset + 1)}
              aria-label="روز بعد"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-ink-2 shadow-xs transition hover:text-[#0D424D]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="تقویم روزانه جمع کل تغذیه"
          className="grid grid-cols-5 gap-1.5 sm:gap-2"
        >
          {calendarDays.map((day) => (
            <button
              key={day.offset}
              type="button"
              role="tab"
              aria-selected={day.isSelected}
              data-daily-cal-offset={day.offset}
              onClick={() => onSelectDayOffset(day.offset)}
              className={`flex flex-col items-center justify-center rounded-2xl px-1.5 py-2.5 transition-all ${
                day.isSelected
                  ? "bg-white text-[#1D1A18] shadow-[0_8px_22px_-12px_rgba(13,66,77,0.35)]"
                  : day.isFuture
                  ? "bg-transparent text-ink-4/70 hover:bg-white/50"
                  : "bg-transparent text-ink-2 hover:bg-white/60"
              }`}
            >
              <span
                className={`truncate text-[10px] sm:text-[11px] ${
                  day.isSelected ? "font-black text-[#1D1A18]" : "font-bold"
                }`}
              >
                {day.weekdayLabel}
              </span>
              <span
                className={`mt-1 font-persian text-base tabular-nums sm:text-lg ${
                  day.isSelected ? "font-black text-[#1D1A18]" : "font-extrabold"
                }`}
              >
                {day.jalaliDay}
              </span>
              <span
                aria-hidden="true"
                className={`mt-1 h-1.5 w-1.5 rounded-full ${
                  day.isToday ? "bg-[#0D424D]" : "bg-transparent"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {/* ── B. MAIN CIRCULAR CALORIE RING + FLANKING CONSUMED / BURNED ─────── */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-1 sm:gap-5">
        {/* Right (RTL Start): Consumed Calories (کالری دریافتی) */}
        <div className="flex flex-col items-center text-center">
          <span
            data-daily-consumed-kcal
            className="font-persian text-xl font-black tabular-nums text-[#1D1A18] sm:text-2xl"
          >
            {faNum(consumedKcal)}
          </span>
          <span className="mt-0.5 text-[11px] font-bold text-ink-2 sm:text-xs">
            کالری دریافتی
          </span>
        </div>

        {/* Dominant Center Circular Ring (کالری باقی‌مانده) */}
        <div className="relative flex h-40 w-40 items-center justify-center sm:h-44 sm:w-44">
          <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
            <circle
              cx="80"
              cy="80"
              r={r}
              fill="none"
              stroke="rgba(13, 66, 77, 0.11)"
              strokeWidth="10"
            />
            <circle
              cx="80"
              cy="80"
              r={r}
              fill="none"
              stroke={exceededBy > 0 ? "#FE8B03" : "#0D424D"}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset,stroke] duration-500 ease-out"
            />
          </svg>

          <div className="absolute inset-4 flex flex-col items-center justify-center text-center">
            <span
              data-daily-remaining-kcal
              className={`font-persian text-3xl font-black tabular-nums sm:text-[2.15rem] ${
                exceededBy > 0 ? "text-[#B45309]" : "text-[#1D1A18]"
              }`}
            >
              {faNum(displayRemaining)}
            </span>
            <span className="mt-1 text-[11px] font-extrabold text-ink-2">
              کالری باقی‌مانده
            </span>
            {exceededBy > 0 && (
              <span
                data-daily-exceeded-badge
                className="mt-1 rounded-full bg-[#FE8B03]/15 px-2 py-0.5 text-[9.5px] font-black text-[#B45309]"
              >
                +{faNum(exceededBy)} مازاد
              </span>
            )}
          </div>
        </div>

        {/* Left (RTL End): Burned Activity Calories (کالری مصرف‌شده) */}
        <div className="flex flex-col items-center text-center">
          <span
            data-daily-burned-kcal
            className="font-persian text-xl font-black tabular-nums text-[#1D1A18] sm:text-2xl"
          >
            {faNum(burnedKcal)}
          </span>
          <span className="mt-0.5 text-[11px] font-bold text-ink-2 sm:text-xs">
            کالری مصرف‌شده
          </span>
        </div>
      </div>

      {/* ── EXPANDABLE FORMULA PILL («جزئیات کالری امروز») ─────────────────── */}
      <div className="flex flex-col items-center">
        <button
          type="button"
          data-daily-formula-toggle
          onClick={() => setShowFormulaDetails((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-[11.5px] font-extrabold text-[#1D1A18] shadow-xs transition hover:bg-white/90"
        >
          <span>جزئیات کالری روز</span>
          {showFormulaDetails ? (
            <ChevronUp className="h-3.5 w-3.5 text-ink-3" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-ink-3" />
          )}
        </button>

        {showFormulaDetails && (
          <div
            data-daily-formula-card="true"
            className="mt-3 w-full rounded-2xl border bg-white p-3.5 text-center text-xs"
            style={{ borderColor: "var(--hairline)" }}
          >
            <div className="flex flex-wrap items-center justify-center gap-2 font-black tabular-nums text-ink-1 sm:gap-3">
              <div>
                <div className="text-sm">{faNum(target.calories)}</div>
                <div className="text-[10px] font-bold text-ink-3">هدف</div>
              </div>
              <span className="text-ink-3">−</span>
              <div>
                <div className="text-sm">{faNum(consumedKcal)}</div>
                <div className="text-[10px] font-bold text-ink-3">دریافتی</div>
              </div>
              <span className="text-ink-3">+</span>
              <div>
                <div className="text-sm text-teal-brand">{faNum(burnedKcal)}</div>
                <div className="text-[10px] font-bold text-ink-3">سوزانده</div>
              </div>
              <span className="text-ink-3">=</span>
              <div>
                <div className="text-sm text-[#0D424D]">
                  {faNum(displayRemaining)}
                </div>
                <div className="text-[10px] font-bold text-ink-3">باقی‌مانده</div>
              </div>
            </div>
            <p className="mt-2.5 border-t pt-2 text-[10.5px] leading-5 text-ink-3" style={{ borderColor: "var(--hairline)" }}>
              فقط تمرین‌های ثبت‌شده (در بخش فعالیت بدنی نورا یا ساعت هوشمند) به
              کالری مصرف‌شده اضافه می‌شوند؛ تحرک معمول روزانه از پیش در هدف حساب
              شده است.
            </p>
          </div>
        )}
      </div>

      {/* ── MACRO PROGRESS STRIP (PROTEIN / CARBS / FAT) ─────────────────── */}
      <div
        className="grid grid-cols-3 gap-2.5 rounded-2xl bg-white p-3.5 shadow-[0_6px_20px_-14px_rgba(13,66,77,0.18)] sm:gap-4"
      >
        {macroBars.map((m) => {
          const pct = Math.min(100, Math.round((m.actual / Math.max(1, m.goal)) * 100));
          return (
            <div key={m.label} className="space-y-1.5 text-center">
              <div className="text-[11px] font-black text-ink-1">{m.label}</div>
              <div
                className="h-1.5 w-full overflow-hidden rounded-full"
                style={{ background: m.trackColor }}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, background: m.barColor }}
                />
              </div>
              <div className={`text-[10.5px] font-extrabold tabular-nums ${m.textColor}`}>
                {faNum(m.actual)} / {faNum(m.goal)} گرم
              </div>
            </div>
          );
        })}
      </div>

      {/* ── D. CONTEXTUAL DYNAMIC PERSIAN GUIDANCE SENTENCE ──────────────── */}
      <p
        data-daily-context-copy
        className="rounded-xl border bg-white/75 px-3.5 py-2.5 text-[11.5px] font-bold leading-6 text-ink-2"
        style={{ borderColor: "var(--hairline)" }}
      >
        {contextualMessage}
      </p>
    </div>
  );
};
