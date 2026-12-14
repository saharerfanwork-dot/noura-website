"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ShinyText } from "../../components/reactbits/ShinyText";
import { DIET_PLANS } from "../../data/nouraData";
import { faNum } from "../../lib/format";

type CatalogFilter = "all" | "live" | "local" | "soon";

const CATALOG_GROUPS: {
  id: string;
  title: string;
  tag: "live" | "local" | "soon";
  badge: string;
  items: string[];
}[] = [
  {
    id: "food",
    title: "تغذیه و هوش مصنوعی",
    tag: "live",
    badge: "آماده در اپ",
    items: [
      "ثبت وعده با عکس غذا + تنظیم اندازه‌ی سهم",
      "گفتار طبیعی فارسی با درک مکث (۲٫۶ ثانیه)",
      "جستجوی آنی در ۲٬۲۲۸ غذای بومی ایرانی",
      "۳٬۲۸۵ ماده‌ی پایه تطبیق‌یافته با USDA",
      "دستیار «چه بخورم؟» (آشپزخانه و سفارش بیرون)",
      "امتیاز تغذیه‌ای مستند و پیگیری فیبر روزانه",
      "غذاهای اخیر، نشان‌شده و ثبت دستی کالری",
    ],
  },
  {
    id: "local-privacy",
    title: "پایش محرمانه روی گوشی",
    tag: "local",
    badge: "فقط روی گوشی شما",
    items: [
      "گزارش شبانه‌ی خواب (نظم، بدهی و فاصله‌ی شام تا خواب)",
      "تفکیک خواب اندازه‌گیری‌شده از ثبت دستی",
      "چرخه‌ی قاعدگی اختیاری با تقویم ۵ هفته‌ای (WHO)",
      "راهنمای تغذیه‌ای هر فاز چرخه بدون ارسال به AI",
      "ذخیره‌ی محلی عکس کامل غذاها و تصویر پروفایل",
      "معماری آفلاین‌محور (SQLite در اندروید / IndexedDB در وب)",
    ],
  },
  {
    id: "daily-habits",
    title: "حرکت، فستینگ و انگیزه",
    tag: "live",
    badge: "آماده در اپ",
    items: [
      "۴ الگوی آزاد روزه‌داری متناوب (۱۲:۱۲ تا ۱۸:۶)",
      "ردیاب آب روزانه با واحد لیوان یا میلی‌لیتر",
      "۸۳ فعالیت ورزشی با محاسبه‌ی علمی MET",
      "اتصال خواندنی به Health Connect (قدم، تمرین، وزن)",
      "هدف قدم هوشمند بر پایه‌ی Lancet 2022",
      "امتیاز روزانه (تا ۱۳۰)، ۵ سطح و لیگ هفتگی ۲۰ نفره",
      "۹ الگوی غذایی علمی و ۸ درس ۲ دقیقه‌ای با آزمون",
    ],
  },
  {
    id: "upcoming",
    title: "در راه (انتشار مرحله‌ای)",
    tag: "soon",
    badge: "به‌زودی",
    items: [
      "همگام‌سازی ابری رمزنگاری‌شده‌ی خواب و چرخه",
      "پرداخت درون‌برنامه‌ای نورا پرو در کافه‌بازار و مایکت",
      "انتشار رسمی لینک‌های تاییدشده‌ی کافه‌بازار و مایکت",
      "اعلام نشانی ایمیل اختصاصی پشتیبانی پیش از انتشار استورها",
    ],
  },
];

/**
 * Chapters 05 & 06 — Pure Typographic Swiss Catalog & Paginated 9-Diet Carousel.
 * Powered by ReactBits `AnimatedList` (staggered filter reveal) and `ShinyText`
 * (refined sweeping sheen across the active diet focus badge).
 */
export const SwissCatalogAndSlider: React.FC = () => {
  const [filter, setFilter] = useState<CatalogFilter>("all");
  const [dietIdx, setDietIdx] = useState(0);

  const visibleGroups = CATALOG_GROUPS.filter((g) => {
    if (filter === "all") return true;
    return g.tag === filter;
  });

  const activeDiet = DIET_PLANS[dietIdx];
  const nextDiet = DIET_PLANS[(dietIdx + 1) % DIET_PLANS.length];

  const prevDiet = () => setDietIdx((i) => (i - 1 + DIET_PLANS.length) % DIET_PLANS.length);
  const goNextDiet = () => setDietIdx((i) => (i + 1) % DIET_PLANS.length);

  return (
    <>
      {/* ── CHAPTER 05: PURE TYPOGRAPHIC SWISS CAPABILITY CATALOG (AnimatedList) ── */}
      <section
        id="catalog"
        className="border-b py-14 sm:py-20 lg:py-24"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="text-xs font-extrabold text-ink-4 lg:col-span-3">
              ۰۵ — فهرست شفاف امکانات
            </div>
            <div className="lg:col-span-9">
              <h2 className="text-2xl font-black leading-[1.35] text-ink-1 sm:text-3xl lg:text-4xl">
                تمام آنچه امروز در نورا آماده است — و آنچه با شفافیت کامل در راه است.
              </h2>

              <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="فیلتر فهرست">
                {[
                  { id: "all" as CatalogFilter, label: "همه‌ی بخش‌ها" },
                  { id: "live" as CatalogFilter, label: "آماده در اپ" },
                  { id: "local" as CatalogFilter, label: "فقط روی گوشی شما" },
                  { id: "soon" as CatalogFilter, label: "در راه (به‌زودی)" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`rounded-full border px-4 py-1.5 text-xs font-extrabold transition ${
                      filter === f.id
                        ? "border-teal-brand bg-teal-brand text-white"
                        : "border-ink-1/15 text-ink-2 hover:border-teal-brand"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            key={filter}
            className="mt-12 grid grid-cols-1 gap-x-10 gap-y-12 border-t pt-10 md:grid-cols-2"
            style={{ borderColor: "var(--hairline)" }}
          >
            {visibleGroups.map((group, gIdx) => (
              <div
                key={group.id}
                className="rb-list-item grid grid-cols-1 gap-4 sm:grid-cols-12"
                style={{ animationDelay: `${gIdx * 70}ms` }}
              >
                <div className="sm:col-span-5">
                  <h3 className="text-base font-black text-ink-1">{group.title}</h3>
                  <span
                    className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${
                      group.tag === "soon"
                        ? "border border-dashed border-ink-3/50 text-ink-3"
                        : group.tag === "local"
                        ? "bg-wellness-cycle/12 text-wellness-cycle"
                        : "bg-teal-brand/10 text-teal-brand"
                    }`}
                  >
                    {group.badge}
                  </span>
                </div>
                <ul className="space-y-2.5 text-xs font-medium leading-6 text-ink-3 sm:col-span-7 sm:text-[13px]">
                  {group.items.map((item, idx) => (
                    <li
                      key={idx}
                      className="rb-list-item"
                      style={{ animationDelay: `${gIdx * 60 + idx * 35}ms` }}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CHAPTER 06: PAGINATED 9-DIET CAROUSEL (ReactBits ShinyText) ─────── */}
      <section
        id="diets-carousel"
        className="border-b py-14 sm:py-20 lg:py-24"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="text-xs font-extrabold text-ink-4 lg:col-span-4">
              ۰۶ — الگوهای غذایی علمی بخش «کشف»
            </div>
            <div className="lg:col-span-8">
              <p className="max-w-xl text-sm leading-7 text-ink-2 sm:text-base">
                به‌جای شعارهای تبلیغاتی، نورا ۹ الگوی تغذیه‌ای مستند جهانی را با محدوده‌ی
                درشت‌مغذی‌ها، توصیه‌های روزانه و هشدارهای پزشکی شفاف در اختیار شما می‌گذارد.
              </p>
            </div>
          </div>

          <div
            key={activeDiet.id}
            className="rb-list-item mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12"
          >
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: activeDiet.accentColor }}
                />
                <ShinyText text={activeDiet.focusFa} className="text-xs font-black" />
              </div>

              <h3 className="mt-3 text-2xl font-black leading-snug text-ink-1 sm:text-3xl lg:text-4xl">
                «{activeDiet.nameFa}» — {activeDiet.tagline}
              </h3>

              <div className="mt-6 space-y-3 text-sm leading-7 text-ink-2">
                <p>
                  <strong className="text-ink-1">مناسب برای: </strong>
                  {activeDiet.bestForFa}
                </p>
                <p>
                  <strong className="text-ink-1">نسبت درشت‌مغذی‌ها: </strong>
                  {activeDiet.macrosFa}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {activeDiet.daily.map((d, i) => (
                  <span
                    key={i}
                    className="rounded-full border px-3 py-1 text-xs font-bold text-ink-2"
                    style={{
                      borderColor: "var(--hairline)",
                      background: "var(--surface-card-solid)",
                    }}
                  >
                    {d}
                  </span>
                ))}
              </div>

              {activeDiet.cautionFa && (
                <p className="mt-4 text-xs font-bold leading-6 text-amber-brand">
                  تذکر ایمنی: {activeDiet.cautionFa}
                </p>
              )}

              <div className="mt-6">
                <div className="text-xs font-black text-ink-1">{activeDiet.nameFa}</div>
                <div className="mt-0.5 text-xs text-ink-4">{activeDiet.sourceFa}</div>
              </div>
            </div>

            <div
              className="hidden cursor-pointer flex-col justify-between border-r pr-8 opacity-35 transition-opacity hover:opacity-75 lg:col-span-5 lg:flex"
              style={{ borderColor: "var(--hairline)" }}
              onClick={goNextDiet}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") goNextDiet();
              }}
              aria-label={`مشاهده‌ی الگوی بعدی: ${nextDiet.nameFa}`}
            >
              <div>
                <div className="text-xs font-extrabold text-ink-3">الگوی بعدی ←</div>
                <div className="mt-3 text-2xl font-black leading-snug text-ink-1">
                  «{nextDiet.nameFa}» — {nextDiet.tagline}
                </div>
                <p className="mt-4 text-xs leading-6 text-ink-3">{nextDiet.bestForFa}</p>
              </div>
              <div className="text-xs font-bold text-ink-4">{nextDiet.sourceFa}</div>
            </div>
          </div>

          <div
            className="mt-10 flex items-center justify-between border-t pt-5"
            style={{ borderColor: "var(--hairline)" }}
          >
            <div className="font-mono text-sm font-black tabular-nums text-ink-1">
              ۰{faNum(dietIdx + 1)} — ۰{faNum(DIET_PLANS.length)}
            </div>
            <div className="flex items-center gap-6 text-xs font-black sm:text-sm">
              <button
                type="button"
                onClick={prevDiet}
                className="inline-flex items-center gap-1.5 text-ink-2 transition hover:text-teal-brand"
              >
                <ArrowRight className="h-4 w-4" />
                <span>قبلی</span>
              </button>
              <button
                type="button"
                onClick={goNextDiet}
                className="inline-flex items-center gap-1.5 text-teal-brand transition hover:text-amber-brand"
              >
                <span>بعدی</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
