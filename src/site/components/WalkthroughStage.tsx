"use client";
import { assetPath } from "../../lib/assetPath";

import React, { useState } from "react";
import {
  Camera,
  Check,
  Flame,
  HeartPulse,
  Keyboard,
  Mic,
  Plus,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import { faNum } from "../../lib/format";

export const WalkthroughStage: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [trendRange, setTrendRange] = useState<"7d" | "30d">("7d");

  const steps = [
    {
      num: 1 as const,
      faNum: "گام ۰۱",
      title: "وعده‌تان را با عکس، صدا یا تایپ ثبت کنید",
      desc: "از منوی «+» یکی از سه راه سریع را انتخاب کنید؛ نورا غذای ایرانی را از جدول بومی خود پیدا می‌کند و پیش از ثبت اجازه‌ی تنظیم سهم یا اصلاح با یک جمله را می‌دهد.",
    },
    {
      num: 2 as const,
      faNum: "گام ۰۲",
      title: "خلاصه‌ی تغذیه، فیبر و امتیاز وعده را ببینید",
      desc: "کالری، پروتئین، کربوهیدرات، چربی، فیبر و امتیاز تغذیه‌ای وعده بلافاصله در مقابل هدف روزانه‌ی شما (بر پایه‌ی میفلین–سن‌ژئور) و بدون هیچ لحن سرزنش‌گر نمایش داده می‌شود.",
    },
    {
      num: 3 as const,
      faNum: "گام ۰۳",
      title: "سهم امروز را در روند آرام هفته‌ها دنبال کنید",
      desc: "روند وزن، کالری، خواب، قدم‌های Health Connect و روزهای پیوسته (استمرار) در نمودارهای ۷ و ۳۰ روزه جمع می‌شوند تا تصویر روشنی از مسیرتان داشته باشید.",
    },
  ];

  // Calm weight trend SVG points (right-to-left time axis matching Noura's ChartKit)
  const points7d = [
    { x: 290, y: 26, label: "ش", kg: "۷۲٫۴" },
    { x: 245, y: 34, label: "ی", kg: "۷۲٫۲" },
    { x: 200, y: 40, label: "د", kg: "۷۲٫۰" },
    { x: 155, y: 36, label: "س", kg: "۷۲٫۱" },
    { x: 110, y: 50, label: "چ", kg: "۷۱٫۸" },
    { x: 65, y: 56, label: "پ", kg: "۷۱٫۶" },
    { x: 22, y: 66, label: "ج", kg: "۷۱٫۴" },
  ];

  const points30d = [
    { x: 290, y: 18, label: "هفته ۱", kg: "۷۳٫۸" },
    { x: 200, y: 34, label: "هفته ۲", kg: "۷۳٫۱" },
    { x: 110, y: 52, label: "هفته ۳", kg: "۷۲٫۳" },
    { x: 22, y: 68, label: "امروز", kg: "۷۱٫۴" },
  ];

  const pts = trendRange === "7d" ? points7d : points30d;
  const polyline = pts.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="space-y-6">
      {/* Interactive 3-Step Selector Rail */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3" role="tablist" aria-label="مراحل کار نورا">
        {steps.map((s) => {
          const active = step === s.num;
          return (
            <button
              key={s.num}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStep(s.num)}
              className={`group flex flex-col justify-between rounded-[1.5rem] border p-5 text-right transition-all ${
                active
                  ? "border-teal-brand bg-teal-brand/[0.08] shadow-sm"
                  : "noura-solid-card hover:border-teal-brand/40"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${
                      active
                        ? "bg-teal-brand text-white"
                        : "bg-ink-1/[0.06] text-ink-3 group-hover:text-ink-1"
                    }`}
                  >
                    {s.faNum}
                  </span>
                  {active && (
                    <span className="text-[11px] font-extrabold text-amber-brand">
                      در حال نمایش
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-base font-black text-ink-1">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-6 text-ink-3">{s.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Visual App-Screen Stage */}
      <div
        className="noura-card overflow-hidden rounded-[2rem] p-5 sm:p-7"
        style={{ borderColor: "var(--hairline-strong)" }}
      >
        {step === 1 && (
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-brand/15 px-3 py-1 text-xs font-extrabold text-ink-1">
                <Plus className="h-3.5 w-3.5 text-amber-brand" />
                صفحه‌ی واقعی منوی «+» و ثبت غذا
              </span>
              <h4 className="text-xl font-black text-ink-1">
                کمتر از ۱۰ ثانیه برای هر وعده؛ بدون فرم‌های خسته‌کننده
              </h4>
              <p className="text-sm leading-7 text-ink-2">
                کاربر از دکمه‌ی مرکزی «+» در نوار پایین اپ، دوربین، میکروفون فارسی یا جستجوی آنی
                را انتخاب می‌کند. مکث برای فکر کردن ضبط صدا را قطع نمی‌کند و واحدهای خانگی مثل
                «کف دست» و «کاسه» به‌طور طبیعی فهمیده می‌شوند.
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-xs font-bold text-teal-brand">
                <span className="rounded-full bg-teal-brand/10 px-3 py-1">آفلاین در جستجوی محلی</span>
                <span className="rounded-full bg-teal-brand/10 px-3 py-1">گالری و دوربین</span>
                <span className="rounded-full bg-teal-brand/10 px-3 py-1">تایپ و غذای نشان‌شده</span>
              </div>
            </div>

            {/* Visual Mockup of Noura's Frosted + Add Sheet */}
            <div className="lg:col-span-7">
              <div
                className="noura-solid-card mx-auto max-w-lg rounded-[1.75rem] p-5"
                style={{ background: "var(--surface-page)" }}
              >
                <div className="mb-3 flex items-center justify-between text-xs font-extrabold text-ink-3">
                  <span>ثبت ناهار (پیشنهاد ساعت فعلی)</span>
                  <span className="text-teal-brand">منوی سریع +</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { icon: Camera, title: "عکس غذا", sub: "دوربین یا گالری", color: "rgb(var(--accent-rgb))" },
                    { icon: Mic, title: "گفتن با صدا", sub: "گفتار طبیعی فارسی", color: "rgb(var(--teal-rgb))" },
                    { icon: Keyboard, title: "نوشتن نام", sub: "۲٬۲۰۰+ غذای بومی", color: "rgb(var(--exercise-rgb))" },
                  ].map((way) => {
                    const Icon = way.icon;
                    return (
                      <div
                        key={way.title}
                        className="noura-solid-card flex flex-col items-center rounded-2xl p-3.5 text-center transition hover:-translate-y-0.5"
                      >
                        <span
                          className="flex h-11 w-11 items-center justify-center rounded-2xl"
                          style={{ background: "var(--surface-inset)", color: way.color }}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <div className="mt-2.5 text-xs font-black text-ink-1">{way.title}</div>
                        <div className="mt-0.5 text-[10.5px] text-ink-3">{way.sub}</div>
                      </div>
                    );
                  })}
                </div>
                <div
                  className="mt-3 flex items-center justify-between rounded-2xl border px-4 py-2.5 text-xs"
                  style={{ borderColor: "var(--hairline)", background: "var(--surface-card-solid)" }}
                >
                  <span className="font-bold text-ink-3">عبارت نمونه: «یه کاسه قورمه‌سبزی با هشت قاشق برنج»</span>
                  <span className="shrink-0 rounded-full bg-amber-brand px-2.5 py-0.5 text-[10.5px] font-black text-white">
                    تحلیل شد
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-wellness-sage/15 px-3 py-1 text-xs font-extrabold text-wellness-sage">
                <Sparkles className="h-3.5 w-3.5" />
                صفحه‌ی نتیجه‌ی وعده (Result Card)
              </span>
              <h4 className="text-xl font-black text-ink-1">
                پروتئین، فیبر و امتیاز تغذیه؛ شفاف و بدون سرزنش
              </h4>
              <p className="text-sm leading-7 text-ink-2">
                هر وعده روی یک بشقاب بصری آرام نمایش داده می‌شود. علاوه بر کالری، سهم پروتئین و
                فیبر وعده در هدف روزانه سنجیده شده و یک نکته‌ی کوتاه و کاربردی (بر پایه‌ی بشقاب
                سالم هاروارد و WHO) کنار آن قرار می‌گیرد.
              </p>
              <ul className="space-y-1.5 text-xs font-bold text-ink-2">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-wellness-sage" /> رنگ ثابت درشت‌مغذی‌ها در سراسر اپ (اناری · زعفرانی · فیروزه‌ای)</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-wellness-sage" /> امکان افزودن غذای دوم به همین وعده قبل از ذخیره</li>
              </ul>
            </div>

            {/* Visual Mockup of Noura's Result Screen */}
            <div className="lg:col-span-7">
              <div
                className="noura-solid-card mx-auto max-w-lg rounded-[1.75rem] p-5"
                style={{ background: "var(--surface-page)" }}
              >
                <div className="flex flex-col items-center gap-4 sm:flex-row">
                  <div
                    className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full p-3"
                    style={{
                      background:
                        "radial-gradient(circle, var(--surface-accent-strong), var(--surface-accent))",
                    }}
                  >
                    <img
                      src={assetPath("/meals/lunch.png")}
                      alt="چلوکباب کوبیده"
                      className="h-20 w-20 object-contain"
                    />
                  </div>
                  <div className="flex-1 text-center sm:text-right">
                    <div className="text-xs font-bold text-ink-3">وعده‌ی ناهار • تطبیق با جدول بومی</div>
                    <div className="mt-1 text-lg font-black text-ink-1">چلوکباب کوبیده با گوجه کبابی</div>
                    <div className="mt-1 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                      <span className="text-xl font-black text-teal-brand">{faNum(645)} کالری</span>
                      <span className="rounded-full bg-wellness-sage/15 px-2.5 py-0.5 text-[11px] font-extrabold text-wellness-sage">
                        امتیاز تغذیه: {faNum(74)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="noura-solid-card rounded-2xl p-3">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-macro-protein">پروتئین وعده</span>
                      <span className="font-black text-ink-1">{faNum(33)} گرم (مطلوب)</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-macro-protein/15">
                      <div className="h-full w-[82%] rounded-full bg-macro-protein" />
                    </div>
                  </div>
                  <div className="noura-solid-card rounded-2xl p-3">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-wellness-sage">فیبر وعده</span>
                      <span className="font-black text-ink-1">{faNum(3.4)} گرم</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-wellness-sage/15">
                      <div className="h-full w-[38%] rounded-full bg-wellness-sage" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-brand/10 px-3 py-1 text-xs font-extrabold text-teal-brand">
                <TrendingDown className="h-3.5 w-3.5" />
                نمودارهای روند ۷ و ۳۰ روزه (تاریخچه)
              </span>
              <h4 className="text-xl font-black text-ink-1">
                پیشرفت در روند چند هفته دیده می‌شود، نه نوسان یک روز
              </h4>
              <p className="text-sm leading-7 text-ink-2">
                روزهای ثبت‌نشده هرگز صفر نمایش داده نمی‌شوند تا نمودار واقعی بماند. در کنار روند
                وزن، استمرار روزانه، قدم‌های Health Connect و کیفیت خواب در یک نگاه آرام جمع
                می‌شوند.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setTrendRange("7d")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                    trendRange === "7d"
                      ? "bg-teal-brand text-white"
                      : "bg-ink-1/[0.06] text-ink-2"
                  }`}
                >
                  نمای ۷ روزه
                </button>
                <button
                  type="button"
                  onClick={() => setTrendRange("30d")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                    trendRange === "30d"
                      ? "bg-teal-brand text-white"
                      : "bg-ink-1/[0.06] text-ink-2"
                  }`}
                >
                  نمای ۳۰ روزه
                </button>
              </div>
            </div>

            {/* Real Right-to-Left SVG Calm Trend Chart */}
            <div className="lg:col-span-7">
              <div
                className="noura-solid-card mx-auto max-w-lg rounded-[1.75rem] p-5"
                style={{ background: "var(--surface-page)" }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-extrabold text-teal-brand">روند وزن شما</div>
                    <div className="text-[11px] text-ink-3">
                      {trendRange === "7d" ? "کاهش آرام ۱٫۰ کیلو در ۷ روز اخیر" : "کاهش پایدار ۲٫۴ کیلو در ۳۰ روز اخیر"}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-brand/15 px-2.5 py-1 text-[11px] font-black text-ink-1">
                      <Flame className="h-3.5 w-3.5 text-amber-brand" />
                      {faNum(14)} روز استمرار
                    </span>
                  </div>
                </div>

                <svg viewBox="0 0 312 104" className="h-36 w-full overflow-visible">
                  <defs>
                    <linearGradient id="nouraTrendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgb(var(--teal-rgb))" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="rgb(var(--teal-rgb))" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {/* Target dashed guideline */}
                  <line
                    x1="12"
                    y1="74"
                    x2="300"
                    y2="74"
                    stroke="rgba(13,66,77,0.22)"
                    strokeDasharray="4 4"
                  />
                  {/* Soft area fill */}
                  <polygon
                    points={`${pts[0].x},86 ${polyline} ${pts[pts.length - 1].x},86`}
                    fill="url(#nouraTrendFill)"
                  />
                  {/* Smooth trend line */}
                  <polyline
                    fill="none"
                    stroke="rgb(var(--teal-rgb))"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polyline}
                  />
                  {pts.map((p, idx) => (
                    <g key={idx}>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={idx === pts.length - 1 ? 5.5 : 4}
                        fill={idx === pts.length - 1 ? "#FF8F00" : "rgb(var(--teal-rgb))"}
                        stroke="var(--surface-card-solid)"
                        strokeWidth="2"
                      />
                      <text
                        x={p.x}
                        y="98"
                        textAnchor="middle"
                        className="fill-ink-3 text-[9px] font-bold"
                      >
                        {p.label}
                      </text>
                    </g>
                  ))}
                </svg>

                <div className="mt-2 flex items-center justify-between border-t pt-2.5 text-xs" style={{ borderColor: "var(--hairline)" }}>
                  <span className="inline-flex items-center gap-1.5 font-bold text-wellness-sage">
                    <HeartPulse className="h-4 w-4" />
                    میانگین قدم: {faNum(8430)} قدم / روز
                  </span>
                  <span className="text-[11px] font-bold text-ink-3">زمان: راست به چپ</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
