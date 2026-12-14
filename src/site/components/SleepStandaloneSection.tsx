"use client";

import React, { useMemo, useState } from "react";
import { Lock, Moon, Sparkles, Star, Sun } from "lucide-react";
import { AnimatedContent } from "../../components/reactbits/AnimatedContent";
import { GlareHover } from "../../components/reactbits/GlareHover";
import { faNum } from "../../lib/format";

interface SleepPreviewNight {
  dayFull: string;
  bedtime: string;
  wakeTime: string;
  asleepMin: number;
  inBedMin: number;
  wasoCount: number;
  wasoMin: number;
  quality: number;
  measured: boolean;
}

const SLEEP_PREVIEW_WEEK: SleepPreviewNight[] = [
  {
    dayFull: "شنبه",
    bedtime: "۲۳:۳۰",
    wakeTime: "۰۷:۰۵",
    asleepMin: 443,
    inBedMin: 455,
    wasoCount: 1,
    wasoMin: 12,
    quality: 4,
    measured: true,
  },
  {
    dayFull: "یکشنبه",
    bedtime: "۰۰:۱۰",
    wakeTime: "۰۷:۰۵",
    asleepMin: 401,
    inBedMin: 415,
    wasoCount: 1,
    wasoMin: 14,
    quality: 3,
    measured: true,
  },
  {
    dayFull: "دوشنبه",
    bedtime: "۲۳:۱۵",
    wakeTime: "۰۷:۱۵",
    asleepMin: 472,
    inBedMin: 480,
    wasoCount: 0,
    wasoMin: 8,
    quality: 5,
    measured: true,
  },
  {
    dayFull: "سه‌شنبه",
    bedtime: "۰۰:۳۵",
    wakeTime: "۰۷:۰۵",
    asleepMin: 378,
    inBedMin: 390,
    wasoCount: 1,
    wasoMin: 12,
    quality: 3,
    measured: false,
  },
  {
    dayFull: "چهارشنبه",
    bedtime: "۲۳:۲۵",
    wakeTime: "۰۷:۰۵",
    asleepMin: 448,
    inBedMin: 460,
    wasoCount: 1,
    wasoMin: 12,
    quality: 4,
    measured: true,
  },
  {
    dayFull: "پنجشنبه",
    bedtime: "۲۳:۱۰",
    wakeTime: "۰۷:۳۰",
    asleepMin: 488,
    inBedMin: 500,
    wasoCount: 0,
    wasoMin: 12,
    quality: 5,
    measured: true,
  },
  {
    dayFull: "جمعه",
    bedtime: "۲۳:۴۰",
    wakeTime: "۰۷:۱۵",
    asleepMin: 440,
    inBedMin: 455,
    wasoCount: 1,
    wasoMin: 15,
    quality: 4,
    measured: true,
  },
];

function formatMinutesFa(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (m === 0) return `${faNum(h)} ساعت`;
  return `${faNum(h)} ساعت و ${faNum(m)} دقیقه`;
}

/**
 * Custom animated falling-asleep eye SVG (line art):
 * Open -> slow blink -> eyelid gradually closes -> rests closed -> repeats.
 */
const AnimatedSleepEye: React.FC = () => (
  <div
    aria-hidden="true"
    className="inline-flex h-12 w-16 items-center justify-center rounded-2xl border border-[#0D223A]/15 bg-[#0D223A]/10 backdrop-blur-sm"
  >
    <svg
      viewBox="0 0 64 40"
      fill="none"
      className="h-9 w-12"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Open Eye State (blinks then closes) */}
      <g className="noura-sleep-eye-open">
        <path
          d="M8 20C14 10.5 22.5 6.5 32 6.5C41.5 6.5 50 10.5 56 20C50 29.5 41.5 33.5 32 33.5C22.5 33.5 14 29.5 8 20Z"
          stroke="#0D223A"
          strokeWidth="2.1"
        />
        <circle cx="32" cy="20" r="6" stroke="#0D223A" strokeWidth="2" />
        <circle cx="34" cy="18" r="1.6" fill="#FE8B03" />
      </g>

      {/* Closed Eyelid State (rests calmly as if falling asleep) */}
      <g className="noura-sleep-eye-closed">
        <path
          d="M9 21C16 28.5 23.5 31.5 32 31.5C40.5 31.5 48 28.5 55 21"
          stroke="#0D223A"
          strokeWidth="2.2"
        />
        <path d="M18 28.5L15.5 32.5" stroke="#0D223A" strokeWidth="1.8" />
        <path d="M26 31.2L25 35.5" stroke="#0D223A" strokeWidth="1.8" />
        <path d="M32 31.8L32 36.2" stroke="#0D223A" strokeWidth="1.8" />
        <path d="M38 31.2L39 35.5" stroke="#0D223A" strokeWidth="1.8" />
        <path d="M46 28.5L48.5 32.5" stroke="#0D223A" strokeWidth="1.8" />
      </g>
    </svg>
  </div>
);

/**
 * Standalone full-width Sleep («خواب») section grounded in
 * NouraFlutterApp (`lib/data/sleep.dart`, `lib/screens/sleep/sleep_reference_page.dart`).
 */
export const SleepStandaloneSection: React.FC = () => {
  const [sleepIdx, setSleepIdx] = useState(SLEEP_PREVIEW_WEEK.length - 1);
  const [qualityOverrides, setQualityOverrides] = useState<Record<number, number>>({});

  const sleepDay = SLEEP_PREVIEW_WEEK[sleepIdx];
  const currentQuality = qualityOverrides[sleepIdx] ?? sleepDay.quality;

  const sleepEfficiency = Math.round((sleepDay.asleepMin / sleepDay.inBedMin) * 100);

  const weeklyDebtMin = useMemo(() => {
    const goalMin = 480; // 8h midpoint of NSF/AASM 7-9h adult range
    return SLEEP_PREVIEW_WEEK.reduce(
      (sum, night) => sum + Math.max(0, goalMin - night.asleepMin),
      0
    );
  }, []);

  return (
    <section
      id="spread-sleep"
      aria-label="خواب شبانه در نورا"
      className="scroll-mt-24 border-b py-16 sm:py-24 lg:py-28"
      style={{ borderColor: "var(--hairline)" }}
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <AnimatedContent distance={24} duration={560}>
          <GlareHover
            glareColor="rgba(185, 184, 255, 0.16)"
            className="rounded-[2.25rem]"
          >
            <div
              className="relative overflow-hidden rounded-[2.25rem] border p-7 sm:p-10 lg:p-14"
              style={{
                background:
                  "linear-gradient(180deg, #98CBEB 0%, #6599CA 22%, #314E86 48%, #1C2558 74%, #141238 100%)",
                borderColor: "rgba(152, 203, 235, 0.4)",
              }}
            >
              {/* Soft Sky-to-Night Ambient Glow & Restrained Stars ONLY in Darker Night Area */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div
                  className="absolute -top-24 right-10 h-64 w-64 rounded-full blur-3xl"
                  style={{ background: "rgba(255, 244, 233, 0.28)" }}
                />
                {[
                  { top: "58%", left: "10%", delay: "0s" },
                  { top: "64%", left: "34%", delay: "1.1s" },
                  { top: "55%", left: "78%", delay: "1.9s" },
                  { top: "73%", left: "90%", delay: "0.6s" },
                  { top: "84%", left: "18%", delay: "1.4s" },
                  { top: "88%", left: "62%", delay: "0.9s" },
                ].map((s, i) => (
                  <span
                    key={i}
                    className="animate-twinkle absolute h-1.5 w-1.5 rounded-full bg-indigo-200/85"
                    style={{ top: s.top, left: s.left, animationDelay: s.delay }}
                  />
                ))}
              </div>

              <div className="relative z-10 space-y-10">
                {/* ── TOP SKY-BLUE HEADER ZONE: Sleep Tracker + Animated Eye ── */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0D223A]/15 pb-7">
                  <div className="flex items-center gap-4">
                    <AnimatedSleepEye />
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#0D223A]/80">
                        <span className="inline-flex items-center gap-1.5">
                          <Moon className="h-3.5 w-3.5 text-[#0D223A]" />
                          پایش شبانه‌ی خواب
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0D223A]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#0D223A]">
                          <Lock className="h-3 w-3" />
                          ذخیره‌ی محلی روی گوشی شما
                        </span>
                      </div>
                      <h2
                        dir="ltr"
                        className="mt-1 text-left font-sans text-3xl font-black tracking-tight text-[#0D223A] sm:text-4xl lg:text-[2.75rem]"
                      >
                        Sleep Tracker
                      </h2>
                    </div>
                  </div>

                  <span className="rounded-full border border-[#0D223A]/20 bg-[#0D223A]/10 px-3.5 py-1.5 text-xs font-extrabold text-[#0D223A]">
                    پیش‌نمایش نمونه • هدف مرجع بزرگسالان: ۷ تا ۹ ساعت (NSF / AASM)
                  </span>
                </div>

                {/* ── MAIN NIGHT CONTENT GRID ───────────────────────────────── */}
                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
                  {/* Right (RTL Start — 5 cols): Bedtime <-> Wake Time + Source-Grounded Indicators */}
                  <div className="space-y-5 text-white lg:col-span-5">
                    {/* Prominent Bedtime & Final Wake Time Card */}
                    <div className="rounded-[1.75rem] border border-white/15 bg-[#11153A]/75 p-5 backdrop-blur-md sm:p-6">
                      <div className="flex items-center justify-between text-[11px] font-extrabold text-indigo-200">
                        <span>برنامه ثبت‌شده شب {sleepDay.dayFull} (نمونه)</span>
                        <span className="rounded-full bg-[#FE8B03]/20 px-2.5 py-0.5 text-[#FFB74D]">
                          {sleepDay.measured ? "Health Connect" : "ثبت دستی"}
                        </span>
                      </div>

                      <div className="mt-5 grid grid-cols-3 items-center gap-2">
                        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-3 text-center">
                          <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-indigo-200">
                            <Moon className="h-3.5 w-3.5 text-[#FFB74D]" />
                            <span>ساعت خواب</span>
                          </div>
                          <div className="mt-1.5 text-xl font-black tabular-nums text-white sm:text-2xl">
                            {sleepDay.bedtime}
                          </div>
                          <div className="mt-0.5 text-[10px] text-indigo-200/80">
                            رفتن به رختخواب
                          </div>
                        </div>

                        {/* Visual Night Arc Connection */}
                        <div className="flex flex-col items-center justify-center px-1 text-center">
                          <svg
                            viewBox="0 0 90 36"
                            fill="none"
                            className="h-8 w-full max-w-[90px]"
                            aria-hidden="true"
                          >
                            <path
                              d="M6 30C22 8 68 8 84 30"
                              stroke="#FFB74D"
                              strokeWidth="2"
                              strokeDasharray="4 4"
                              strokeLinecap="round"
                            />
                            <circle cx="45" cy="14" r="3" fill="#FFB74D" />
                          </svg>
                          <span className="text-[11px] font-black text-[#FFB74D]">
                            {formatMinutesFa(sleepDay.asleepMin)}
                          </span>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-3 text-center">
                          <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-sky-200">
                            <Sun className="h-3.5 w-3.5 text-sky-300" />
                            <span>ساعت بیداری نهایی</span>
                          </div>
                          <div className="mt-1.5 text-xl font-black tabular-nums text-white sm:text-2xl">
                            {sleepDay.wakeTime}
                          </div>
                          <div className="mt-0.5 text-[10px] text-indigo-200/80">
                            پایان خواب شبانه
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Source-Grounded Sleep Indicators (NO standalone dinner-to-sleep element) */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-white/15 bg-[#11153A]/70 p-4 backdrop-blur-sm">
                        <div className="text-[11px] font-bold text-indigo-200">
                          بازده خواب (Sleep Efficiency)
                        </div>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="text-2xl font-black tabular-nums text-white">
                            {faNum(sleepEfficiency)}٪
                          </span>
                          <span className="text-[11px] font-bold text-emerald-300">
                            هدف: حداقل ۸۵٪
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-5 text-indigo-100/75">
                          نسبت زمان خواب واقعی به کل زمان در بستر
                        </p>
                      </div>

                      <div className="rounded-2xl border border-white/15 bg-[#11153A]/70 p-4 backdrop-blur-sm">
                        <div className="text-[11px] font-bold text-indigo-200">
                          بیداری‌های شبانه (WASO)
                        </div>
                        <div className="mt-1 text-lg font-black text-white">
                          {sleepDay.wasoCount > 0
                            ? `${faNum(sleepDay.wasoCount)} بار • ${faNum(sleepDay.wasoMin)} دقیقه`
                            : `بیداری کوتاه (${faNum(sleepDay.wasoMin)} دقیقه)`}
                        </div>
                        <p className="mt-1 text-[11px] leading-5 text-indigo-100/75">
                          تعداد و مدت بیداری ثبت‌شده پس از به خواب رفتن
                        </p>
                      </div>

                      <div className="rounded-2xl border border-white/15 bg-[#11153A]/70 p-4 backdrop-blur-sm">
                        <div className="text-[11px] font-bold text-indigo-200">
                          بدهی خواب ۷ روزه
                        </div>
                        <div className="mt-1 text-lg font-black text-[#FFB74D]">
                          {formatMinutesFa(weeklyDebtMin)}
                        </div>
                        <p className="mt-1 text-[11px] leading-5 text-indigo-100/75">
                          مجموع کسری ۷ شب اخیر نسبت به هدف ۸ ساعته
                        </p>
                      </div>

                      <div className="rounded-2xl border border-white/15 bg-[#11153A]/70 p-4 backdrop-blur-sm">
                        <div className="text-[11px] font-bold text-indigo-200">
                          نظم خواب ۷ شب گذشته
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-lg font-black text-sky-200">
                          <Sparkles className="h-4 w-4 text-[#FFB74D]" />
                          <span>پایدار (±۲۸ دقیقه)</span>
                        </div>
                        <p className="mt-1 text-[11px] leading-5 text-indigo-100/75">
                          بر اساس نوسان ساعت خواب و بیداری در ۷ شب اخیر
                        </p>
                      </div>
                    </div>

                    {/* Interactive Subjective Sleep Quality (1 to 5 Stars) */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#11153A]/75 px-4 py-3.5">
                      <div>
                        <div className="text-xs font-black text-white">
                          کیفیت ذهنی خواب هنگام بیداری
                        </div>
                        <div className="mt-0.5 text-[11px] text-indigo-200/80">
                          امتیاز ۱ تا ۵ ستاره (ارزیابی شما)
                        </div>
                      </div>
                      <div className="flex items-center gap-1" role="group" aria-label="امتیاز کیفیت خواب">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() =>
                              setQualityOverrides((prev) => ({
                                ...prev,
                                [sleepIdx]: star,
                              }))
                            }
                            aria-label={`امتیاز ${faNum(star)} از ۵`}
                            className="p-0.5 transition hover:scale-110 focus:outline-none"
                          >
                            <Star
                              className={`h-4 w-4 ${
                                star <= currentQuality
                                  ? "fill-[#FFB74D] text-[#FFB74D]"
                                  : "text-indigo-200/40"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Left (RTL End — 7 cols): Weekly Sleep Chart with Full Persian Day Names */}
                  <div className="rounded-[1.75rem] border border-white/15 bg-[#0E1230]/75 p-5 text-white backdrop-blur-md sm:p-7 lg:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                      <span className="text-indigo-100">
                        نمودار هفتگی خواب (پیش‌نمایش نمونه — برای جزئیات هر شب کلیک کنید)
                      </span>
                      <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] tabular-nums text-sky-200">
                        بازه مرجع: ۷ تا ۹ ساعت
                      </span>
                    </div>

                    <div className="mt-8 grid grid-cols-7 items-end gap-1.5 sm:gap-3">
                      {SLEEP_PREVIEW_WEEK.map((s, idx) => {
                        const active = sleepIdx === idx;
                        const hours = +(s.asleepMin / 60).toFixed(1);
                        const heightPct = Math.round((hours / 9.2) * 100);
                        return (
                          <button
                            key={s.dayFull}
                            type="button"
                            onClick={() => setSleepIdx(idx)}
                            aria-label={`خواب روز ${s.dayFull}`}
                            className="group flex flex-col items-center gap-3 focus:outline-none"
                          >
                            <span className="whitespace-nowrap text-[9.5px] font-bold tabular-nums text-indigo-200/85 sm:text-[11px]">
                              {faNum(hours)} س
                            </span>
                            <div className="flex h-44 w-full items-end rounded-xl bg-white/10 p-1.5 sm:h-52">
                              <div
                                className={`w-full rounded-lg transition-all duration-300 ${
                                  active
                                    ? "bg-[#FE8B03] shadow-[0_0_22px_rgba(254,139,3,0.48)]"
                                    : "bg-sky-300/65 group-hover:bg-sky-200/90"
                                }`}
                                style={{ height: `${heightPct}%` }}
                              />
                            </div>
                            {/* Complete Persian Day Name with Staggered Independent Vertical Float */}
                            <span
                              className={`noura-sleep-day-float whitespace-nowrap text-[9px] font-extrabold leading-tight sm:text-xs ${
                                active ? "text-[#FFB74D]" : "text-indigo-100/90"
                              }`}
                              style={{ animationDelay: `${(idx * 0.48).toFixed(2)}s` }}
                            >
                              {s.dayFull}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-[11px] text-indigo-100/85">
                      <span>
                        روزهای بدون ثبت در محاسبه‌ی میانگین صفر شمرده نمی‌شوند و داده‌های خواب هرگز
                        به سرور یا هوش مصنوعی ارسال نمی‌شوند.
                      </span>
                      <span className="rounded-full bg-white/10 px-2.5 py-1 font-bold text-sky-200">
                        داده نمونه نمایشی
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </GlareHover>
        </AnimatedContent>
      </div>
    </section>
  );
};
