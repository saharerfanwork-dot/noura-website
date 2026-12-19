"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Minus, Plus, Trash2 } from "lucide-react";
import { SpotlightCard } from "../../../components/reactbits/SpotlightCard";
import { faNum } from "../../../lib/format";
import { DailyNutritionSummary } from "./DailyNutritionSummary";
import {
  DiaryEntry,
  MEAL_LABELS,
  MEAL_ORDER,
  MealSlot,
  getFoodById,
  recomputeFoodTotals,
} from "./foodData";

interface FoodDiaryBookProps {
  activeMeal: MealSlot;
  flipDirection: "next" | "prev";
  flipKey: number;
  entriesByMeal: Record<MealSlot, DiaryEntry[]>;
  selectedDayOffset: number;
  onSelectDayOffset: (nextOffset: number) => void;
  onSelectMeal: (meal: MealSlot) => void;
  onUpdateEntryGrams: (meal: MealSlot, uid: string, nextCount: number, nextGrams: number) => void;
  onRemoveEntry: (meal: MealSlot, uid: string) => void;
  onJumpToSpreads: () => void;
}

const METHOD_BADGE: Record<DiaryEntry["sourceMethod"], string> = {
  photo: "عکس",
  voice: "صدا",
  text: "نوشتن",
};

/**
 * Four-Page Interactive Food Diary:
 * Page 1: صبحانه | Page 2: ناهار | Page 3: میان‌وعده | Page 4: شام
 * Features 3D RTL page-turn transitions, strict per-meal nutritional isolation,
 * live editing/removal per page, and a clearly separated daily total overview.
 */
export const FoodDiaryBook: React.FC<FoodDiaryBookProps> = ({
  activeMeal,
  flipDirection,
  flipKey,
  entriesByMeal,
  selectedDayOffset,
  onSelectDayOffset,
  onSelectMeal,
  onUpdateEntryGrams,
  onRemoveEntry,
  onJumpToSpreads,
}) => {
  const [showDailyOverview, setShowDailyOverview] = useState(false);
  const [turningLabel, setTurningLabel] = useState<string | null>(null);
  const lastMealRef = useRef<MealSlot>(activeMeal);
  const flipLockRef = useRef<number>(0);

  // Trigger a layered 3D turning sheet overlay whenever activeMeal changes
  useEffect(() => {
    if (lastMealRef.current !== activeMeal) {
      setTurningLabel(MEAL_LABELS[lastMealRef.current]);
      lastMealRef.current = activeMeal;
      const timer = window.setTimeout(() => setTurningLabel(null), 460);
      return () => window.clearTimeout(timer);
    }
  }, [activeMeal, flipKey]);

  // Listen for direct navigation from Hero Features Directory («آمار و گزارش سلامت»)
  useEffect(() => {
    const onOpenDailySummary = () => {
      setShowDailyOverview(true);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          document
            .getElementById("daily-nutrition-summary-card")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
    };
    window.addEventListener("noura:open-daily-summary", onOpenDailySummary);
    return () =>
      window.removeEventListener("noura:open-daily-summary", onOpenDailySummary);
  }, []);

  const safeSelectMeal = (nextMeal: MealSlot) => {
    const now = performance.now();
    if (now - flipLockRef.current < 260) return;
    flipLockRef.current = now;
    onSelectMeal(nextMeal);
  };

  const activeIndex = MEAL_ORDER.indexOf(activeMeal);
  const mealEntries = entriesByMeal[activeMeal] ?? [];

  // Strict per-meal totals (never mixed with other meals)
  const mealTotals = useMemo(() => {
    let kcal = 0;
    let protein_g = 0;
    let carb_g = 0;
    let fat_g = 0;
    let fiberSum = 0;
    let hasFiber = false;

    for (const item of mealEntries) {
      kcal += item.kcal;
      protein_g += item.protein_g;
      carb_g += item.carb_g;
      fat_g += item.fat_g;
      if (item.fiber_g !== null) {
        fiberSum += item.fiber_g;
        hasFiber = true;
      }
    }

    return {
      kcal: Math.round(kcal),
      protein_g: Number(protein_g.toFixed(1)),
      carb_g: Number(carb_g.toFixed(1)),
      fat_g: Number(fat_g.toFixed(1)),
      fiber_g: hasFiber ? Number(fiberSum.toFixed(1)) : null,
    };
  }, [mealEntries]);

  // Separate Daily Total across all 4 meal pages
  const dailyTotals = useMemo(() => {
    let kcal = 0;
    let protein_g = 0;
    let carb_g = 0;
    let fat_g = 0;
    for (const slot of MEAL_ORDER) {
      for (const item of entriesByMeal[slot] ?? []) {
        kcal += item.kcal;
        protein_g += item.protein_g;
        carb_g += item.carb_g;
        fat_g += item.fat_g;
      }
    }
    return {
      kcal: Math.round(kcal),
      protein_g: Number(protein_g.toFixed(1)),
      carb_g: Number(carb_g.toFixed(1)),
      fat_g: Number(fat_g.toFixed(1)),
    };
  }, [entriesByMeal]);

  const loggedMealsCount = useMemo(
    () =>
      MEAL_ORDER.filter((slot) => (entriesByMeal[slot] ?? []).length > 0).length,
    [entriesByMeal]
  );

  const totalMacroGrams = Math.max(
    1,
    mealTotals.protein_g + mealTotals.carb_g + mealTotals.fat_g
  );

  const goPrevMeal = () => {
    const prevIdx = (activeIndex - 1 + MEAL_ORDER.length) % MEAL_ORDER.length;
    safeSelectMeal(MEAL_ORDER[prevIdx]);
  };

  const goNextMeal = () => {
    const nextIdx = (activeIndex + 1) % MEAL_ORDER.length;
    safeSelectMeal(MEAL_ORDER[nextIdx]);
  };

  return (
    <div className="space-y-4">
      {/* ── CLICKABLE 4-PAGE DIARY TABS ─────────────────────────────────── */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-teal-brand">
          <BookOpen className="h-4 w-4 text-[#FE8B03]" />
          <span>دفترچه چهارصفحه‌ای تغذیه</span>
        </div>
        <span className="text-[11px] font-bold text-ink-3 tabular-nums">
          صفحه {faNum(activeIndex + 1)} از ۴
        </span>
      </div>

      <div
        role="tablist"
        aria-label="صفحه‌های وعده‌های غذایی"
        className="grid grid-cols-4 gap-1.5 rounded-2xl border p-1.5"
        style={{
          background: "var(--surface-inset)",
          borderColor: "var(--hairline)",
        }}
      >
        {MEAL_ORDER.map((slot, idx) => {
          const active = slot === activeMeal;
          const countInMeal = entriesByMeal[slot]?.length ?? 0;
          return (
            <button
              key={slot}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => safeSelectMeal(slot)}
              className={`flex flex-col items-center rounded-xl px-2 py-2 text-center transition-all ${
                active
                  ? "bg-[#0D424D] text-white shadow-sm"
                  : "text-ink-2 hover:bg-ink-1/[0.06] hover:text-ink-1"
              }`}
            >
              <span className="text-[11px] font-black">{MEAL_LABELS[slot]}</span>
              <span
                className={`mt-0.5 text-[10px] font-bold tabular-nums ${
                  active ? "text-white/75" : "text-ink-4"
                }`}
              >
                ۰{faNum(idx + 1)} • {faNum(countInMeal)} مورد
              </span>
            </button>
          );
        })}
      </div>

      {/* ── ACTIVE MEAL DIARY PAGE WITH LAYERED 3D PAGE-TURN ANIMATION ──── */}
      <div className="relative" style={{ perspective: "1600px" }}>
        {/* Underlying book-stack edge for subtle physical depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1.5 inset-x-3 -z-10 h-6 rounded-b-[2rem] border opacity-70"
          style={{
            background: "var(--surface-card-solid)",
            borderColor: "var(--hairline)",
          }}
        />

        {/* Turning sheet of previous meal page folding away in 3D RTL perspective */}
        {turningLabel && (
          <div
            key={`sheet-${flipKey}`}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-20 flex items-start justify-between rounded-[2rem] border p-6 shadow-xl ${
              flipDirection === "next" ? "noura-diary-sheet-next" : "noura-diary-sheet-prev"
            }`}
            style={{
              background: "var(--surface-card-solid)",
              borderColor: "var(--hairline-strong)",
            }}
          >
            <div>
              <span className="text-[10.5px] font-extrabold text-amber-brand">
                صفحه‌ی اختصاصی وعده
              </span>
              <div className="text-xl font-black text-ink-1">{turningLabel}</div>
            </div>
            <div className="h-full w-6 bg-gradient-to-l from-black/[0.06] to-transparent" />
          </div>
        )}

        <div
          key={`${activeMeal}-${flipKey}`}
          className={
            flipDirection === "next" ? "noura-diary-flip-next" : "noura-diary-flip-prev"
          }
        >
          <SpotlightCard className="noura-solid-card relative min-h-[440px] overflow-hidden rounded-[2rem] border p-6 shadow-[0_18px_48px_-24px_rgba(13,66,77,0.28)] sm:p-8">
          {/* Subtle Diary Spine Highlight on the Right (RTL Binding Edge) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-2 bg-gradient-to-l from-[#FE8B03]/15 to-transparent"
          />

          {/* Page Header */}
          <div
            className="flex items-center justify-between border-b pb-3.5"
            style={{ borderColor: "var(--hairline)" }}
          >
            <div>
              <span className="text-[10.5px] font-extrabold text-amber-brand">
                صفحه‌ی اختصاصی وعده
              </span>
              <h3 className="text-xl font-black text-ink-1">
                {MEAL_LABELS[activeMeal]}
              </h3>
            </div>

            <div className="text-left">
              <div className="text-2xl font-black tabular-nums text-amber-brand">
                {faNum(mealTotals.kcal)}
                <span className="mr-1 text-xs font-bold text-ink-3">کالری</span>
              </div>
              <div className="text-[10.5px] font-bold text-ink-4">
                مجموع همین وعده
              </div>
            </div>
          </div>

          {/* Meal Macro Breakdown */}
          <div className="mt-4">
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-ink-1/10">
              <div
                className="bg-macro-protein transition-all duration-300"
                style={{ width: `${(mealTotals.protein_g / totalMacroGrams) * 100}%` }}
              />
              <div
                className="bg-macro-carb transition-all duration-300"
                style={{ width: `${(mealTotals.carb_g / totalMacroGrams) * 100}%` }}
              />
              <div
                className="bg-macro-fat transition-all duration-300"
                style={{ width: `${(mealTotals.fat_g / totalMacroGrams) * 100}%` }}
              />
            </div>

            <div
              className={`mt-3 grid gap-2 text-center ${
                mealTotals.fiber_g !== null ? "grid-cols-4" : "grid-cols-3"
              }`}
            >
              <div className="rounded-xl bg-macro-protein/10 py-2">
                <div className="text-[10px] font-bold text-ink-3">پروتئین</div>
                <div className="text-xs font-black tabular-nums text-macro-protein">
                  {faNum(mealTotals.protein_g)} گ
                </div>
              </div>
              <div className="rounded-xl bg-macro-carb/15 py-2">
                <div className="text-[10px] font-bold text-ink-3">کربوهیدرات</div>
                <div className="text-xs font-black tabular-nums text-ink-1">
                  {faNum(mealTotals.carb_g)} گ
                </div>
              </div>
              <div className="rounded-xl bg-macro-fat/10 py-2">
                <div className="text-[10px] font-bold text-ink-3">چربی</div>
                <div className="text-xs font-black tabular-nums text-macro-fat">
                  {faNum(mealTotals.fat_g)} گ
                </div>
              </div>
              {mealTotals.fiber_g !== null && (
                <div className="rounded-xl bg-wellness-sage/15 py-2">
                  <div className="text-[10px] font-bold text-ink-3">فیبر</div>
                  <div className="text-xs font-black tabular-nums text-wellness-sage">
                    {faNum(mealTotals.fiber_g)} گ
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Registered Foods List for ONLY This Meal */}
          <div className="mt-5 space-y-2.5">
            <div className="text-[11px] font-extrabold text-ink-3">
              خوراکی‌های ثبت‌شده در {MEAL_LABELS[activeMeal]}:
            </div>

            {mealEntries.length === 0 ? (
              <div
                className="rounded-2xl border border-dashed p-5 text-center text-xs font-bold text-ink-3"
                style={{ borderColor: "var(--hairline-strong)" }}
              >
                هنوز غذایی برای {MEAL_LABELS[activeMeal]} ثبت نشده است. از بخش سمت راست غذا
                اضافه کنید.
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--hairline)" }}>
                {mealEntries.map((item) => {
                  const catalogFood = getFoodById(item.foodId);
                  const unitDef =
                    catalogFood.units.find((u) => u.unitFa === item.unitFa) ??
                    catalogFood.units[0];
                  const isGrams = item.unitFa === "گرم";
                  const step = isGrams ? 25 : unitDef.gramsPerUnit >= 80 ? 0.5 : 1;
                  const minVal = isGrams ? 25 : unitDef.gramsPerUnit >= 80 ? 0.5 : 1;

                  const adjust = (delta: number) => {
                    if (isGrams) {
                      const nextG = Math.max(25, item.grams + delta);
                      onUpdateEntryGrams(activeMeal, item.uid, nextG, nextG);
                    } else {
                      const nextCount = Math.max(
                        minVal,
                        Number((item.count + delta).toFixed(1))
                      );
                      const nextG = Math.round(nextCount * unitDef.gramsPerUnit);
                      onUpdateEntryGrams(activeMeal, item.uid, nextCount, nextG);
                    }
                  };

                  return (
                    <div
                      key={item.uid}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                      style={{ borderColor: "var(--hairline)" }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-xs font-black text-ink-1">
                            {item.nameFa}
                          </span>
                          <span className="rounded-full bg-ink-1/[0.06] px-2 py-0.5 text-[10px] font-bold text-ink-3">
                            {METHOD_BADGE[item.sourceMethod]}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] font-bold text-ink-3">
                          {isGrams
                            ? `${faNum(item.grams)} گرم`
                            : `${faNum(item.count)} ${item.unitFa} (${faNum(item.grams)} گرم)`}{" "}
                          • {faNum(item.kcal)} کالری
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => adjust(-step)}
                          aria-label={`کاهش مقدار ${item.nameFa}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full border text-ink-2 transition hover:border-[#FE8B03]"
                          style={{ borderColor: "var(--hairline-strong)" }}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => adjust(step)}
                          aria-label={`افزایش مقدار ${item.nameFa}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full border text-ink-2 transition hover:border-[#FE8B03]"
                          style={{ borderColor: "var(--hairline-strong)" }}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveEntry(activeMeal, item.uid)}
                          aria-label={`حذف ${item.nameFa}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-ink-4 transition hover:bg-red-500/10 hover:text-red-500"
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

          {/* Diary Page Navigation Controls (Prev / Next Meal) */}
          <div
            className="mt-5 flex items-center justify-between gap-2 border-t pt-4"
            style={{ borderColor: "var(--hairline)" }}
          >
            <button
              type="button"
              onClick={goPrevMeal}
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-extrabold text-ink-1 transition hover:border-[#FE8B03]"
              style={{ borderColor: "var(--hairline-strong)" }}
            >
              <ChevronRight className="h-3.5 w-3.5" />
              <span>وعده‌ی قبلی</span>
            </button>

            <button
              type="button"
              onClick={goNextMeal}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FE8B03] px-4 py-2 text-xs font-black text-[#1D1A18] transition hover:opacity-95"
            >
              <span>وعده‌ی بعدی</span>
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          </div>
        </SpotlightCard>
        </div>
      </div>

      {/* ── SEPARATE DAILY NUTRITIONAL OVERVIEW (REAL NORA APP DESIGN) ── */}
      <div
        id="daily-nutrition-summary-card"
        className="scroll-mt-24 rounded-2xl border p-4"
        style={{
          background: "var(--surface-inset)",
          borderColor: "var(--hairline)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            data-daily-overview-toggle
            onClick={() => setShowDailyOverview((v) => !v)}
            className="text-xs font-extrabold text-teal-brand hover:underline"
          >
            {showDailyOverview
              ? "بستن جمع کل روزانه ▴"
              : "مشاهده‌ی جمع کل روزانه (۴ وعده) ▾"}
          </button>

          <span className="text-xs font-black tabular-nums text-ink-1">
            کل روز: {faNum(dailyTotals.kcal)} کالری
          </span>
        </div>

        {showDailyOverview && (
          <DailyNutritionSummary
            selectedDayOffset={selectedDayOffset}
            onSelectDayOffset={onSelectDayOffset}
            dailyTotals={dailyTotals}
            loggedMealsCount={loggedMealsCount}
          />
        )}

        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] font-bold text-ink-4">
          <span>
            {loggedMealsCount > 0
              ? `تاکنون ${faNum(loggedMealsCount)} از ۴ وعده‌ی این روز (${faNum(
                  dailyTotals.kcal
                )} کالری) ثبت شده است.`
              : "برای این روز هنوز وعده‌ای ثبت نشده است."}
          </span>
          <button
            type="button"
            onClick={onJumpToSpreads}
            className="shrink-0 text-teal-brand hover:underline"
          >
            ادامه‌ی ابعاد سلامت ↓
          </button>
        </div>
      </div>
    </div>
  );
};
