"use client";

import React, { useState } from "react";
import {
  Activity,
  Clock,
  Droplets,
  Flame,
  Lock,
  Moon,
  Sparkles,
  Trophy,
  Utensils,
} from "lucide-react";
import {
  ACTIVITY_WEEK_SAMPLE,
  CYCLE_PHASES,
  FASTING_PLANS,
  FASTING_STAGES,
  PANTRY_SUGGESTIONS,
  PERSIAN_DISHES,
  POINTS_SYSTEM,
  SLEEP_WEEK_SAMPLE,
} from "../../data/nouraData";
import { faNum } from "../../lib/format";
import { Dotted } from "./Dotted";

export const WellnessShowcases: React.FC = () => {
  const [mealFilter, setMealFilter] = useState<string>("lunch");
  const [pantryIdx, setPantryIdx] = useState(0);
  const [selectedNight, setSelectedNight] = useState(5); // Thu 8.1h
  const [selectedCycleIdx, setSelectedCycleIdx] = useState(0);
  const [fastPlanIdx, setFastPlanIdx] = useState(2); // 16:8
  const [fastHour, setFastHour] = useState(13);
  const [waterGlasses, setWaterGlasses] = useState(5);
  const [selectedActivityDay, setSelectedActivityDay] = useState(5);
  const [anonLeague, setAnonLeague] = useState(false);

  const activeDish =
    PERSIAN_DISHES.find((d) => d.mealSlot === mealFilter) ?? PERSIAN_DISHES[0];
  const night = SLEEP_WEEK_SAMPLE[selectedNight];
  const cyclePhase = CYCLE_PHASES[selectedCycleIdx];
  const fastPlan = FASTING_PLANS[fastPlanIdx];
  const fastRatio = Math.min(1, fastHour / fastPlan.fastH);
  const fastStage =
    [...FASTING_STAGES].reverse().find((s) => fastHour >= s.from) ?? FASTING_STAGES[0];
  const activeStepDay = ACTIVITY_WEEK_SAMPLE[selectedActivityDay];

  return (
    <div className="space-y-6">
      {/* ── SHOWCASE 1: FULL-BLEED SPLIT — PERSIAN CUISINE + "WHAT TO EAT?" ── */}
      <div className="noura-card overflow-hidden rounded-[2rem] p-5 sm:p-7">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Meal Slots & Glazed Dish Plate */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-brand/15 px-3 py-1 text-xs font-extrabold text-ink-1">
                  <Utensils className="h-3.5 w-3.5 text-amber-brand" />
                  بانک غذای بومی ایرانی
                </span>
                <span className="rounded-full bg-teal-brand px-2.5 py-0.5 text-[10.5px] font-extrabold text-white">
                  آماده در اپ
                </span>
              </div>
              <h3 className="mt-3 text-xl font-black text-ink-1 sm:text-2xl">
                شناخت دقیق غذاهای سفره‌ی روزمره‌ی ایرانی
              </h3>
              <p className="mt-1.5 text-xs leading-6 text-ink-3 sm:text-sm">
                برخلاف اپ‌های خارجی که برای قورمه‌سبزی، سنگک و کشک بادمجان تخمین نادقیق دارند، نورا
                بیش از ۲٬۲۰۰ غذای بومی و ۳٬۲۰۰ ماده‌ی اولیه را با واحدهای خانگی می‌شناسد.
              </p>

              {/* Meal Slot Selector */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {[
                  { id: "breakfast", label: "صبحانه" },
                  { id: "lunch", label: "ناهار" },
                  { id: "dinner", label: "شام" },
                  { id: "snack", label: "میان‌وعده" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMealFilter(m.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                      mealFilter === m.id
                        ? "bg-teal-brand text-white"
                        : "bg-ink-1/[0.05] text-ink-2 hover:bg-ink-1/[0.09]"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="noura-solid-card mt-5 flex flex-col items-center gap-4 rounded-[1.5rem] p-4 sm:flex-row"
              style={{ background: "var(--surface-page)" }}
            >
              <div
                className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full p-2.5"
                style={{
                  background:
                    "radial-gradient(circle, var(--surface-accent-strong), var(--surface-accent))",
                }}
              >
                <img
                  src={activeDish.image}
                  alt={activeDish.nameFa}
                  className="h-18 w-18 object-contain"
                />
              </div>
              <div className="min-w-0 flex-1 text-center sm:text-right">
                <div className="text-sm font-black text-ink-1">{activeDish.nameFa}</div>
                <div className="mt-0.5 text-xs text-ink-3">{activeDish.portionFa}</div>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs font-bold sm:justify-start">
                  <span className="font-black text-ink-1">{faNum(activeDish.kcal)} کالری</span>
                  <span className="text-macro-protein">پ {faNum(activeDish.protein)} گ</span>
                  <span style={{ color: "var(--macro-carb-ink)" }}>ک {faNum(activeDish.carbs)} گ</span>
                  <span className="text-macro-fat">چ {faNum(activeDish.fat)} گ</span>
                  <span className="text-wellness-sage">فیبر {faNum(activeDish.fiber)} گ</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Interactive "What Should I Eat?" Pantry Studio */}
          <div
            className="noura-solid-card flex flex-col justify-between rounded-[1.75rem] p-5 lg:col-span-6"
            style={{ background: "var(--surface-page)" }}
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-macro-protein/10 px-3 py-1 text-xs font-extrabold text-macro-protein">
                <Sparkles className="h-3.5 w-3.5" />
                دستیار هوشمند «چه بخورم؟»
              </span>
              <h4 className="mt-2.5 text-lg font-black text-ink-1">
                پیشنهاد وعده‌ی بعدی از مواد یخچال شما یا سفارش بیرون
              </h4>
              <p className="mt-1 text-xs leading-6 text-ink-3">
                یکی از ترکیب‌های زیر را انتخاب کنید تا نورا متناسب با کالری باقی‌مانده‌ی امروز و
                غذاهایی که نمی‌خورید، دستور مقیاس‌بندی‌شده پیشنهاد دهد:
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {PANTRY_SUGGESTIONS.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPantryIdx(idx)}
                    className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                      pantryIdx === idx
                        ? "border-amber-brand bg-amber-brand text-white"
                        : "border-transparent bg-ink-1/[0.05] text-ink-2 hover:bg-ink-1/[0.09]"
                    }`}
                  >
                    {item.ingredients.join(" + ")}
                  </button>
                ))}
              </div>
            </div>

            <div className="noura-solid-card mt-5 rounded-2xl p-4">
              <div className="flex items-center justify-between text-[11px] font-bold text-teal-brand">
                <span>پیشنهاد متناسب با هدف امروز شما</span>
                <span>آماده‌سازی: {PANTRY_SUGGESTIONS[pantryIdx].time}</span>
              </div>
              <div className="mt-1.5 text-base font-black text-ink-1">
                {PANTRY_SUGGESTIONS[pantryIdx].dish}
              </div>
              <p className="mt-1 text-xs text-ink-3">
                {PANTRY_SUGGESTIONS[pantryIdx].fitNote}
              </p>
              <div className="mt-3 text-xs font-extrabold text-ink-2">
                <Dotted
                  parts={[
                    `${faNum(PANTRY_SUGGESTIONS[pantryIdx].kcal)} کالری`,
                    `${faNum(PANTRY_SUGGESTIONS[pantryIdx].protein)} گرم پروتئین`,
                    `${faNum(PANTRY_SUGGESTIONS[pantryIdx].carbs)} گرم کربوهیدرات`,
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── SHOWCASE 2: ATMOSPHERIC NIGHT-SKY SLEEP + ROSE PRIVACY CYCLE ───── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Deep Indigo Night-Sky Sleep Panel (Matches Noura's real NightSky) */}
        <div
          className="relative overflow-hidden rounded-[2rem] border p-5 text-white sm:p-7 lg:col-span-6"
          style={{
            background: "linear-gradient(150deg, #171543 0%, #2B297A 58%, #1E245C 100%)",
            borderColor: "rgba(185, 184, 255, 0.22)",
          }}
        >
          {/* Decorative CSS twinkling stars */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {[
              { top: "14%", left: "16%", delay: "0s" },
              { top: "24%", left: "34%", delay: "0.9s" },
              { top: "10%", left: "62%", delay: "1.6s" },
              { top: "28%", left: "82%", delay: "0.4s" },
              { top: "18%", left: "48%", delay: "2.1s" },
            ].map((st, idx) => (
              <span
                key={idx}
                className="animate-twinkle absolute h-1.5 w-1.5 rounded-full bg-indigo-200"
                style={{ top: st.top, left: st.left, animationDelay: st.delay }}
              />
            ))}
          </div>

          <div className="relative z-10 flex h-full flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold text-indigo-100">
                  <Moon className="h-3.5 w-3.5" />
                  گزارش شبانه‌ی خواب
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/25 px-2.5 py-0.5 text-[10.5px] font-bold text-indigo-100">
                  <Lock className="h-3 w-3" />
                  فقط روی گوشی شما
                </span>
              </div>

              <h3 className="mt-3 text-xl font-black">
                خواب شبانه، بدهی خواب و فاصله‌ی شام تا خواب
              </h3>
              <p className="mt-1.5 text-xs leading-6 text-indigo-100/85">
                خواندن خودکار از Health Connect یا ثبت دستی با چرخه‌ی ۲۴ ساعته؛ تمایز روشن میان
                خواب اندازه‌گیری‌شده (پر) و ثبت دستی (توخالی). روی هر شب کلیک کنید:
              </p>
            </div>

            {/* Interactive 7-Night Sleep Bars */}
            <div className="mt-5 rounded-2xl border border-white/15 bg-black/20 p-4 backdrop-blur-md">
              <div className="mb-3 flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-black tabular-nums">
                    {faNum(night.hours)} ساعت
                  </span>
                  <span className="mr-2 text-xs text-indigo-200">
                    ({night.measured ? "اندازه‌گیری Health Connect" : "ثبت دستی کاربر"})
                  </span>
                </div>
                <span className="text-[11px] font-bold text-indigo-200">هدف: ۷ تا ۸ ساعت</span>
              </div>

              <div className="grid h-28 grid-cols-7 items-end gap-2 pt-2">
                {SLEEP_WEEK_SAMPLE.map((item, idx) => {
                  const pct = Math.min(100, (item.hours / 9) * 100);
                  const active = selectedNight === idx;
                  return (
                    <button
                      key={item.day}
                      type="button"
                      onClick={() => setSelectedNight(idx)}
                      className="group flex h-full flex-col items-center justify-end gap-1.5"
                    >
                      <div
                        className={`w-full max-w-[26px] rounded-t-lg transition-all ${
                          item.measured
                            ? active
                              ? "bg-[#FF8F00]"
                              : "bg-indigo-300/75 group-hover:bg-indigo-200"
                            : active
                            ? "border-2 border-[#FF8F00] bg-transparent"
                            : "border-2 border-indigo-200/75 bg-transparent"
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                      <span
                        className={`text-[11px] font-bold ${
                          active ? "text-amber-300" : "text-indigo-200/80"
                        }`}
                      >
                        {item.day}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-2.5 text-[11px] text-indigo-100/85">
                <span>نظم ۷ شبانه: ۸۸٪</span>
                <span>فاصله‌ی شام تا خواب: ۲ ساعت و ۴۵ دقیقه</span>
              </div>
            </div>
          </div>
        </div>

        {/* Soft Rose Opt-In Cycle Privacy Panel */}
        <div
          className="noura-card flex flex-col justify-between rounded-[2rem] p-5 sm:p-7 lg:col-span-6"
          style={{
            borderColor: "rgba(214, 69, 122, 0.28)",
          }}
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-wellness-cycle/15 px-3 py-1 text-xs font-extrabold text-wellness-cycle">
                <Lock className="h-3.5 w-3.5" />
                چرخه‌ی قاعدگی (اختیاری)
              </span>
              <span className="rounded-full border border-dashed border-wellness-cycle/45 px-2.5 py-0.5 text-[10.5px] font-extrabold text-wellness-cycle">
                ۱۰۰٪ روی گوشی • بدون ارسال به AI
              </span>
            </div>

            <h3 className="mt-3 text-xl font-black text-ink-1">
              تقویم ۵ هفته‌ای و راهنمای تغذیه‌ای آرام هر فاز
            </h3>
            <p className="mt-1.5 text-xs leading-6 text-ink-3">
              پیشنهادشده صرفاً بر پایه‌ی روش تقویمی سازمان جهانی بهداشت (WHO) بدون ادعای پزشکی.
              روی هر فاز کلیک کنید تا نکته‌ی تغذیه‌ای آن را ببینید:
            </p>
          </div>

          {/* Interactive 4-Phase Ring Selector */}
          <div className="mt-5 grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
            <div className="flex justify-center sm:col-span-5">
              <div className="relative flex h-36 w-36 items-center justify-center">
                <svg viewBox="0 0 120 120" className="h-36 w-36 -rotate-90">
                  {CYCLE_PHASES.map((ph, idx) => {
                    const segLen = 72;
                    const offset = idx * 78;
                    const active = selectedCycleIdx === idx;
                    return (
                      <circle
                        key={ph.id}
                        cx="60"
                        cy="60"
                        r="48"
                        fill="none"
                        stroke={ph.color}
                        strokeWidth={active ? "13" : "8"}
                        strokeOpacity={active ? 1 : 0.35}
                        strokeDasharray={`${segLen} 230`}
                        strokeDashoffset={-offset}
                        strokeLinecap="round"
                        className="cursor-pointer transition-all duration-300"
                        onClick={() => setSelectedCycleIdx(idx)}
                      />
                    );
                  })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span
                    className="text-sm font-black"
                    style={{ color: cyclePhase.color }}
                  >
                    {cyclePhase.label}
                  </span>
                  <span className="text-[10.5px] font-bold text-ink-3">{cyclePhase.days}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 sm:col-span-7">
              <div className="flex flex-wrap gap-1.5">
                {CYCLE_PHASES.map((ph, idx) => (
                  <button
                    key={ph.id}
                    type="button"
                    onClick={() => setSelectedCycleIdx(idx)}
                    className={`rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                      selectedCycleIdx === idx
                        ? "text-white shadow-sm"
                        : "bg-ink-1/[0.05] text-ink-2"
                    }`}
                    style={
                      selectedCycleIdx === idx ? { backgroundColor: ph.color } : undefined
                    }
                  >
                    {ph.label}
                  </button>
                ))}
              </div>

              <div
                className="noura-solid-card rounded-2xl p-3.5 text-xs leading-6 text-ink-2"
                style={{ background: "var(--surface-page)" }}
              >
                <div className="font-black text-ink-1">
                  نکته‌ی تغذیه‌ای فاز {cyclePhase.label}:
                </div>
                <p className="mt-1">{cyclePhase.hint}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── SHOWCASE 3: INTERACTIVE 24H FASTING DIAL + TAP-TO-FILL WATER ───── */}
      <div className="noura-solid-card rounded-[2rem] p-5 sm:p-7">
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* Fasting 24h Dial */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-brand/10 px-3 py-1 text-xs font-extrabold text-teal-brand">
                <Clock className="h-3.5 w-3.5" />
                روزه‌داری متناوب (فستینگ)
              </span>
              <h3 className="mt-2.5 text-xl font-black text-ink-1">
                چهار الگوی آزاد (۱۲:۱۲ تا ۱۸:۶) با خط زمانی فازهای بدن
              </h3>
              <p className="mt-1 text-xs leading-6 text-ink-3">
                تایمر زنده‌ی ۲۴ ساعته با اعلان پایان فستینگ و ۱۵ امتیاز روزانه هنگام رسیدن به ۸۰٪ هدف.
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {FASTING_PLANS.map((p, idx) => (
                  <button
                    key={p.ratio}
                    type="button"
                    onClick={() => {
                      setFastPlanIdx(idx);
                      setFastHour(Math.min(fastHour, p.fastH));
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                      fastPlanIdx === idx
                        ? "border-teal-brand bg-teal-brand text-white"
                        : "border-transparent bg-ink-1/[0.05] text-ink-2"
                    }`}
                  >
                    {p.ratio} ({p.level})
                  </button>
                ))}
              </div>
            </div>

            <div
              className="mt-5 flex flex-col items-center gap-5 rounded-[1.5rem] border p-4 sm:flex-row"
              style={{ borderColor: "var(--hairline)", background: "var(--surface-page)" }}
            >
              <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
                <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90">
                  <circle cx="60" cy="60" r="48" fill="none" stroke="rgba(13,66,77,0.12)" strokeWidth="10" />
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    stroke="rgb(var(--teal-rgb))"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 48}
                    strokeDashoffset={2 * Math.PI * 48 * (1 - fastRatio)}
                    className="transition-all duration-300"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-black tabular-nums text-ink-1">
                    {faNum(fastHour)} س
                  </span>
                  <span className="text-[10.5px] font-bold text-ink-3">از {fastPlan.ratio}</span>
                </div>
              </div>

              <div className="w-full flex-1">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="text-teal-brand">{fastStage.label}</span>
                  <span className="text-amber-brand">
                    {fastRatio >= 0.8 ? "+۱۵ امتیاز فعال شد" : "در مسیر ۸۰٪ هدف"}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={fastPlan.fastH}
                  value={fastHour}
                  onChange={(e) => setFastHour(Number(e.target.value))}
                  aria-label="تنظیم ساعت فستینگ"
                  className="mt-2.5 w-full accent-[#0D424D]"
                />
                <p className="mt-1.5 text-[11.5px] leading-5 text-ink-3">{fastPlan.desc}</p>
              </div>
            </div>
          </div>

          {/* Interactive Tap-to-Fill Water Glasses */}
          <div
            className="flex flex-col justify-between rounded-[1.75rem] border p-5 lg:col-span-5"
            style={{
              background: "rgba(27, 127, 168, 0.07)",
              borderColor: "rgba(27, 127, 168, 0.22)",
            }}
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-macro-fat/15 px-3 py-1 text-xs font-extrabold text-macro-fat">
                <Droplets className="h-3.5 w-3.5" />
                آب روزانه (یک لمس)
              </span>
              <h4 className="mt-2.5 text-lg font-black text-ink-1">
                {faNum(waterGlasses)} از ۸ لیوان ({faNum(waterGlasses * 250)} میلی‌لیتر)
              </h4>
              <p className="mt-1 text-xs leading-6 text-ink-3">
                روی لیوان‌ها کلیک کنید تا میزان آب روزانه را تغییر دهید. هدف نورا ۳۵ میلی‌لیتر به
                ازای هر کیلوگرم وزن است.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-4 gap-2.5">
              {Array.from({ length: 8 }).map((_, idx) => {
                const filled = idx < waterGlasses;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setWaterGlasses(idx + 1 === waterGlasses ? idx : idx + 1)}
                    aria-label={`لیوان ${faNum(idx + 1)}`}
                    className={`flex h-14 flex-col items-center justify-center rounded-2xl border transition-all ${
                      filled
                        ? "border-macro-fat bg-macro-fat text-white shadow-sm"
                        : "border-macro-fat/25 bg-white/70 text-macro-fat hover:bg-macro-fat/10"
                    }`}
                  >
                    <Droplets className="h-4 w-4" />
                    <span className="mt-0.5 text-[10px] font-black">{faNum(idx + 1)}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between text-[11px] font-extrabold text-macro-fat">
              <span>{waterGlasses >= 4 ? "نصف آب (+۱۰ امتیاز)" : "تا نصف هدف"}</span>
              <span>{waterGlasses >= 8 ? "هدف کامل (+۱۰ امتیاز)" : "واحد: لیوان یا میلی‌لیتر"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── SHOWCASE 4: ACTIVITY «ریتمِ حرکت» + WEEKLY LEAGUE OF 20 ─────────── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Activity Rhythm (Sage Green Palette from Noura's activity_overview.dart) */}
        <div
          className="noura-card flex flex-col justify-between rounded-[2rem] p-5 sm:p-6 lg:col-span-6"
          style={{ borderColor: "rgba(94, 124, 76, 0.28)" }}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-wellness-sage/15 px-3 py-1 text-xs font-extrabold text-wellness-sage">
                <Activity className="h-3.5 w-3.5" />
                ریتمِ حرکت و ۸۳ فعالیت ورزشی
              </span>
              <span className="text-[11px] font-bold text-ink-3">Health Connect (خواندنی)</span>
            </div>
            <h3 className="mt-2.5 text-xl font-black text-ink-1">
              هدف قدم علمی بر اساس سن؛ بدون شمارش مضاعف
            </h3>
            <p className="mt-1 text-xs leading-6 text-ink-3">
              بر پایه‌ی مطالعه‌ی Lancet Public Health 2022، هدف قدم متناسب با سن و فعالیت شما تعیین
              می‌شود و فقط جلسات ورزشی واقعی از کالری خالص کم می‌شوند.
            </p>
          </div>

          <div
            className="noura-solid-card mt-5 rounded-2xl p-4"
            style={{ background: "var(--surface-page)" }}
          >
            <div className="mb-3 flex items-baseline justify-between">
              <div className="text-xl font-black tabular-nums text-wellness-sage">
                {faNum(activeStepDay.steps)} قدم
              </div>
              <div className="text-[11px] font-bold text-ink-3">هدف پیشنهادی: ۸٬۵۰۰ قدم</div>
            </div>
            <div className="grid h-24 grid-cols-7 items-end gap-2">
              {ACTIVITY_WEEK_SAMPLE.map((d, idx) => {
                const h = Math.min(100, (d.steps / 11000) * 100);
                const active = selectedActivityDay === idx;
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => setSelectedActivityDay(idx)}
                    className="flex h-full flex-col items-center justify-end gap-1"
                  >
                    <div
                      className={`w-full max-w-[26px] rounded-t-lg transition-all ${
                        active
                          ? "bg-wellness-sage"
                          : "bg-wellness-sage/35 hover:bg-wellness-sage/60"
                      }`}
                      style={{ height: `${h}%` }}
                    />
                    <span
                      className={`text-[11px] font-bold ${
                        active ? "text-wellness-sage" : "text-ink-3"
                      }`}
                    >
                      {d.day}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Interactive Weekly League & Points */}
        <div className="noura-solid-card flex flex-col justify-between rounded-[2rem] p-5 sm:p-6 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-brand/15 px-3 py-1 text-xs font-extrabold text-ink-1">
                <Trophy className="h-3.5 w-3.5 text-amber-brand" />
                امتیاز روزانه و لیگ هفتگی ۲۰ نفره
              </span>
              <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-bold text-ink-2">
                <input
                  type="checkbox"
                  checked={anonLeague}
                  onChange={(e) => setAnonLeague(e.target.checked)}
                  className="accent-[#0D424D]"
                />
                <span>نمایش ناشناس («کاربر نورا»)</span>
              </label>
            </div>
            <h3 className="mt-2.5 text-xl font-black text-ink-1">
              انگیزه بدون جریمه؛ تبدیل استمرار به بلیت نورا پرو
            </h3>
            <p className="mt-1 text-xs leading-6 text-ink-3">
              تا ۱۳۰ امتیاز در روز برای ثبت وعده، آب، وزن، ورزش و فستینگ. با امتیازهای خود استمرار را
              نجات دهید یا بلیت ۲ و ۵ روزه‌ی پرو بگیرید.
            </p>
          </div>

          <div className="mt-4 space-y-2">
            {POINTS_SYSTEM.sampleLeague.slice(0, 4).map((m) => (
              <div
                key={m.rank}
                className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs ${
                  m.me
                    ? "border-amber-brand bg-amber-brand/10"
                    : "border-transparent bg-ink-1/[0.03]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-brand text-[11px] font-black text-white">
                    {faNum(m.rank)}
                  </span>
                  <div>
                    <div className="font-black text-ink-1">
                      {m.me && anonLeague ? "کاربر نورا (شما)" : m.name}
                    </div>
                    <div className="text-[10.5px] text-ink-3">{m.prize}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-brand">
                    <Flame className="h-3 w-3" />
                    {faNum(m.streak)} روز
                  </span>
                  <span className="font-black text-teal-brand">{faNum(m.points)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
