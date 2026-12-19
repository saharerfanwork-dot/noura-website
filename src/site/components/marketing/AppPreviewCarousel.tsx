"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PhoneMockupFrame } from "./PhoneMockupFrame";

interface PreviewSlide {
  id: string;
  title: string;
  caption: string;
  src: string;
}

const PREVIEW_SLIDES: PreviewSlide[] = [
  {
    id: "home",
    title: "داشبورد روزانه",
    caption: "خلاصه‌ی کالری باقی‌مانده، درشت‌مغذی‌ها و تقویم روزهای هفته در یک نگاه آرام.",
    src: "/images/nora-app/home-dashboard.png",
  },
  {
    id: "diary",
    title: "دفترچه‌ی غذا",
    caption: "ثبت وعده‌ها با عکس، صدا و نوشتن فارسی همراه با امتیاز روزانه‌ی تغذیه.",
    src: "/images/nora-app/food-diary.png",
  },
  {
    id: "quick-log",
    title: "منوی ثبت سریع",
    caption: "دسترسی یک‌لمسی به خواب، چرخه، ورزش، وزن، آب، فستینگ و ثبت غذا.",
    src: "/images/nora-app/food-log-options.png",
  },
  {
    id: "discover",
    title: "بخش کشف",
    caption: "درس‌های کوتاه علمی ۲ دقیقه‌ای برای شناخت بهتر تغذیه و عادت‌های روزمره.",
    src: "/images/nora-app/discover-hub.png",
  },
  {
    id: "diets",
    title: "برنامه‌های غذایی",
    caption: "انتخاب از میان الگوهای معتبر مانند WHO، USDA، DASH، مدیترانه‌ای و MIND.",
    src: "/images/nora-app/diet-plans.png",
  },
  {
    id: "what-to-eat",
    title: "چه بخورم؟",
    caption: "پیشنهاد آشپزی در خانه، سفارش بیرون یا پیشنهاد سریع هماهنگ با کالری امروز.",
    src: "/images/nora-app/what-to-eat.png",
  },
  {
    id: "sleep",
    title: "پایش خواب",
    caption: "مرور مدت خواب، درصد هدف و روند شبانه در سه تب روز، روند و برنامه.",
    src: "/images/nora-app/sleep-tracker.png",
  },
  {
    id: "cycle",
    title: "چرخه‌ی قاعدگی",
    caption: "نمایش روز چرخه، تقویم و گزارش در فضایی محرمانه و قابل اعتماد.",
    src: "/images/nora-app/cycle-tracker.png",
  },
  {
    id: "fasting",
    title: "فستینگ متناوب",
    caption: "ساعت ۲۴ ساعته با انتخاب الگوهای ۱۲:۱۲، ۱۴:۱۰، ۱۶:۸ و ۱۸:۶.",
    src: "/images/nora-app/fasting-tracker.png",
  },
  {
    id: "exercise",
    title: "ورزش و حرکت",
    caption: "جست‌وجوی فعالیت‌های ورزشی و همگام‌سازی خواندنی با Health Connect.",
    src: "/images/nora-app/exercise-tracker.png",
  },
  {
    id: "stats",
    title: "آمار و تقویم ماهانه",
    caption: "پیگیری استمرار و میانگین‌ها روی تقویم حلقه‌ای شمسی.",
    src: "/images/nora-app/stats-reports.png",
  },
  {
    id: "points",
    title: "امتیازها و لیگ هفته",
    caption: "انگیزه‌سازی سالم با امتیاز، سطح و رقابت دوستانه‌ی هفتگی.",
    src: "/images/nora-app/points-league.png",
  },
];

/**
 * Section D: Interactive preview carousel showing genuine screenshots captured
 * directly from the installed Nora Android application.
 */
export const AppPreviewCarousel: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = PREVIEW_SLIDES[activeIndex];
  const prevIdx =
    (activeIndex - 1 + PREVIEW_SLIDES.length) % PREVIEW_SLIDES.length;
  const nextIdx = (activeIndex + 1) % PREVIEW_SLIDES.length;

  const goPrev = () => setActiveIndex(prevIdx);
  const goNext = () => setActiveIndex(nextIdx);

  return (
    <section
      id="app-preview"
      className="border-t border-[#1D1A18]/8 bg-[#FFF4E9] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-extrabold tracking-wide text-[#0D424D]">
            پیش‌نمایش واقعی اپلیکیشن
          </div>
          <h2 className="mt-3 text-[clamp(1.75rem,3.6vw,2.7rem)] font-black leading-tight text-[#1D1A18]">
            تصاویری مستقیم از محیط واقعی نورا روی اندروید
          </h2>
          <p className="mt-3 text-sm leading-7 text-[#1D1A18]/65">
            تمام نماهای زیر بدون بازسازی گرافیکی و مستقیماً از نسخه‌ی نصب‌شده‌ی
            اپلیکیشن موبایل نورا ثبت شده‌اند.
          </p>
        </div>

        {/* Category Pills */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {PREVIEW_SLIDES.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? "bg-[#0D424D] text-white"
                    : "border border-[#1D1A18]/10 bg-white text-[#1D1A18]/72 hover:border-[#FE8B03]"
                }`}
              >
                {slide.title}
              </button>
            );
          })}
        </div>

        {/* 3-Phone Showcase Stage */}
        <div className="relative mt-12 flex items-center justify-center gap-6 lg:gap-10">
          <button
            type="button"
            onClick={goPrev}
            aria-label="صفحه‌ی قبلی"
            className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#1D1A18]/12 bg-white text-[#1D1A18] shadow-sm transition hover:border-[#FE8B03] hover:text-[#FE8B03] sm:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="hidden opacity-45 transition md:block">
            <button
              type="button"
              onClick={goPrev}
              className="focus:outline-none"
              aria-label={`مشاهده‌ی ${PREVIEW_SLIDES[prevIdx].title}`}
            >
              <PhoneMockupFrame
                src={PREVIEW_SLIDES[prevIdx].src}
                alt={PREVIEW_SLIDES[prevIdx].title}
                size="sm"
              />
            </button>
          </div>

          <div className="shrink-0">
            <PhoneMockupFrame
              src={current.src}
              alt={current.title}
              size="lg"
            />
          </div>

          <div className="hidden opacity-45 transition md:block">
            <button
              type="button"
              onClick={goNext}
              className="focus:outline-none"
              aria-label={`مشاهده‌ی ${PREVIEW_SLIDES[nextIdx].title}`}
            >
              <PhoneMockupFrame
                src={PREVIEW_SLIDES[nextIdx].src}
                alt={PREVIEW_SLIDES[nextIdx].title}
                size="sm"
              />
            </button>
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="صفحه‌ی بعدی"
            className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#1D1A18]/12 bg-white text-[#1D1A18] shadow-sm transition hover:border-[#FE8B03] hover:text-[#FE8B03] sm:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>

        {/* Active Slide Info + Mobile Controls */}
        <div className="mx-auto mt-8 max-w-lg text-center">
          <h3 className="text-xl font-black text-[#1D1A18]">{current.title}</h3>
          <p className="mt-2 text-sm leading-7 text-[#1D1A18]/70">
            {current.caption}
          </p>

          <div className="mt-5 flex items-center justify-center gap-3 sm:hidden">
            <button
              type="button"
              onClick={goPrev}
              aria-label="صفحه‌ی قبلی"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1D1A18]/15 bg-white text-[#1D1A18]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="صفحه‌ی بعدی"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1D1A18]/15 bg-white text-[#1D1A18]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
