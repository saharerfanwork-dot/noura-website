"use client";

import React, { useState } from "react";
import {
  Activity,
  Clock,
  CornerDownLeft,
  Droplets,
  Flame,
  Trophy,
} from "lucide-react";
import { AnimatedContent } from "../../components/reactbits/AnimatedContent";
import { ClickSpark } from "../../components/reactbits/ClickSpark";
import {
  ACTIVITY_WEEK_SAMPLE,
  FASTING_PLANS,
  FASTING_STAGES,
  POINTS_SYSTEM,
} from "../../data/nouraData";
import { faNum } from "../../lib/format";
import { CycleStandaloneSection } from "./CycleStandaloneSection";
import { DiscoveryMealPlanner } from "./discovery/DiscoveryMealPlanner";
import { Dotted } from "./Dotted";
import { KashfDiscoveryHeading } from "./KashfDiscoveryHeading";
import { SleepStandaloneSection } from "./SleepStandaloneSection";

/**
 * Chapter 03+ — Discovery Meal Planner, Standalone Sleep, Standalone Menstrual Cycle,
 * followed by Fasting, Water & Activity/League spreads.
 */
export const EditorialSpreads: React.FC = () => {
  const [fastPlanIdx, setFastPlanIdx] = useState(2);
  const [fastHour, setFastHour] = useState(13);
  const [waterGlasses, setWaterGlasses] = useState(6);
  const [actDayIdx, setActDayIdx] = useState(5);
  const [anonLeague, setAnonLeague] = useState(false);

  const fastPlan = FASTING_PLANS[fastPlanIdx];
  const fastRatio = Math.min(1, fastHour / fastPlan.fastH);
  const fastStage =
    [...FASTING_STAGES].reverse().find((s) => fastHour >= s.from) ?? FASTING_STAGES[0];
  const actDay = ACTIVITY_WEEK_SAMPLE[actDayIdx];

  return (
    <>
      {/* ── DISCOVERY / MEAL PLANNER SECTION (IMMEDIATELY BELOW FOOD LOGGING) ── */}
      <section
        id="spreads"
        aria-label="کشف و پیشنهاد غذا"
        className="scroll-mt-20 border-b pb-14 pt-6 sm:pb-20 sm:pt-8 lg:pb-22 lg:pt-10"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="mx-auto max-w-[1320px] space-y-6 px-4 sm:space-y-8 sm:px-6 lg:px-8">
          <KashfDiscoveryHeading />
          <DiscoveryMealPlanner />
        </div>
      </section>

      {/* ── STANDALONE SLEEP SECTION («خواب») ───────────────────────────── */}
      <SleepStandaloneSection />

      {/* ── STANDALONE MENSTRUAL CYCLE SECTION («چرخه قاعدگی») ─────────── */}
      <CycleStandaloneSection />

      {/* ── REMAINING WELLNESS SPREADS: FASTING, WATER & ACTIVITY ──────── */}
      <section
        className="border-b py-14 sm:py-20 lg:py-24"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="mx-auto max-w-[1320px] space-y-16 px-4 sm:space-y-24 sm:px-6 lg:px-8">
          {/* ── SPREAD 3 (2-UP): FASTING DIAL + REACTBITS CLICKSPARK WATER BOARD ── */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-6">
            <article id="spread-fasting" className="group flex scroll-mt-24 flex-col">
              <div
                className="flex flex-1 flex-col justify-between rounded-[1.75rem] border p-6 sm:p-7"
                style={{
                  background: "var(--surface-card-solid)",
                  borderColor: "var(--hairline-strong)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-teal-brand">
                    <Clock className="h-4 w-4" />
                    ساعت ۲۴ ساعته‌ی فستینگ متناوب
                  </span>
                  <div className="flex gap-1">
                    {FASTING_PLANS.map((p, idx) => (
                      <button
                        key={p.ratio}
                        type="button"
                        onClick={() => {
                          setFastPlanIdx(idx);
                          setFastHour(Math.min(fastHour, p.fastH));
                        }}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-black transition ${
                          fastPlanIdx === idx
                            ? "bg-teal-brand text-white"
                            : "bg-ink-1/[0.05] text-ink-3 hover:text-ink-1"
                        }`}
                      >
                        {p.ratio}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-col items-center gap-5 sm:flex-row">
                  <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
                    <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90">
                      <circle
                        cx="60"
                        cy="60"
                        r="48"
                        fill="none"
                        stroke="rgba(13,66,77,0.12)"
                        strokeWidth="10"
                      />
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
                        {faNum(fastHour)} ساعت
                      </span>
                      <span className="text-[10.5px] font-bold text-ink-3">الگوی {fastPlan.ratio}</span>
                    </div>
                  </div>

                  <div className="w-full flex-1">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className="text-teal-brand">{fastStage.label}</span>
                      <span className="text-amber-brand">
                        {fastRatio >= 0.8 ? "+۱۵ امتیاز فعال شد" : "هدف ۸۰٪"}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={fastPlan.fastH}
                      value={fastHour}
                      onChange={(e) => setFastHour(Number(e.target.value))}
                      aria-label="ساعت فستینگ"
                      className="mt-3 w-full accent-[#0D424D]"
                    />
                    <p className="mt-2 text-xs leading-6 text-ink-3">{fastPlan.desc}</p>
                  </div>
                </div>
              </div>

              <div
                className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs sm:text-sm"
                style={{ borderColor: "var(--hairline)" }}
              >
                <div className="font-black text-ink-1">
                  <span className="group-hover:hidden">روزه‌داری متناوب (فستینگ)</span>
                  <span className="hidden items-center gap-1.5 text-teal-brand group-hover:inline-flex">
                    <CornerDownLeft className="h-3.5 w-3.5" />
                    هر ۴ الگوی ۱۲:۱۲ تا ۱۸:۶ با اعلان پایان باز هستند
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs font-bold">
                  <span className="text-ink-2">۴ الگوی آزاد</span>
                  <span className="text-ink-4">آماده در اپ</span>
                </div>
              </div>
            </article>

            <article id="spread-water" className="group flex scroll-mt-24 flex-col">
              <ClickSpark sparkColor="#1B7FA8" sparkCount={8} className="flex flex-1 flex-col">
                <div
                  className="flex h-full flex-col justify-between rounded-[1.75rem] border p-6 sm:p-7"
                  style={{
                    background: "rgba(27, 127, 168, 0.06)",
                    borderColor: "rgba(27, 127, 168, 0.24)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-macro-fat">
                      <Droplets className="h-4 w-4" />
                      ردیاب آب روزانه (لمس کنید)
                    </span>
                    <span className="text-xs font-black tabular-nums text-ink-1">
                      {faNum(waterGlasses * 250)} از ۲٬۰۰۰ میلی‌لیتر
                    </span>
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
                          className={`flex h-16 flex-col items-center justify-center rounded-2xl border transition-all active:scale-95 ${
                            filled
                              ? "border-macro-fat bg-macro-fat text-white shadow-sm"
                              : "border-macro-fat/25 bg-white/75 text-macro-fat hover:bg-macro-fat/10"
                          }`}
                        >
                          <Droplets className="h-4 w-4" />
                          <span className="mt-1 text-[10.5px] font-black">
                            لیوان {faNum(idx + 1)}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-5 flex items-center justify-between text-xs font-bold text-macro-fat">
                    <span>هدف علمی: ۳۵ میلی‌لیتر به ازای هر کیلوگرم</span>
                    <span>
                      {waterGlasses >= 8
                        ? "+۲۰ امتیاز کامل"
                        : waterGlasses >= 4
                        ? "+۱۰ امتیاز نصف هدف"
                        : "واحد لیوان یا ml"}
                    </span>
                  </div>
                </div>
              </ClickSpark>

              <div
                className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs sm:text-sm"
                style={{ borderColor: "var(--hairline)" }}
              >
                <div className="font-black text-ink-1">
                  <span className="group-hover:hidden">شمارش آب روزانه</span>
                  <span className="hidden items-center gap-1.5 text-macro-fat group-hover:inline-flex">
                    <CornerDownLeft className="h-3.5 w-3.5" />
                    ثبت با یک لمس از منوی + با انتخاب واحد لیوان یا میلی‌لیتر
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs font-bold">
                  <span className="text-ink-2">لیوان ۲۵۰ ml</span>
                  <span className="text-ink-4">آماده در اپ</span>
                </div>
              </div>
            </article>
          </div>

          {/* ── SPREAD 4 (FULL-WIDTH): REACTBITS ANIMATEDCONTENT ACTIVITY & LEAGUE ─ */}
          <AnimatedContent distance={28} duration={600}>
            <article id="spread-activity" className="group scroll-mt-24">
              <div
                className="overflow-hidden rounded-[1.75rem] border"
                style={{
                  background: "var(--surface-card-solid)",
                  borderColor: "var(--hairline-strong)",
                }}
              >
                <div
                  className="grid grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-x-reverse lg:divide-y-0"
                  style={{ borderColor: "var(--hairline)" }}
                >
                  <div className="p-6 sm:p-8 lg:col-span-6">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className="inline-flex items-center gap-1.5 text-wellness-sage">
                        <Activity className="h-4 w-4" />
                        ریتمِ حرکت و ۸۳ ورزش با MET
                      </span>
                      <span className="text-ink-4">Health Connect (خواندنی)</span>
                    </div>
                    <div className="mt-4 flex items-baseline justify-between">
                      <div className="text-3xl font-black tabular-nums text-wellness-sage">
                        {faNum(actDay.steps)} قدم
                      </div>
                      <span className="text-xs font-bold text-ink-3">
                        هدف هوشمند (Lancet 2022): ۸٬۵۰۰
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-6 text-ink-3">
                      تنها جلسات ورزشی واقعی از کالری خالص کم می‌شوند تا شمارش مضاعف با فعالیت روزانه
                      رخ ندهد.
                    </p>

                    <div className="mt-6 grid h-28 grid-cols-7 items-end gap-2">
                      {ACTIVITY_WEEK_SAMPLE.map((d, idx) => {
                        const h = Math.min(100, (d.steps / 11000) * 100);
                        const active = actDayIdx === idx;
                        return (
                          <button
                            key={d.day}
                            type="button"
                            onClick={() => setActDayIdx(idx)}
                            className="flex h-full flex-col items-center justify-end gap-1.5"
                          >
                            <div
                              className={`w-full max-w-[30px] rounded-t-md transition-all ${
                                active
                                  ? "bg-wellness-sage"
                                  : "bg-wellness-sage/30 hover:bg-wellness-sage/55"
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

                  <div
                    className="p-6 sm:p-8 lg:col-span-6"
                    style={{ background: "var(--surface-page)" }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                      <span className="inline-flex items-center gap-1.5 text-amber-brand">
                        <Trophy className="h-4 w-4" />
                        امتیاز، ۵ سطح و لیگ هفتگی ۲۰ نفره
                      </span>
                      <label className="flex cursor-pointer items-center gap-1.5 font-bold text-ink-2">
                        <input
                          type="checkbox"
                          checked={anonLeague}
                          onChange={(e) => setAnonLeague(e.target.checked)}
                          className="accent-[#0D424D]"
                        />
                        <span>حالت ناشناس («کاربر نورا»)</span>
                      </label>
                    </div>

                    <div className="mt-4 divide-y" style={{ borderColor: "var(--hairline)" }}>
                      {POINTS_SYSTEM.sampleLeague.slice(0, 4).map((m) => (
                        <div
                          key={m.rank}
                          className={`flex items-center justify-between py-2.5 text-xs ${
                            m.me ? "font-black text-teal-brand" : "font-bold text-ink-2"
                          }`}
                          style={{ borderColor: "var(--hairline)" }}
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-5 tabular-nums text-ink-4">۰{faNum(m.rank)}</span>
                            <span>{m.me && anonLeague ? "کاربر نورا (شما)" : m.name}</span>
                            <span className="hidden text-[11px] font-medium text-ink-4 sm:inline">
                              {m.prize}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 tabular-nums">
                            <span className="inline-flex items-center gap-1 text-[11px] text-amber-brand">
                              <Flame className="h-3 w-3" />
                              {faNum(m.streak)} روز
                            </span>
                            <span className="font-black text-ink-1">{faNum(m.points)}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 text-[11.5px] font-bold text-ink-3">
                      <Dotted
                        parts={[
                          "حداکثر ۱۳۰ امتیاز روزانه",
                          "بدون جریمه‌ی منفی",
                          "تبدیل امتیاز به بلیت نورا پرو یا نجات استمرار",
                        ]}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs sm:text-sm"
                style={{ borderColor: "var(--hairline)" }}
              >
                <div className="font-black text-ink-1">
                  <span className="group-hover:hidden">ریتم حرکت، امتیاز روزانه و لیگ هفتگی</span>
                  <span className="hidden items-center gap-1.5 text-wellness-sage group-hover:inline-flex">
                    <CornerDownLeft className="h-3.5 w-3.5" />
                    رقابت ۲۰ نفره از شنبه تا جمعه‌ی تهران با حفظ کامل حریم خصوصی
                  </span>
                </div>
                <div className="flex items-center gap-6 text-xs font-bold">
                  <span className="text-ink-2">ورزش و استمرار</span>
                  <span className="text-ink-4">آماده در اپ</span>
                </div>
              </div>
            </article>
          </AnimatedContent>
        </div>
      </section>
    </>
  );
};
