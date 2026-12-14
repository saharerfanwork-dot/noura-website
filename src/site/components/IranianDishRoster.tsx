"use client";

import React, { useState } from "react";
import { CornerDownLeft, SlidersHorizontal } from "lucide-react";
import { CountUp } from "../../components/reactbits/CountUp";
import { TiltedCard } from "../../components/reactbits/TiltedCard";
import { PERSIAN_DISHES } from "../../data/nouraData";
import { faNum } from "../../lib/format";

/**
 * Chapter 02 — Living Iranian Dish Roster.
 * Powered by ReactBits `TiltedCard` (3D perspective cursor tilt on the live dish
 * specimen) and `CountUp` (monumental ۲٬۲۲۸ / ۳٬۲۸۵ database counters).
 */
export const IranianDishRoster: React.FC<{ onJumpToSpreads: () => void }> = ({
  onJumpToSpreads,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [portionScale, setPortionScale] = useState(1);

  const dish = PERSIAN_DISHES[activeIdx];
  const kcal = Math.round(dish.kcal * portionScale);
  const protein = Math.round(dish.protein * portionScale);
  const carbs = Math.round(dish.carbs * portionScale);
  const fat = Math.round(dish.fat * portionScale);
  const fiber = Number((dish.fiber * portionScale).toFixed(1));

  return (
    <section
      id="dish-roster"
      className="scroll-mt-24 border-b py-14 sm:py-20 lg:py-24"
      style={{ borderColor: "var(--hairline)" }}
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Top Utility Strip */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b pb-4 text-xs font-extrabold text-ink-3"
          style={{ borderColor: "var(--hairline)" }}
        >
          <span>۰۲ — بانک غذای بومی نورا</span>
          <span className="text-teal-brand">۲٬۲۲۸ غذای ایرانی • ۳٬۲۸۵ ماده‌ی پایه • تطبیق USDA</span>
        </div>

        {/* Asymmetrical Roster + ReactBits TiltedCard Specimen */}
        <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:mt-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-4 text-xs font-extrabold text-ink-3">
              هر وعده‌ی ایرانی را با واحد خانگی واقعی خودش بشناسید (روی هر غذا بروید یا لمس کنید):
            </div>

            <div className="divide-y" style={{ borderColor: "var(--hairline)" }}>
              {PERSIAN_DISHES.map((item, idx) => {
                const isActive = activeIdx === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => {
                      setActiveIdx(idx);
                      setPortionScale(1);
                    }}
                    onClick={() => {
                      setActiveIdx(idx);
                      setPortionScale(1);
                    }}
                    className="group flex w-full items-center justify-between gap-4 py-4 text-right transition-colors sm:py-5"
                    style={{ borderColor: "var(--hairline)" }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold tabular-nums text-ink-4">
                          ۰{faNum(idx + 1)}
                        </span>
                        <span
                          className={`text-lg font-black transition-colors sm:text-2xl ${
                            isActive
                              ? "text-teal-brand"
                              : "text-ink-2 group-hover:text-ink-1"
                          }`}
                        >
                          {item.nameFa}
                        </span>
                      </div>

                      <div
                        className={`mt-1 mr-7 flex items-center gap-1.5 text-xs font-bold transition-opacity ${
                          isActive ? "text-amber-brand opacity-100" : "text-ink-4 opacity-70"
                        }`}
                      >
                        <CornerDownLeft className="h-3.5 w-3.5 shrink-0" />
                        <span>{item.portionFa}</span>
                      </div>
                    </div>

                    <div className="shrink-0 text-left">
                      <div
                        className={`text-sm font-black tabular-nums sm:text-base ${
                          isActive ? "text-ink-1" : "text-ink-3"
                        }`}
                      >
                        {faNum(item.kcal)} کالری
                      </div>
                      <div className="text-[11px] font-bold text-ink-4">{item.mealLabel}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Left (RTL End): ReactBits TiltedCard 3D Perspective Specimen */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <TiltedCard rotateAmplitude={6.5} scaleOnHover={1.015} restingTiltDeg={-1}>
              <div
                className="noura-solid-card relative overflow-hidden rounded-[2rem] p-5 sm:p-6"
                style={{ borderColor: "var(--hairline-strong)" }}
              >
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="text-teal-brand">{dish.mealLabel} • نمونه از جدول نورا</span>
                  <span className="rounded-full bg-wellness-sage/15 px-2.5 py-0.5 text-[11px] text-wellness-sage">
                    امتیاز {faNum(dish.score)} ({dish.scoreBand})
                  </span>
                </div>

                <div
                  className="mt-4 flex items-center justify-center rounded-[1.5rem] py-6"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 45%, var(--surface-accent-strong), var(--surface-accent) 72%)",
                  }}
                >
                  <img
                    src={dish.image}
                    alt={dish.nameFa}
                    className="h-32 w-32 object-contain drop-shadow-md transition-transform duration-300"
                  />
                </div>

                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <h3 className="text-lg font-black text-ink-1">{dish.nameFa}</h3>
                  <div className="shrink-0">
                    <span className="text-2xl font-black tabular-nums text-amber-brand">
                      {faNum(kcal)}
                    </span>
                    <span className="mr-1 text-xs font-bold text-ink-3">کالری</span>
                  </div>
                </div>

                {/* Fixed-Role Macro Bars */}
                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="border-t-2 border-macro-protein pt-2">
                    <div className="font-black tabular-nums text-ink-1">{faNum(protein)} گ</div>
                    <div className="text-[11px] font-bold text-macro-protein">پروتئین</div>
                  </div>
                  <div className="border-t-2 border-macro-carb pt-2">
                    <div className="font-black tabular-nums text-ink-1">{faNum(carbs)} گ</div>
                    <div className="text-[11px] font-bold" style={{ color: "var(--macro-carb-ink)" }}>
                      کربوهیدرات
                    </div>
                  </div>
                  <div className="border-t-2 border-macro-fat pt-2">
                    <div className="font-black tabular-nums text-ink-1">{faNum(fat)} گ</div>
                    <div className="text-[11px] font-bold text-macro-fat">چربی</div>
                  </div>
                </div>

                {/* Live Portion Scrubber */}
                <div className="mt-4 border-t pt-3.5" style={{ borderColor: "var(--hairline)" }}>
                  <div className="flex items-center justify-between text-[11.5px] font-bold text-ink-3">
                    <span className="inline-flex items-center gap-1.5">
                      <SlidersHorizontal className="h-3.5 w-3.5 text-teal-brand" />
                      تغییر اندازه‌ی سهم شما
                    </span>
                    <span className="tabular-nums text-teal-brand">
                      {faNum(Math.round(portionScale * 100))}٪ • فیبر {faNum(fiber)} گ
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={1.5}
                    step={0.1}
                    value={portionScale}
                    onChange={(e) => setPortionScale(parseFloat(e.target.value))}
                    aria-label="تنظیم سهم غذا"
                    className="mt-2 w-full accent-[#FF8F00]"
                  />
                </div>

                <p className="mt-3 text-xs leading-6 text-ink-3">{dish.tipFa}</p>
              </div>
            </TiltedCard>
          </div>
        </div>

        {/* Bottom Monumental Typographic Stat Split (ReactBits CountUp) */}
        <div
          className="mt-14 grid grid-cols-1 items-end gap-6 border-t pt-10 lg:mt-20 lg:grid-cols-12"
          style={{ borderColor: "var(--hairline)" }}
        >
          <div className="lg:col-span-6">
            <div className="text-xs font-extrabold text-ink-4">پایگاه داده‌ی بومی</div>
            <div className="mt-1 text-6xl font-black leading-none text-teal-brand sm:text-7xl lg:text-8xl">
              <CountUp end={2228} duration={1400} />
            </div>
          </div>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end lg:col-span-6">
            <div>
              <div className="text-base font-black text-ink-1 sm:text-lg">
                غذای بومی ایرانی و{" "}
                <span className="text-teal-brand">
                  <CountUp end={3285} duration={1500} />
                </span>{" "}
                ماده‌ی اولیه‌ی تطبیق‌یافته
              </div>
              <p className="mt-1 text-xs leading-6 text-ink-3 sm:text-sm">
                سیخ، کف دست، قاشق و کاسه — هر مقدار پیش از ثبت قابل ویرایش و اصلاح است.
              </p>
            </div>
            <button
              type="button"
              onClick={onJumpToSpreads}
              className="shrink-0 border-b-2 pb-1 text-xs font-black text-amber-brand transition hover:opacity-80"
              style={{ borderColor: "rgb(var(--accent-rgb))" }}
            >
              دیدن سایر قابلیت‌ها ↓
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
