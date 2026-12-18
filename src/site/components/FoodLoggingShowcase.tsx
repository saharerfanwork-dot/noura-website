"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Camera,
  Check,
  Keyboard,
  Mic,
  Search,
  Volume2,
} from "lucide-react";
import { AnimatedContent } from "../../components/reactbits/AnimatedContent";
import { BlurText } from "../../components/reactbits/BlurText";
import { ClickSpark } from "../../components/reactbits/ClickSpark";
import { Magnet } from "../../components/reactbits/Magnet";
import { TextType } from "../../components/reactbits/TextType";
import { faNum } from "../../lib/format";
import { AnimatedPillars } from "./food-logging/AnimatedPillars";
import { CameraCaptureStage } from "./food-logging/CameraCaptureStage";
import { getDayStorageKey } from "./food-logging/DailyNutritionSummary";
import { FoodDiaryBook } from "./food-logging/FoodDiaryBook";
import {
  DiaryEntry,
  FOOD_CATALOG,
  FoodCatalogItem,
  MEAL_LABELS,
  MEAL_ORDER,
  MealSlot,
  buildInitialDiary,
  createDiaryEntry,
  getFoodById,
  recomputeFoodTotals,
} from "./food-logging/foodData";
import { UnitQuantityPicker } from "./food-logging/UnitQuantityPicker";

type LogMode = "photo" | "voice" | "text";

interface SpokenPhraseSample {
  id: string;
  transcript: string;
  foodId: string;
  unitFa: string;
  count: number;
  grams: number;
  meal: MealSlot;
}

const SPOKEN_SAMPLES: SpokenPhraseSample[] = [
  {
    id: "voice-ghormeh",
    transcript: "یک کاسه قورمه‌سبزی برای ناهار",
    foodId: "ghormeh_sabzi",
    unitFa: "کاسه",
    count: 1,
    grams: 220,
    meal: "lunch",
  },
  {
    id: "voice-eggs",
    transcript: "دو عدد تخم‌مرغ آب‌پز برای صبحانه",
    foodId: "boiled_egg",
    unitFa: "عدد",
    count: 2,
    grams: 100,
    meal: "breakfast",
  },
  {
    id: "voice-kashk",
    transcript: "یک کاسه کشک بادمجان برای شام",
    foodId: "kashk_bademjan",
    unitFa: "کاسه",
    count: 1,
    grams: 250,
    meal: "dinner",
  },
  {
    id: "voice-milk",
    transcript: "یک لیوان شیر کم‌چرب برای میان‌وعده",
    foodId: "low_fat_milk",
    unitFa: "لیوان",
    count: 1,
    grams: 244,
    meal: "snack",
  },
];

const TEXT_QUICK_PHRASES: {
  label: string;
  foodId: string;
  unitFa: string;
  count: number;
  grams: number;
  meal: MealSlot;
}[] = [
  {
    label: "۸ قاشق برنج سفید",
    foodId: "polo_safid",
    unitFa: "قاشق غذاخوری",
    count: 8,
    grams: 144,
    meal: "lunch",
  },
  {
    label: "۲ تکه نان سنگک",
    foodId: "sangak_bread",
    unitFa: "تکه",
    count: 2,
    grams: 60,
    meal: "breakfast",
  },
  {
    label: "۲ عدد تخم‌مرغ آب‌پز",
    foodId: "boiled_egg",
    unitFa: "عدد",
    count: 2,
    grams: 100,
    meal: "breakfast",
  },
  {
    label: "۳ عدد خرما",
    foodId: "dates_mazafati",
    unitFa: "عدد",
    count: 3,
    grams: 30,
    meal: "snack",
  },
  {
    label: "۱ کاسه آش رشته",
    foodId: "ash_reshteh",
    unitFa: "کاسه",
    count: 1,
    grams: 300,
    meal: "dinner",
  },
];

const VOICE_WAVE_HEIGHTS = [24, 48, 76, 42, 90, 62, 34, 82, 95, 56, 40, 74, 88, 46, 68, 32];

const FOOD_DIARY_STORAGE_KEY = "noura-food-diary-v1";
const SSR_FALLBACK_DATE = new Date(2026, 11, 18, 12, 0, 0);

function emptyDayMeals(): Record<MealSlot, DiaryEntry[]> {
  return { breakfast: [], lunch: [], snack: [], dinner: [] };
}

export const FoodLoggingShowcase: React.FC<{ onJumpToSpreads: () => void }> = ({
  onJumpToSpreads,
}) => {
  const [mode, setMode] = useState<LogMode>("photo");

  // ── Shared Multi-Day 4-Page Interactive Food Diary State ──────────────
  const [baseDate, setBaseDate] = useState<Date>(SSR_FALLBACK_DATE);
  const [selectedDayOffset, setSelectedDayOffset] = useState<number>(0);
  const [hydratedDiary, setHydratedDiary] = useState(false);
  const [entriesByDate, setEntriesByDate] = useState<
    Record<string, Record<MealSlot, DiaryEntry[]>>
  >(() => ({
    [getDayStorageKey(SSR_FALLBACK_DATE, 0)]: buildInitialDiary(),
  }));
  const [activeMeal, setActiveMeal] = useState<MealSlot>("breakfast");
  const [flipDirection, setFlipDirection] = useState<"next" | "prev">("next");
  const [flipKey, setFlipKey] = useState(0);

  useEffect(() => {
    const today = new Date();
    const todayKey = getDayStorageKey(today, 0);
    setBaseDate(today);
    try {
      const raw = window.localStorage.getItem(FOOD_DIARY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<
          string,
          Record<MealSlot, DiaryEntry[]>
        >;
        if (parsed && typeof parsed === "object") {
          setEntriesByDate({
            [todayKey]: buildInitialDiary(),
            ...parsed,
          });
        } else {
          setEntriesByDate({ [todayKey]: buildInitialDiary() });
        }
      } else {
        setEntriesByDate({ [todayKey]: buildInitialDiary() });
      }
    } catch {
      setEntriesByDate({ [todayKey]: buildInitialDiary() });
    }
    setHydratedDiary(true);
  }, []);

  useEffect(() => {
    if (!hydratedDiary) return;
    try {
      window.localStorage.setItem(
        FOOD_DIARY_STORAGE_KEY,
        JSON.stringify(entriesByDate)
      );
    } catch {
      // Ignore quota errors
    }
  }, [entriesByDate, hydratedDiary]);

  const activeDayKey = useMemo(
    () => getDayStorageKey(baseDate, selectedDayOffset),
    [baseDate, selectedDayOffset]
  );

  const entriesByMeal = useMemo(() => {
    if (entriesByDate[activeDayKey]) return entriesByDate[activeDayKey];
    return selectedDayOffset === 0 ? buildInitialDiary() : emptyDayMeals();
  }, [activeDayKey, entriesByDate, selectedDayOffset]);

  const handleTurnToMeal = (nextMeal: MealSlot) => {
    if (nextMeal === activeMeal) return;
    const prevIdx = MEAL_ORDER.indexOf(activeMeal);
    const nextIdx = MEAL_ORDER.indexOf(nextMeal);
    setFlipDirection(nextIdx >= prevIdx ? "next" : "prev");
    setFlipKey((k) => k + 1);
    setActiveMeal(nextMeal);
  };

  const handleAddToDiary = ({
    meal,
    food,
    unitFa,
    count,
    grams,
    sourceMethod,
  }: {
    meal: MealSlot;
    food: FoodCatalogItem;
    unitFa: string;
    count: number;
    grams: number;
    sourceMethod: "photo" | "voice" | "text";
  }) => {
    const uid = `${sourceMethod}-${food.id}-${Date.now()}`;
    const entry = createDiaryEntry(food, unitFa, count, grams, sourceMethod, uid);
    setEntriesByDate((prev) => {
      const dayMeals =
        prev[activeDayKey] ??
        (selectedDayOffset === 0 ? buildInitialDiary() : emptyDayMeals());
      return {
        ...prev,
        [activeDayKey]: {
          ...dayMeals,
          [meal]: [...(dayMeals[meal] ?? []), entry],
        },
      };
    });
    handleTurnToMeal(meal);
  };

  const handleUpdateDiaryEntry = (
    meal: MealSlot,
    uid: string,
    nextCount: number,
    nextGrams: number
  ) => {
    setEntriesByDate((prev) => {
      const dayMeals =
        prev[activeDayKey] ??
        (selectedDayOffset === 0 ? buildInitialDiary() : emptyDayMeals());
      return {
        ...prev,
        [activeDayKey]: {
          ...dayMeals,
          [meal]: (dayMeals[meal] ?? []).map((item) => {
            if (item.uid !== uid) return item;
            const catalogFood = getFoodById(item.foodId);
            const totals = recomputeFoodTotals(catalogFood.per100g, nextGrams);
            return {
              ...item,
              count: nextCount,
              grams: nextGrams,
              kcal: totals.kcal,
              protein_g: totals.protein_g,
              carb_g: totals.carb_g,
              fat_g: totals.fat_g,
              fiber_g: totals.fiber_g,
            };
          }),
        },
      };
    });
  };

  const handleRemoveDiaryEntry = (meal: MealSlot, uid: string) => {
    setEntriesByDate((prev) => {
      const dayMeals =
        prev[activeDayKey] ??
        (selectedDayOffset === 0 ? buildInitialDiary() : emptyDayMeals());
      return {
        ...prev,
        [activeDayKey]: {
          ...dayMeals,
          [meal]: (dayMeals[meal] ?? []).filter((item) => item.uid !== uid),
        },
      };
    });
  };

  // ── Voice Mode State ───────────────────────────────────────────────────
  const [voiceSampleIdx, setVoiceSampleIdx] = useState(0);
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceSaved, setVoiceSaved] = useState(false);
  const activeVoiceSample = SPOKEN_SAMPLES[voiceSampleIdx];
  const voiceFood = getFoodById(activeVoiceSample.foodId);
  const [voiceUnitFa, setVoiceUnitFa] = useState(activeVoiceSample.unitFa);
  const [voiceCount, setVoiceCount] = useState(activeVoiceSample.count);
  const [voiceGrams, setVoiceGrams] = useState(activeVoiceSample.grams);
  const [voiceManualGrams, setVoiceManualGrams] = useState<number | null>(null);
  const [voiceMeal, setVoiceMeal] = useState<MealSlot>(activeVoiceSample.meal);

  const handleSelectVoiceSample = (idx: number) => {
    const sample = SPOKEN_SAMPLES[idx];
    setVoiceSampleIdx(idx);
    setVoiceUnitFa(sample.unitFa);
    setVoiceCount(sample.count);
    setVoiceGrams(sample.grams);
    setVoiceManualGrams(null);
    setVoiceMeal(sample.meal);
    setVoiceSaved(false);
  };

  const handleTriggerVoiceDemo = () => {
    if (voiceListening) {
      setVoiceListening(false);
      return;
    }
    setVoiceSaved(false);
    setVoiceListening(true);
    window.setTimeout(() => setVoiceListening(false), 2200);
  };

  // ── Text Mode State (no ×1.5 / ×2 multiplication labels) ───────────────
  const [textQuery, setTextQuery] = useState("");
  const [textFoodId, setTextFoodId] = useState(FOOD_CATALOG[0].id);
  const textFood = getFoodById(textFoodId);
  const [textUnitFa, setTextUnitFa] = useState(textFood.units[0].unitFa);
  const [textCount, setTextCount] = useState(textFood.units[0].quickCounts[2] ?? 8);
  const [textGrams, setTextGrams] = useState(
    Math.round((textFood.units[0].quickCounts[2] ?? 8) * textFood.units[0].gramsPerUnit)
  );
  const [textManualGrams, setTextManualGrams] = useState<number | null>(null);
  const [textMeal, setTextMeal] = useState<MealSlot>(textFood.defaultMeal);
  const [textSaved, setTextSaved] = useState(false);

  const filteredCatalog = useMemo(() => {
    const q = textQuery.trim();
    if (!q) return FOOD_CATALOG.slice(0, 6);
    const matched = FOOD_CATALOG.filter((f) => f.nameFa.includes(q));
    return matched.length > 0 ? matched : FOOD_CATALOG.slice(0, 6);
  }, [textQuery]);

  const handleSelectTextFood = (food: FoodCatalogItem, override?: { unitFa: string; count: number; grams: number; meal: MealSlot }) => {
    const u = food.units[0];
    const c = u.quickCounts[0] ?? 1;
    setTextFoodId(food.id);
    setTextUnitFa(override ? override.unitFa : u.unitFa);
    setTextCount(override ? override.count : c);
    setTextGrams(override ? override.grams : Math.round(c * u.gramsPerUnit));
    setTextManualGrams(null);
    setTextMeal(override ? override.meal : food.defaultMeal);
    setTextSaved(false);
  };

  const voicePreviewTotals = recomputeFoodTotals(voiceFood.per100g, voiceGrams);
  const textPreviewTotals = recomputeFoodTotals(textFood.per100g, textGrams);

  return (
    <section
      id="dish-roster"
      aria-label="ثبت غذا با عکس، صدا و نوشتن"
      className="scroll-mt-24 border-b pb-10 pt-14 sm:pb-12 sm:pt-20 lg:pb-14 lg:pt-22"
      style={{ borderColor: "var(--hairline)" }}
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* ── SECTION HEADER + 3 ANIMATED CAPABILITY PHRASES ─────────────── */}
        <AnimatedContent distance={24} duration={560}>
          <div
            className="grid grid-cols-1 items-end gap-6 border-b pb-10 lg:grid-cols-12"
            style={{ borderColor: "var(--hairline)" }}
          >
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-amber-brand">
                <span>۰۲</span>
                <span className="h-px w-8 bg-[#FE8B03]/60" />
                <span>سه‌گانه ثبت وعده در نورا</span>
              </div>
              <h2 className="mt-3 font-persian text-3xl font-black leading-[1.24] text-ink-1 sm:text-4xl lg:text-[2.85rem]">
                <BlurText text="ثبت غذا، به ساده‌ترین شکل ممکن" delay={45} />
              </h2>
              <p className="mt-3 max-w-2xl font-persian text-sm leading-8 text-ink-2 sm:text-base">
                با عکس، صدا یا نوشتن؛ آنچه می‌خورید را ثبت کنید و تصویر دقیق‌تری از تغذیه
                روزانه‌تان داشته باشید.
              </p>
            </div>

            <div className="lg:col-span-6">
              <AnimatedPillars />
            </div>
          </div>
        </AnimatedContent>

        {/* ── ASYMMETRIC RTL COMPOSITION: ENLARGED DIARY (RIGHT, 7 COLS) + UNIFIED LOGGING TABS & CAMERA (LEFT, 5 COLS) ── */}
        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* FIRST IN RTL GRID (RIGHT ON DESKTOP — 7 cols): Enlarged 4-Page Interactive Food Diary */}
          <div className="order-2 space-y-4 lg:order-1 lg:col-span-7">
            <FoodDiaryBook
              activeMeal={activeMeal}
              flipDirection={flipDirection}
              flipKey={flipKey}
              entriesByMeal={entriesByMeal}
              selectedDayOffset={selectedDayOffset}
              onSelectDayOffset={setSelectedDayOffset}
              onSelectMeal={handleTurnToMeal}
              onUpdateEntryGrams={handleUpdateDiaryEntry}
              onRemoveEntry={handleRemoveDiaryEntry}
              onJumpToSpreads={onJumpToSpreads}
            />

            {/* Enlarged Medium-Gray Diary Explanatory Sentence */}
            <p className="pt-1 font-persian text-base font-black leading-snug text-[#77716D] sm:text-lg lg:text-[1.35rem] [[data-theme='dark']_&]:text-[#B0A49B]">
              با ثبت هر غذا، صفحه‌ی همان وعده در دفترچه تغذیه به‌روز می‌شود
            </p>
          </div>

          {/* SECOND IN RTL GRID (LEFT ON DESKTOP — 5 cols): Unified 3 Logging Tabs + Immediate Camera / Voice / Text Workbench */}
          <div className="order-1 lg:order-2 lg:col-span-5">
            <div
              role="tablist"
              aria-label="روش‌های ثبت غذا در نورا"
              className="grid w-full grid-cols-3 rounded-full border p-1.5"
              style={{
                background: "var(--surface-inset)",
                borderColor: "var(--hairline)",
              }}
            >
              {[
                { id: "photo" as LogMode, label: "ثبت با عکس", icon: Camera },
                { id: "voice" as LogMode, label: "ثبت با صدا", icon: Mic },
                { id: "text" as LogMode, label: "ثبت با نوشتن", icon: Keyboard },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(tab.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-full px-2.5 py-2.5 text-xs font-black transition-all duration-300 sm:px-3 sm:text-[13px] ${
                      active
                        ? "bg-[#FE8B03] text-[#1D1A18] shadow-sm"
                        : "text-ink-2 hover:text-ink-1"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Selected Mode Interface Directly Underneath the 3 Tabs */}
            <div className="mt-4">
            {/* MODE A: CAMERA VIEWFINDER */}
            {mode === "photo" && (
              <div key="mode-photo" className="rb-list-item">
                <CameraCaptureStage onAddToDiary={handleAddToDiary} />
              </div>
            )}

            {/* MODE B: VOICE LOGGING + FOOD-SPECIFIC UNITS */}
            {mode === "voice" && (
              <div
                key="mode-voice"
                className="rb-list-item space-y-5 rounded-[2rem] border p-5 sm:p-7"
                style={{
                  background: "var(--surface-card-solid)",
                  borderColor: "var(--hairline-strong)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="inline-flex items-center gap-1.5 text-amber-brand">
                    <Volume2 className="h-4 w-4" />
                    ثبت گفتاری فارسی (fa-IR)
                  </span>
                  <span className="rounded-full bg-ink-1/[0.06] px-3 py-1 text-[11px] font-bold text-ink-3">
                    شبیه‌ساز گفتار • بدون درخواست دسترسی میکروفون
                  </span>
                </div>

                {/* Microphone Button + Waveform + Transcript */}
                <div
                  className="flex flex-col items-center gap-4 rounded-[1.5rem] border p-5 text-center"
                  style={{
                    background: "var(--surface-inset)",
                    borderColor: "var(--hairline)",
                  }}
                >
                  <Magnet magnetStrength={0.22}>
                    <button
                      type="button"
                      onClick={handleTriggerVoiceDemo}
                      aria-label={voiceListening ? "توقف شبیه‌سازی صدا" : "شروع شبیه‌سازی گفتار"}
                      className={`relative flex h-18 w-18 items-center justify-center rounded-full border p-4 transition-all duration-300 ${
                        voiceListening
                          ? "scale-105 border-[#FE8B03] bg-[#FE8B03] text-[#1D1A18] shadow-[0_0_28px_rgba(254,139,3,0.45)]"
                          : "border-[#FE8B03]/50 bg-white text-[#FE8B03] hover:border-[#FE8B03] dark:bg-[#1D1A18]"
                      }`}
                    >
                      <Mic className="h-6 w-6" />
                    </button>
                  </Magnet>

                  <div className="flex h-10 items-center justify-center gap-1.5" aria-hidden="true">
                    {VOICE_WAVE_HEIGHTS.map((h, i) => (
                      <span
                        key={i}
                        className={`w-1.5 rounded-full transition-all duration-300 ${
                          voiceListening ? "animate-voice-bar bg-[#FE8B03]" : "bg-[#FE8B03]/35"
                        }`}
                        style={{
                          height: `${voiceListening ? h : Math.max(18, Math.round(h * 0.4))}%`,
                          animationDelay: `${i * 75}ms`,
                        }}
                      />
                    ))}
                  </div>

                  <div
                    className="w-full rounded-2xl border p-3.5 text-right"
                    style={{
                      background: "var(--surface-card-solid)",
                      borderColor: "var(--hairline)",
                    }}
                  >
                    <div className="text-[11px] font-bold text-ink-4">
                      {voiceListening ? "در حال تبدیل گفتار به خوراکی..." : "جمله‌ی گفتاری نمونه:"}
                    </div>
                    <div className="mt-1 min-h-[1.75rem] text-sm font-black text-ink-1">
                      «
                      <TextType
                        key={`voice-${voiceSampleIdx}-${voiceListening ? "on" : "off"}`}
                        phrases={[activeVoiceSample.transcript]}
                        typingSpeed={34}
                      />
                      »
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-center gap-1.5">
                    {SPOKEN_SAMPLES.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelectVoiceSample(idx)}
                        className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                          voiceSampleIdx === idx
                            ? "bg-[#0D424D] text-white"
                            : "bg-ink-1/[0.06] text-ink-2 hover:bg-ink-1/[0.1]"
                        }`}
                      >
                        {s.transcript}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Food-Specific Unit Picker + Meal Add */}
                <UnitQuantityPicker
                  food={voiceFood}
                  selectedUnitFa={voiceUnitFa}
                  count={voiceCount}
                  manualGrams={voiceManualGrams}
                  onSelectUnit={(u, defaultCount, g) => {
                    setVoiceUnitFa(u);
                    setVoiceCount(defaultCount);
                    setVoiceGrams(g);
                    setVoiceManualGrams(u === "گرم" ? g : null);
                    setVoiceSaved(false);
                  }}
                  onChangeCount={(c, g) => {
                    setVoiceCount(c);
                    setVoiceGrams(g);
                    setVoiceSaved(false);
                  }}
                  onChangeManualGrams={(g) => {
                    setVoiceManualGrams(g);
                    setVoiceGrams(g);
                    setVoiceSaved(false);
                  }}
                />

                <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4" style={{ borderColor: "var(--hairline)" }}>
                  <div className="text-xs font-black text-amber-brand">
                    {faNum(voicePreviewTotals.kcal)} کالری • پ {faNum(voicePreviewTotals.protein_g)}گ • ک{" "}
                    {faNum(voicePreviewTotals.carb_g)}گ • چ {faNum(voicePreviewTotals.fat_g)}گ
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex gap-1">
                      {MEAL_ORDER.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => {
                            setVoiceMeal(slot);
                            setVoiceSaved(false);
                          }}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                            voiceMeal === slot
                              ? "bg-[#0D424D] text-white"
                              : "bg-ink-1/[0.06] text-ink-3"
                          }`}
                        >
                          {MEAL_LABELS[slot]}
                        </button>
                      ))}
                    </div>

                    <ClickSpark sparkColor="#FE8B03" sparkCount={8}>
                      <button
                        type="button"
                        onClick={() => {
                          handleAddToDiary({
                            meal: voiceMeal,
                            food: voiceFood,
                            unitFa: voiceUnitFa,
                            count: voiceUnitFa === "گرم" ? voiceGrams : voiceCount,
                            grams: voiceGrams,
                            sourceMethod: "voice",
                          });
                          setVoiceSaved(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#FE8B03] px-4 py-2 text-xs font-black text-[#1D1A18]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>
                          {voiceSaved
                            ? `به ${MEAL_LABELS[voiceMeal]} اضافه شد`
                            : `افزودن به ${MEAL_LABELS[voiceMeal]}`}
                        </span>
                      </button>
                    </ClickSpark>
                  </div>
                </div>
              </div>
            )}

            {/* MODE C: TEXT LOGGING (NATURAL PERSIAN UNITS, ZERO MULTIPLICATION NOTATION) */}
            {mode === "text" && (
              <div
                key="mode-text"
                className="rb-list-item space-y-5 rounded-[2rem] border p-5 sm:p-7"
                style={{
                  background: "var(--surface-card-solid)",
                  borderColor: "var(--hairline-strong)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="inline-flex items-center gap-1.5 text-teal-brand">
                    <Keyboard className="h-4 w-4" />
                    جستجو و ثبت با واحدهای طبیعی ایرانی
                  </span>
                  <span className="text-[11px] font-bold text-ink-4">
                    مقادیر از جدول غذایی نورا
                  </span>
                </div>

                {/* Natural Persian Search */}
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-4"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={textQuery}
                    onChange={(e) => {
                      setTextQuery(e.target.value);
                      setTextSaved(false);
                    }}
                    placeholder="نام غذا را بنویسید؛ مثلاً برنج، نان سنگک، تخم‌مرغ، آش رشته..."
                    aria-label="جستجوی نام غذا"
                    className="w-full rounded-2xl border py-3.5 pl-4 pr-11 text-sm font-bold text-ink-1 outline-none transition focus:border-[#FE8B03]"
                    style={{
                      background: "var(--surface-inset)",
                      borderColor: "var(--hairline)",
                    }}
                  />
                </div>

                {/* Quick Natural Phrases (e.g. ۲ قاشق برنج / ۱ تکه نان سنگک) */}
                <div>
                  <div className="mb-1.5 text-[11px] font-bold text-ink-4">
                    نمونه‌های پرکاربرد:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {TEXT_QUICK_PHRASES.map((phrase) => {
                      const f = getFoodById(phrase.foodId);
                      const active =
                        textFoodId === phrase.foodId &&
                        textUnitFa === phrase.unitFa &&
                        textCount === phrase.count;
                      return (
                        <button
                          key={phrase.label}
                          type="button"
                          onClick={() =>
                            handleSelectTextFood(f, {
                              unitFa: phrase.unitFa,
                              count: phrase.count,
                              grams: phrase.grams,
                              meal: phrase.meal,
                            })
                          }
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                            active
                              ? "border-[#FE8B03] bg-[#FE8B03]/12 text-ink-1"
                              : "border-transparent bg-ink-1/[0.05] text-ink-2 hover:bg-ink-1/[0.09]"
                          }`}
                        >
                          {phrase.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Matching Food Selector */}
                <div className="flex flex-wrap gap-1.5">
                  {filteredCatalog.map((item) => {
                    const selected = item.id === textFoodId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectTextFood(item)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                          selected
                            ? "border-[#0D424D] bg-[#0D424D] text-white"
                            : "border-transparent bg-ink-1/[0.04] text-ink-2 hover:bg-ink-1/[0.08]"
                        }`}
                      >
                        {item.nameFa}
                      </button>
                    );
                  })}
                </div>

                {/* Food-Specific Unit Selector */}
                <UnitQuantityPicker
                  food={textFood}
                  selectedUnitFa={textUnitFa}
                  count={textCount}
                  manualGrams={textManualGrams}
                  onSelectUnit={(u, defaultCount, g) => {
                    setTextUnitFa(u);
                    setTextCount(defaultCount);
                    setTextGrams(g);
                    setTextManualGrams(u === "گرم" ? g : null);
                    setTextSaved(false);
                  }}
                  onChangeCount={(c, g) => {
                    setTextCount(c);
                    setTextGrams(g);
                    setTextSaved(false);
                  }}
                  onChangeManualGrams={(g) => {
                    setTextManualGrams(g);
                    setTextGrams(g);
                    setTextSaved(false);
                  }}
                />

                <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4" style={{ borderColor: "var(--hairline)" }}>
                  <div className="text-xs font-black text-amber-brand">
                    {textUnitFa === "گرم"
                      ? `${faNum(textGrams)} گرم ${textFood.nameFa}`
                      : `${faNum(textCount)} ${textUnitFa} ${textFood.nameFa}`}{" "}
                    • {faNum(textPreviewTotals.kcal)} کالری
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex gap-1">
                      {MEAL_ORDER.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => {
                            setTextMeal(slot);
                            setTextSaved(false);
                          }}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                            textMeal === slot
                              ? "bg-[#0D424D] text-white"
                              : "bg-ink-1/[0.06] text-ink-3"
                          }`}
                        >
                          {MEAL_LABELS[slot]}
                        </button>
                      ))}
                    </div>

                    <ClickSpark sparkColor="#FE8B03" sparkCount={8}>
                      <button
                        type="button"
                        onClick={() => {
                          handleAddToDiary({
                            meal: textMeal,
                            food: textFood,
                            unitFa: textUnitFa,
                            count: textUnitFa === "گرم" ? textGrams : textCount,
                            grams: textGrams,
                            sourceMethod: "text",
                          });
                          setTextSaved(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#FE8B03] px-4 py-2 text-xs font-black text-[#1D1A18]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>
                          {textSaved
                            ? `به ${MEAL_LABELS[textMeal]} اضافه شد`
                            : `افزودن به ${MEAL_LABELS[textMeal]}`}
                        </span>
                      </button>
                    </ClickSpark>
                  </div>
                </div>
              </div>
            )}

            {/* ── COMPACT PHOTO & VOICE GUIDANCE AREA (DIRECTLY BELOW FRAME) ── */}
            <AnimatedContent distance={16} duration={480}>
              <div
                className="mt-5 grid grid-cols-1 gap-5 border-t pt-5 sm:grid-cols-12 sm:gap-6"
                style={{ borderColor: "var(--hairline)" }}
                aria-label="راهنمای ثبت عکس و صدای غذا"
              >
                {/* Photo Guidance */}
                <div className="flex items-start gap-3 sm:col-span-7">
                  <span
                    className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#FE8B03]"
                    style={{ background: "rgba(254, 139, 3, 0.1)" }}
                    aria-hidden="true"
                  >
                    <Camera className="h-3.5 w-3.5" />
                  </span>
                  <div className="space-y-1.5">
                    <div className="text-xs font-black text-ink-1">راهنمای عکس غذا</div>
                    <ul className="flex flex-col gap-1 text-xs font-medium leading-6 text-ink-2 sm:flex-row sm:flex-wrap sm:gap-x-4 sm:gap-y-1">
                      <li>نور کافی باشد.</li>
                      <li>تمام غذا داخل کادر باشد.</li>
                      <li>ترجیحاً از بالا عکس بگیرید.</li>
                    </ul>
                  </div>
                </div>

                {/* Voice Guidance */}
                <div
                  className="flex items-start gap-3 border-t pt-4 sm:col-span-5 sm:border-r sm:border-t-0 sm:pr-5 sm:pt-0"
                  style={{ borderColor: "var(--hairline)" }}
                >
                  <span
                    className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#FE8B03]"
                    style={{ background: "rgba(254, 139, 3, 0.1)" }}
                    aria-hidden="true"
                  >
                    <Mic className="h-3.5 w-3.5" />
                  </span>
                  <div className="space-y-1.5">
                    <div className="text-xs font-black text-ink-1">راهنمای ضبط صدا</div>
                    <p className="text-xs font-medium leading-6 text-ink-2">
                      در محیطی آرام صدای خود را ضبط کنید.
                    </p>
                  </div>
                </div>
              </div>
            </AnimatedContent>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
