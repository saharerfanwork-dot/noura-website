"use client";

import React, { useEffect, useRef, useState } from "react";
import { CountUp } from "../../components/reactbits/CountUp";
import { faNum } from "../../lib/format";

const PRINCIPLES = [
  {
    num: 1,
    text: "هیچ غذایی ممنوع نیست؛ نورا با زبان آرام و بدون قضاوت کنار شماست و هرگز به‌خاطر یک وعده‌ی پرکالری شما را سرزنش یا جریمه نمی‌کند.",
  },
  {
    num: 2,
    text: "سقف‌های ایمنی واقعی: هدف کالری هرگز زیر ۱٬۲۰۰ برای زنان و ۱٬۵۰۰ برای مردان نمی‌رود، کاهش وزن بیش از ۱٪ در هفته مجاز نیست و کاهش زیر BMI ۱۸٫۵ مسدود می‌شود.",
  },
  {
    num: 3,
    text: "ساخته‌شده برای سفره‌ی ایرانی: از کف دست سنگک و کاسه‌ی قورمه‌سبزی تا کشک بادمجان و چلوکباب — با جدول بومی تطبیق‌یافته با USDA.",
  },
  {
    num: 4,
    text: "آفلاین‌محور و محرمانه: عکس کامل غذاها، خواب شبانه و چرخه‌ی قاعدگی فقط روی گوشی شما می‌مانند و هرگز به هوش مصنوعی یا تبلیغ‌دهندگان داده نمی‌شوند.",
  },
  {
    num: 5,
    text: "شفافیت کامل درباره‌ی امروز و فردا: هیچ قابلیت در دست ساختی به‌جای امکانات آماده معرفی نمی‌شود و نورا هرگز ادعای تشخیص یا درمان پزشکی ندارد.",
  },
];

/**
 * Chapter 04 — Monumental Scientific Stat & Scroll-Spotlight Manifesto.
 * Powered by ReactBits `CountUp` (`۹`) and `ScrollReveal`-inspired scroll focal
 * spotlight (unfocused rows muted + gentle blur → crisp 100% focus on scroll/click).
 */
export const ScrollManifesto: React.FC<{ onNavigateScience: () => void }> = ({
  onNavigateScience,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-idx"));
            if (!Number.isNaN(idx)) setActiveIndex(idx);
          }
        });
      },
      { rootMargin: "-36% 0px -42% 0px", threshold: 0.1 }
    );

    rowRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="manifesto"
      className="border-b py-14 sm:py-20 lg:py-24"
      style={{ borderColor: "var(--hairline)" }}
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Top Monumental Stat Row (ReactBits CountUp) */}
        <div className="border-b pb-10" style={{ borderColor: "var(--hairline)" }}>
          <div className="text-xs font-extrabold text-ink-4">۰۴ — مبنای علمی و فلسفه‌ی نورا</div>
          <div className="mt-2 flex flex-wrap items-baseline gap-5">
            <span className="text-7xl font-black leading-none text-teal-brand sm:text-8xl lg:text-[7rem]">
              <CountUp end={9} duration={1100} />
            </span>
            <span className="text-xl font-black text-ink-1 sm:text-2xl">
              الگوی غذایی علمی، ۸ درس ۲ دقیقه‌ای و صفر ادعای تبلیغاتی
            </span>
          </div>
        </div>

        {/* Asymmetrical Credentials + 4 Architectural Plates */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-black leading-snug text-ink-1 sm:text-3xl">
              منابع علمی،
              <br />
              نه شعارهای رژیمی.
            </h2>
          </div>

          <div className="lg:col-span-7">
            <p className="text-sm leading-8 text-ink-2 sm:text-base">
              تمامی فرمول‌ها، محدوده‌های ایمنی، امتیاز تغذیه‌ای وعده‌ها و برنامه‌های بخش «کشف»
              در نورا بر پایه‌ی مراجع معتبر تغذیه و سلامت عمومی تنظیم شده‌اند. نورا جایگزین
              پزشک یا متخصص تغذیه نیست و این موضوع را با شفافیت کامل اعلام می‌کند.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { mark: "M–SJ", title: "میفلین–سن‌ژئور", sub: "محاسبه‌ی BMR و TDEE" },
                { mark: "WHO", title: "سازمان جهانی بهداشت", sub: "فیبر، قند، BMI و چرخه" },
                { mark: "USDA", title: "مرجع غذایی آمریکا", sub: "تطبیق داده‌های غذایی" },
                { mark: "ISSN", title: "ISSN و Lancet", sub: "پروتئین و هدف قدم" },
              ].map((plate) => (
                <div
                  key={plate.mark}
                  className="flex min-h-[124px] flex-col justify-between rounded-2xl border p-3.5 transition-transform duration-300 hover:-translate-y-1"
                  style={{
                    background: "var(--surface-card-solid)",
                    borderColor: "var(--hairline-strong)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-black text-teal-brand">
                      {plate.mark}
                    </span>
                    <span className="text-base font-black text-amber-brand">*</span>
                  </div>
                  <div>
                    <div className="text-xs font-black text-ink-1">{plate.title}</div>
                    <div className="mt-0.5 text-[10.5px] leading-4 text-ink-3">{plate.sub}</div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={onNavigateScience}
              className="mt-5 inline-flex items-center gap-1.5 border-b-2 pb-1 text-xs font-black text-teal-brand transition hover:opacity-80"
              style={{ borderColor: "rgb(var(--teal-rgb))" }}
            >
              مطالعه‌ی کامل منابع علمی و آزمون درس‌های ۲ دقیقه‌ای ←
            </button>
          </div>
        </div>

        {/* 5 Hairline-Divided ScrollReveal Spotlight Rows (`1` to `5`) */}
        <div className="mt-16 border-t" style={{ borderColor: "var(--hairline)" }}>
          {PRINCIPLES.map((row, idx) => {
            const focused = activeIndex === idx;
            return (
              <button
                key={row.num}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                data-idx={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="grid w-full grid-cols-12 items-baseline gap-4 border-b py-7 text-right transition-all duration-500 sm:py-9"
                style={{
                  borderColor: "var(--hairline)",
                  opacity: focused ? 1 : 0.36,
                  filter: focused ? "blur(0px)" : "blur(0.6px)",
                  transform: focused ? "translateX(0px)" : "translateX(6px)",
                }}
              >
                <div className="hidden lg:col-span-5 lg:block" />

                <div className="col-span-2 lg:col-span-2">
                  <span
                    className={`text-3xl font-black tabular-nums sm:text-4xl ${
                      focused ? "text-teal-brand" : "text-ink-3"
                    }`}
                  >
                    {faNum(row.num)}
                  </span>
                </div>

                <div className="col-span-10 lg:col-span-5">
                  <p className="text-sm font-bold leading-8 text-ink-1 sm:text-base">
                    {row.text}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
