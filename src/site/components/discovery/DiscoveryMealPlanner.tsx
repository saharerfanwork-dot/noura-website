"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  ChefHat,
  Clock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { AnimatedContent } from "../../../components/reactbits/AnimatedContent";
import { ClickSpark } from "../../../components/reactbits/ClickSpark";
import { Magnet } from "../../../components/reactbits/Magnet";
import { SpotlightCard } from "../../../components/reactbits/SpotlightCard";
import { faNum } from "../../../lib/format";
import {
  DISCOVERY_EXCLUSIONS,
  ExclusionId,
  PANTRY_INGREDIENTS,
  RankedRecipeResult,
  rankDiscoveryRecipes,
} from "./discoveryData";

const TIME_OPTIONS: { id: string; labelFa: string; maxMinutes: number | null }[] = [
  { id: "20", labelFa: "۲۰ دقیقه", maxMinutes: 20 },
  { id: "30", labelFa: "۳۰ دقیقه", maxMinutes: 30 },
  { id: "60", labelFa: "۱ ساعت", maxMinutes: 60 },
  { id: "any", labelFa: "محدودیتی ندارم", maxMinutes: null },
];

const SERVING_PRESETS = [1, 2, 3, 4, 5, 6] as const;

export const DiscoveryMealPlanner: React.FC = () => {
  // Stage 1: Multi-select available ingredients
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([
    "فیله مرغ",
    "قارچ",
    "پیاز",
  ]);
  const [showSafetyPrefs, setShowSafetyPrefs] = useState(false);
  const [exclusions, setExclusions] = useState<ExclusionId[]>([]);

  // Stage 2: Number of people (default: 2)
  const [servings, setServings] = useState<number>(2);
  const [customServingsMode, setCustomServingsMode] = useState(false);
  const [customServingsInput, setCustomServingsInput] = useState("8");

  // Stage 3: Cooking time (default: 30 min)
  const [selectedTimeId, setSelectedTimeId] = useState<string>("30");

  // Stage 4: Generated results & active recipe detail modal
  const [hasGenerated, setHasGenerated] = useState(true);
  const [generationKey, setGenerationKey] = useState(0);
  const [openRecipeId, setOpenRecipeId] = useState<string | null>(null);

  const activeTime =
    TIME_OPTIONS.find((t) => t.id === selectedTimeId) ?? TIME_OPTIONS[1];

  const effectiveServings = useMemo(() => {
    if (!customServingsMode) return servings;
    const parsed = Number(customServingsInput);
    if (!Number.isFinite(parsed)) return 7;
    return Math.max(7, Math.min(20, Math.round(parsed)));
  }, [customServingsInput, customServingsMode, servings]);

  const results: RankedRecipeResult[] = useMemo(() => {
    if (!hasGenerated) return [];
    return rankDiscoveryRecipes({
      selectedIngredients,
      maxMinutes: activeTime.maxMinutes,
      exclusions,
    }).slice(0, 3);
  }, [activeTime.maxMinutes, exclusions, hasGenerated, selectedIngredients]);

  const openResult = useMemo(
    () => results.find((r) => r.recipe.id === openRecipeId) ?? null,
    [openRecipeId, results]
  );

  const toggleIngredient = (ing: string) => {
    setSelectedIngredients((prev) =>
      prev.includes(ing) ? prev.filter((item) => item !== ing) : [...prev, ing]
    );
  };

  const toggleExclusion = (id: ExclusionId) => {
    setExclusions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGenerate = () => {
    setHasGenerated(true);
    setGenerationKey((k) => k + 1);
    setOpenRecipeId(null);
  };

  return (
    <div className="space-y-10">
      {/* ── 3-STAGE EDITORIAL SELECTION PANEL ──────────────────────────── */}
      <div
        className="rounded-[2rem] border p-5 sm:p-8"
        style={{
          background: "var(--surface-card-solid)",
          borderColor: "var(--hairline-strong)",
        }}
      >
        <div className="space-y-8">
          {/* STAGE 1: AVAILABLE INGREDIENTS */}
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h4 className="font-persian text-lg font-black text-ink-1 sm:text-xl">
                  چه موادی در دسترس دارید؟
                </h4>
                <p className="mt-1 text-xs font-medium text-ink-3 sm:text-sm">
                  مواد غذایی موجود در آشپزخانه را انتخاب کنید.
                </p>
              </div>

              <div className="flex items-center gap-3">
                {selectedIngredients.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedIngredients([])}
                    className="inline-flex items-center gap-1 text-xs font-bold text-ink-3 transition hover:text-[#FE8B03]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>پاک کردن همه ({faNum(selectedIngredients.length)})</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowSafetyPrefs((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold text-teal-brand transition hover:border-teal-brand"
                  style={{ borderColor: "var(--hairline-strong)" }}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>
                    محدودیت‌های غذایی
                    {exclusions.length > 0 ? ` (${faNum(exclusions.length)})` : ""}
                  </span>
                </button>
              </div>
            </div>

            {/* Optional Safety / Dietary Exclusions compatible with Noura UserProfile */}
            {showSafetyPrefs && (
              <div
                className="mt-3 rounded-2xl border p-3.5"
                style={{
                  background: "var(--surface-inset)",
                  borderColor: "var(--hairline)",
                }}
              >
                <div className="mb-2 text-[11px] font-bold text-ink-2">
                  پرهیزهای قطعی شما (هرگز در پیشنهادها گنجانده نمی‌شود؛ این پیشنهادها جایگزین
                  توصیه‌ی پزشکی نیستند):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {DISCOVERY_EXCLUSIONS.map((ex) => {
                    const active = exclusions.includes(ex.id);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => toggleExclusion(ex.id)}
                        className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                          active
                            ? "border-[#0D424D] bg-[#0D424D] text-white"
                            : "border-transparent bg-white/70 text-ink-2 hover:bg-white dark:bg-black/25"
                        }`}
                      >
                        {ex.labelFa}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Compact Multi-Select Ingredient Chips */}
            <div className="mt-4 flex flex-wrap gap-2">
              {PANTRY_INGREDIENTS.map((ing) => {
                const selected = selectedIngredients.includes(ing);
                return (
                  <button
                    key={ing}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleIngredient(ing)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-extrabold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#FE8B03]/50 sm:text-[13px] ${
                      selected
                        ? "border-[#FE8B03] bg-[#FE8B03] text-[#1D1A18] shadow-sm"
                        : "border-[var(--hairline-strong)] bg-transparent text-ink-2 hover:border-[#FE8B03]/70 hover:text-ink-1"
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                    <span>{ing}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STAGES 2 & 3: SERVINGS + COOKING TIME SIDE-BY-SIDE ON DESKTOP */}
          <div
            className="grid grid-cols-1 gap-8 border-t pt-7 lg:grid-cols-12"
            style={{ borderColor: "var(--hairline)" }}
          >
            {/* STAGE 2: NUMBER OF PEOPLE */}
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#FE8B03]" aria-hidden="true" />
                <h4 className="font-persian text-base font-black text-ink-1 sm:text-lg">
                  برای چند نفر آشپزی می‌کنید؟
                </h4>
              </div>

              <div className="mt-3.5 flex flex-wrap gap-2">
                {SERVING_PRESETS.map((num) => {
                  const active = !customServingsMode && servings === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setCustomServingsMode(false);
                        setServings(num);
                      }}
                      className={`rounded-full border px-3.5 py-2 text-xs font-extrabold transition ${
                        active
                          ? "border-[#0D424D] bg-[#0D424D] text-white"
                          : "border-[var(--hairline-strong)] bg-transparent text-ink-2 hover:border-[#0D424D]"
                      }`}
                    >
                      {faNum(num)} نفر
                    </button>
                  );
                })}

                <button
                  type="button"
                  aria-pressed={customServingsMode}
                  onClick={() => setCustomServingsMode(true)}
                  className={`rounded-full border px-3.5 py-2 text-xs font-extrabold transition ${
                    customServingsMode
                      ? "border-[#0D424D] bg-[#0D424D] text-white"
                      : "border-[var(--hairline-strong)] bg-transparent text-ink-2 hover:border-[#0D424D]"
                  }`}
                >
                  بیشتر
                </button>
              </div>

              {customServingsMode && (
                <div className="mt-3 flex items-center gap-2.5">
                  <label
                    htmlFor="custom-servings-input"
                    className="text-xs font-bold text-ink-3"
                  >
                    تعداد نفرات دلخواه (۷ تا ۲۰):
                  </label>
                  <input
                    id="custom-servings-input"
                    type="number"
                    min={7}
                    max={20}
                    value={customServingsInput}
                    onChange={(e) => setCustomServingsInput(e.target.value)}
                    className="w-20 rounded-xl border bg-transparent px-3 py-1.5 text-center text-xs font-black tabular-nums text-ink-1 outline-none focus:border-[#FE8B03]"
                    style={{ borderColor: "var(--hairline-strong)" }}
                  />
                  <span className="text-xs font-bold text-ink-3">نفر</span>
                </div>
              )}
            </div>

            {/* STAGE 3: AVAILABLE COOKING TIME */}
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#FE8B03]" aria-hidden="true" />
                <h4 className="font-persian text-base font-black text-ink-1 sm:text-lg">
                  چقدر برای آشپزی زمان دارید؟
                </h4>
              </div>

              <div className="mt-3.5 flex flex-wrap gap-2">
                {TIME_OPTIONS.map((opt) => {
                  const active = selectedTimeId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedTimeId(opt.id)}
                      className={`rounded-full border px-4 py-2 text-xs font-extrabold transition ${
                        active
                          ? "border-[#FE8B03] bg-[#FE8B03] text-[#1D1A18]"
                          : "border-[var(--hairline-strong)] bg-transparent text-ink-2 hover:border-[#FE8B03]"
                      }`}
                    >
                      {opt.labelFa}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* STAGE 4: GENERATE SUGGESTIONS CTA */}
          <div
            className="flex flex-wrap items-center justify-between gap-4 border-t pt-6"
            style={{ borderColor: "var(--hairline)" }}
          >
            <div className="text-xs font-bold text-ink-3">
              مقیاس‌گذاری خودکار مواد برای{" "}
              <span className="font-black text-ink-1">{faNum(effectiveServings)} نفر</span> • سقف
              زمان:{" "}
              <span className="font-black text-ink-1">{activeTime.labelFa}</span>
            </div>

            <Magnet magnetStrength={0.18}>
              <ClickSpark sparkColor="#FE8B03" sparkCount={8}>
                <button
                  type="button"
                  onClick={handleGenerate}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FE8B03] px-7 py-3 font-persian text-sm font-black text-[#1D1A18] shadow-sm transition hover:opacity-95"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>پیشنهاد غذا</span>
                </button>
              </ClickSpark>
            </Magnet>
          </div>
        </div>
      </div>

      {/* ── EDITORIAL RECIPE RESULTS AREA ──────────────────────────────── */}
      <div key={generationKey} className="rb-list-item">
        {results.length === 0 ? (
          <div
            className="rounded-[1.75rem] border border-dashed p-8 text-center"
            style={{ borderColor: "var(--hairline-strong)" }}
          >
            <p className="text-sm font-black text-ink-1">
              با ترکیب مواد، محدودیت‌های غذایی و زمان انتخابی شما دستورپختی پیدا نشد.
            </p>
            <p className="mt-2 text-xs font-medium text-ink-3">
              پیشنهاد می‌کنیم زمان آشپزی را بیشتر کنید (مثلاً «۱ ساعت» یا «محدودیتی ندارم») یا
              یک یا دو ماده‌ی دیگر را انتخاب نمایید.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Top Featured Editorial Match */}
            {(() => {
              const top = results[0];
              const servingFactor = top.recipe.servingGrams / 100;
              const perServingKcal = Math.round(top.recipe.per100g.kcal * servingFactor);
              const perServingProtein = Number(
                (top.recipe.per100g.protein_g * servingFactor).toFixed(1)
              );

              return (
                <AnimatedContent distance={18} duration={460}>
                  <SpotlightCard className="noura-solid-card overflow-hidden rounded-[2rem] border">
                    <div className="grid grid-cols-1 lg:grid-cols-12">
                      {/* Visual Column */}
                      <div
                        className="flex flex-col items-center justify-center p-6 lg:col-span-4"
                        style={{ background: "var(--surface-inset)" }}
                      >
                        <img
                          src={top.recipe.image}
                          alt={top.recipe.nameFa}
                          className="h-36 w-36 object-contain drop-shadow-md sm:h-44 sm:w-44"
                        />
                        <div className="mt-3 flex flex-wrap justify-center gap-2 text-[11px] font-bold text-ink-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1 dark:bg-black/30">
                            <Clock className="h-3 w-3 text-[#FE8B03]" />
                            {faNum(top.recipe.prepMinutes)} دقیقه
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1 dark:bg-black/30">
                            <Users className="h-3 w-3 text-teal-brand" />
                            برای {faNum(effectiveServings)} نفر
                          </span>
                        </div>
                      </div>

                      {/* Details Column */}
                      <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                            <span className="text-amber-brand">بهترین تطابق با مواد شما</span>
                            <span className="text-ink-4">{top.recipe.nutritionSourceFa}</span>
                          </div>

                          <h4 className="mt-2 font-persian text-2xl font-black text-ink-1 sm:text-3xl">
                            {top.recipe.nameFa}
                          </h4>

                          {/* Matched vs Missing Ingredients */}
                          <div className="mt-4 flex flex-wrap gap-2 text-xs">
                            {top.matched.map((m) => (
                              <span
                                key={m}
                                className="inline-flex items-center gap-1 rounded-full bg-teal-brand/12 px-3 py-1 font-extrabold text-teal-brand"
                              >
                                <Check className="h-3 w-3" />
                                {m} (موجود)
                              </span>
                            ))}
                            {top.missing.map((m) => (
                              <span
                                key={m}
                                className="rounded-full bg-ink-1/[0.06] px-3 py-1 font-bold text-ink-3"
                              >
                                کمبود: {m}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Nutrition Per Serving + View Recipe Action */}
                        <div
                          className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-5"
                          style={{ borderColor: "var(--hairline)" }}
                        >
                          <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
                            <div>
                              <span className="text-ink-3">هر پرس: </span>
                              <span className="text-base font-black text-amber-brand">
                                {faNum(perServingKcal)} کالری
                              </span>
                            </div>
                            <div>
                              <span className="text-ink-3">پروتئین: </span>
                              <span className="font-black text-macro-protein">
                                {faNum(perServingProtein)} گ
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setOpenRecipeId(top.recipe.id)}
                            className="inline-flex items-center gap-2 rounded-full bg-[#0D424D] px-5 py-2.5 text-xs font-black text-white transition hover:opacity-95"
                          >
                            <ChefHat className="h-4 w-4" />
                            <span>مشاهده دستور پخت</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                </AnimatedContent>
              );
            })()}

            {/* Secondary Ranked Suggestions (Editorial Strip, not identical giant cards) */}
            {results.length > 1 && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {results.slice(1).map((item) => {
                  const kcal = Math.round(
                    (item.recipe.per100g.kcal * item.recipe.servingGrams) / 100
                  );
                  return (
                    <div
                      key={item.recipe.id}
                      className="flex items-center justify-between gap-4 rounded-[1.5rem] border p-4 sm:p-5"
                      style={{
                        background: "var(--surface-card-solid)",
                        borderColor: "var(--hairline-strong)",
                      }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-base font-black text-ink-1">
                          {item.recipe.nameFa}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-bold text-ink-3">
                          <span>{faNum(item.recipe.prepMinutes)} دقیقه</span>
                          <span>•</span>
                          <span>{faNum(kcal)} کالری / پرس</span>
                          <span>•</span>
                          <span className="text-teal-brand">
                            {faNum(item.matched.length)} ماده موجود
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setOpenRecipeId(item.recipe.id)}
                        className="shrink-0 rounded-full border px-4 py-2 text-xs font-extrabold text-ink-1 transition hover:border-[#FE8B03] hover:text-[#FE8B03]"
                        style={{ borderColor: "var(--hairline-strong)" }}
                      >
                        مشاهده دستور پخت
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── SCALED RECIPE MODAL / DRAWER ───────────────────────────────── */}
      {openResult && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`دستور پخت ${openResult.recipe.nameFa}`}
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={() => setOpenRecipeId(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-[2rem] border p-6 shadow-2xl sm:p-7"
            style={{
              background: "var(--surface-card-solid)",
              borderColor: "var(--hairline-strong)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-start justify-between gap-3 border-b pb-4"
              style={{ borderColor: "var(--hairline)" }}
            >
              <div>
                <span className="text-xs font-extrabold text-amber-brand">
                  دستور پخت مقیاس‌گذاری‌شده برای {faNum(effectiveServings)} نفر
                </span>
                <h4 className="mt-1 font-persian text-xl font-black text-ink-1">
                  {openResult.recipe.nameFa}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setOpenRecipeId(null)}
                aria-label="بستن دستور پخت"
                className="flex h-9 w-9 items-center justify-center rounded-full border text-ink-2 hover:border-[#FE8B03]"
                style={{ borderColor: "var(--hairline-strong)" }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {/* Scaled Ingredients List */}
              <div>
                <div className="text-xs font-black text-teal-brand">
                  مواد لازم (مقیاس‌شده برای {faNum(effectiveServings)} نفر):
                </div>
                <div className="mt-2 divide-y" style={{ borderColor: "var(--hairline)" }}>
                  {openResult.recipe.ingredients.map((ing) => {
                    const totalG = Math.round(ing.gramsPerServing * effectiveServings);
                    const isAvailable = openResult.matched.includes(ing.nameFa);
                    return (
                      <div
                        key={ing.nameFa}
                        className="flex items-center justify-between py-2 text-xs"
                        style={{ borderColor: "var(--hairline)" }}
                      >
                        <span className="font-bold text-ink-1">
                          {ing.nameFa}{" "}
                          <span
                            className={`mr-1 text-[10.5px] ${
                              isAvailable ? "text-teal-brand" : "text-ink-4"
                            }`}
                          >
                            ({isAvailable ? "موجود" : "نیازمند تهیه"})
                          </span>
                        </span>
                        <span className="font-extrabold tabular-nums text-ink-2">
                          {faNum(totalG)} گرم
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Preparation Steps */}
              <div>
                <div className="text-xs font-black text-teal-brand">مراحل آماده‌سازی:</div>
                <ol className="mt-2 space-y-2 text-xs leading-6 text-ink-2">
                  {openResult.recipe.stepsFa.map((step, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="font-black text-[#FE8B03]">{faNum(i + 1)}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
