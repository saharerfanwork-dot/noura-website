"use client";

import React, { useEffect, useState } from "react";
import { faNum } from "../../lib/format";
import {
  Camera,
  CheckCircle2,
  Flame,
  Mic,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { PERSIAN_DISHES } from "../../data/nouraData";
import { ForcedUiState } from "../../types/wireframe";
import { Dotted } from "./Dotted";

interface HeroSandboxProps {
  forcedState: ForcedUiState;
  onClearForcedState: () => void;
}

type SandboxTab = "photo" | "voice" | "dashboard";

export const HeroSandbox: React.FC<HeroSandboxProps> = ({
  forcedState,
  onClearForcedState,
}) => {
  const [tab, setTab] = useState<SandboxTab>("photo");
  const [dishIdx, setDishIdx] = useState(0);
  const [portionScale, setPortionScale] = useState(1);
  const [voiceActive, setVoiceActive] = useState(false);
  const [loggedToday, setLoggedToday] = useState(false);

  const dish = PERSIAN_DISHES[dishIdx];
  const scaledKcal = Math.round(dish.kcal * portionScale);
  const scaledProtein = Math.round(dish.protein * portionScale);
  const scaledCarbs = Math.round(dish.carbs * portionScale);
  const scaledFat = Math.round(dish.fat * portionScale);
  const scaledFiber = Number((dish.fiber * portionScale).toFixed(1));
  const scaledGrams = Math.round(dish.grams * portionScale);

  useEffect(() => {
    if (forcedState === "voice-listening") {
      setTab("voice");
      setVoiceActive(true);
    } else if (forcedState === "photo-result") {
      setTab("photo");
      setVoiceActive(false);
    }
  }, [forcedState]);

  const dailyTarget = 1950;
  const baseEaten = 780;
  const totalEaten = baseEaten + (loggedToday ? scaledKcal : 0);
  const remaining = Math.max(0, dailyTarget - totalEaten);
  const ringProgress = Math.min(1, totalEaten / dailyTarget);
  const circumference = 2 * Math.PI * 52;

  return (
    <div className="noura-card relative overflow-hidden rounded-[2rem] p-4 sm:p-5">
      {/* Top interactive mode bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: "var(--hairline)" }}>
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2 w-2 rounded-full bg-amber-brand" />
          <span className="text-xs font-extrabold text-teal-brand">
            آزمایش زنده — بدون نیاز به ثبت‌نام
          </span>
        </div>
        <div
          className="inline-flex rounded-full p-1"
          style={{ background: "var(--surface-inset)" }}
        >
          {[
            { id: "photo" as SandboxTab, label: "عکس غذا", icon: Camera },
            { id: "voice" as SandboxTab, label: "صدا و متن", icon: Mic },
            { id: "dashboard" as SandboxTab, label: "داشبورد", icon: TrendingUp },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  if (item.id !== "voice") setVoiceActive(false);
                  onClearForcedState();
                }}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-extrabold transition ${
                  active
                    ? "bg-teal-brand text-white shadow-sm"
                    : "text-ink-3 hover:text-ink-1"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dish selector chips */}
      <div className="mt-3.5 flex gap-1.5 overflow-x-auto pb-1">
        {PERSIAN_DISHES.slice(0, 4).map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setDishIdx(idx);
              setPortionScale(1);
              setLoggedToday(false);
            }}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
              dishIdx === idx
                ? "border-amber-brand bg-amber-brand/15 text-ink-1"
                : "border-transparent bg-ink-1/[0.04] text-ink-3 hover:text-ink-1"
            }`}
          >
            {item.mealLabel}: {item.nameFa.split(" ")[0]}
          </button>
        ))}
      </div>

      {/* TAB 1: Photo AI Scan */}
      {tab === "photo" && (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            {/* Dish Visual Plate */}
            <div
              className="relative flex flex-col items-center justify-center overflow-hidden rounded-[1.5rem] border p-4 sm:col-span-5"
              style={{
                background:
                  "radial-gradient(circle at 50% 42%, var(--surface-accent-strong), var(--surface-accent) 72%)",
                borderColor: "var(--hairline)",
              }}
            >
              {/* Animated scan beam */}
              <div
                aria-hidden="true"
                className="animate-scan-beam pointer-events-none absolute inset-x-4 top-2 h-0.5 rounded-full bg-amber-brand/80 shadow-[0_0_12px_#FF8F00]"
              />
              <img
                src={dish.image}
                alt={dish.nameFa}
                className="h-28 w-28 object-contain drop-shadow-md sm:h-32 sm:w-32"
              />
              <div
                className="mt-2 rounded-full px-3 py-1 text-[11px] font-bold backdrop-blur-md"
                style={{ background: "var(--surface-card-solid)", color: "rgb(var(--teal-rgb))" }}
              >
                {dish.sourceLabel}
              </div>
            </div>

            {/* Result Breakdown */}
            <div className="flex flex-col justify-between sm:col-span-7">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold text-ink-3">{dish.mealLabel}</span>
                    <h3 className="text-base font-black leading-snug text-ink-1 sm:text-lg">
                      {dish.nameFa}
                    </h3>
                  </div>
                  <span
                    className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold"
                    style={{
                      background: "rgba(94, 124, 76, 0.14)",
                      color: "rgb(var(--exercise-rgb))",
                    }}
                  >
                    امتیاز {faNum(dish.score)} ({dish.scoreBand})
                  </span>
                </div>

                {/* Big Calorie Figure */}
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-black tabular-nums text-ink-1">
                    {faNum(scaledKcal)}
                  </span>
                  <span className="text-xs font-bold text-ink-3">کالری</span>
                  <span className="text-xs text-ink-4">
                    <Dotted parts={[`${faNum(scaledGrams)} گرم`, dish.portionFa]} />
                  </span>
                </div>

                {/* Fixed Macro Bars (Pomegranate · Saffron · Firoozeh) */}
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="rounded-xl p-2" style={{ background: "var(--surface-inset)" }}>
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-macro-protein">پروتئین</span>
                      <span className="tabular-nums text-ink-1">{faNum(scaledProtein)} گ</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-macro-protein/15">
                      <div
                        className="h-full rounded-full bg-macro-protein transition-all duration-300"
                        style={{ width: `${Math.min(100, (scaledProtein / 45) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="rounded-xl p-2" style={{ background: "var(--surface-inset)" }}>
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span style={{ color: "var(--macro-carb-ink)" }}>کربوهیدرات</span>
                      <span className="tabular-nums text-ink-1">{faNum(scaledCarbs)} گ</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-macro-carb/25">
                      <div
                        className="h-full rounded-full bg-macro-carb transition-all duration-300"
                        style={{ width: `${Math.min(100, (scaledCarbs / 80) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="rounded-xl p-2" style={{ background: "var(--surface-inset)" }}>
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-macro-fat">چربی</span>
                      <span className="tabular-nums text-ink-1">{faNum(scaledFat)} گ</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-macro-fat/20">
                      <div
                        className="h-full rounded-full bg-macro-fat transition-all duration-300"
                        style={{ width: `${Math.min(100, (scaledFat / 35) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Portion Slider (matches Noura's Result screen) */}
              <div className="mt-3 rounded-xl border p-2.5" style={{ borderColor: "var(--hairline)" }}>
                <div className="flex items-center justify-between text-[11.5px] font-bold text-ink-2">
                  <span className="flex items-center gap-1.5">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-teal-brand" />
                    تنظیم اندازه‌ی سهم
                  </span>
                  <span className="tabular-nums text-teal-brand">
                    {faNum(Math.round(portionScale * 100))}٪
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={1.6}
                  step={0.1}
                  value={portionScale}
                  onChange={(e) => setPortionScale(parseFloat(e.target.value))}
                  aria-label="تنظیم سهم غذا"
                  className="mt-1.5 w-full accent-[#FF8F00]"
                />
              </div>
            </div>
          </div>

          {/* Non-judgmental AI Tip & Log Action */}
          <div
            className="flex flex-col items-start justify-between gap-3 rounded-2xl border p-3 sm:flex-row sm:items-center"
            style={{ background: "var(--surface-card-solid)", borderColor: "var(--hairline)" }}
          >
            <div className="text-xs leading-6 text-ink-2">
              <span className="font-extrabold text-teal-brand">
                فیبر {faNum(scaledFiber)} گرم
              </span>
              <span className="mx-1.5 opacity-30">|</span>
              <span>{dish.tipFa}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setLoggedToday(true);
                setTab("dashboard");
              }}
              className="noura-btn-primary shrink-0 rounded-full px-4 py-2 text-xs font-extrabold"
            >
              ثبت در داشبورد نمونه
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: Persian Voice & Natural Text Logging */}
      {tab === "voice" && (
        <div className="mt-4 space-y-4">
          <div
            className="rounded-[1.5rem] border p-4 text-center"
            style={{ background: "var(--surface-card-solid)", borderColor: "var(--hairline)" }}
          >
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-teal-brand">
              <Sparkles className="h-3.5 w-3.5 text-amber-brand" />
              <span>{voiceActive ? "در حال شنیدن گفتار فارسی شما..." : "بگویید یا بنویسید چه میل کرده‌اید"}</span>
            </div>

            <p className="mt-3 rounded-2xl px-4 py-3 text-sm font-extrabold leading-7 text-ink-1 sm:text-base" style={{ background: "var(--surface-inset)" }}>
              «{dish.voicePrompt}»
            </p>

            {/* Voice Wave Visualization */}
            <div className="mt-4 flex h-10 items-center justify-center gap-1.5">
              {[0.4, 0.85, 0.55, 1, 0.7, 0.9, 0.45, 0.8, 0.5].map((h, i) => (
                <span
                  key={i}
                  className={`w-1.5 rounded-full transition-all ${
                    voiceActive ? "animate-voice-bar bg-amber-brand" : "bg-teal-brand/35"
                  }`}
                  style={{
                    height: `${Math.round(h * 32)}px`,
                    animationDelay: `${i * 90}ms`,
                  }}
                />
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setVoiceActive((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold transition ${
                  voiceActive ? "noura-btn-teal" : "noura-btn-primary"
                }`}
              >
                <Mic className="h-4 w-4" />
                <span>{voiceActive ? "توقف و تحلیل فوری" : "شبیه‌سازی ضبط صدا"}</span>
              </button>
              <button
                type="button"
                onClick={() => setDishIdx((i) => (i + 1) % 4)}
                className="noura-btn-ghost inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>جمله‌ی فارسی دیگر</span>
              </button>
            </div>
          </div>

          {/* Parsed Household Units Preview */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div className="rounded-2xl border p-3" style={{ borderColor: "var(--hairline)", background: "var(--surface-inset)" }}>
              <div className="text-[11px] font-bold text-ink-3">واحد خانگی شناسایی‌شده</div>
              <div className="mt-1 text-xs font-extrabold text-ink-1">{dish.portionFa}</div>
            </div>
            <div className="rounded-2xl border p-3" style={{ borderColor: "var(--hairline)", background: "var(--surface-inset)" }}>
              <div className="text-[11px] font-bold text-ink-3">کالری برآوردی</div>
              <div className="mt-1 text-xs font-extrabold text-amber-brand">
                {faNum(scaledKcal)} کالری ({faNum(scaledGrams)} گرم)
              </div>
            </div>
            <div className="rounded-2xl border p-3" style={{ borderColor: "var(--hairline)", background: "var(--surface-inset)" }}>
              <div className="text-[11px] font-bold text-ink-3">امتیاز و مرجع</div>
              <div className="mt-1 text-xs font-extrabold text-teal-brand">
                {faNum(dish.score)} از ۱۰۰ — {dish.citationFa.split(" ")[0]}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Daily Dashboard Ring & Equation */}
      {tab === "dashboard" && (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
            {/* Deep Teal Calorie Ring */}
            <div className="flex flex-col items-center justify-center sm:col-span-5">
              <div className="relative flex h-36 w-36 items-center justify-center">
                <svg className="h-36 w-36 -rotate-90" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="rgba(13, 66, 77, 0.14)"
                    strokeWidth="10"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="rgb(var(--teal-rgb))"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - ringProgress)}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-black tabular-nums text-ink-1">
                    {faNum(remaining)}
                  </span>
                  <span className="text-[11px] font-bold text-ink-3">کالری باقی‌مانده</span>
                </div>
              </div>
              {loggedToday && (
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-wellness-sage/15 px-3 py-1 text-[11px] font-extrabold text-wellness-sage">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  +۱۵ امتیاز ثبت وعده اضافه شد
                </span>
              )}
            </div>

            {/* Equation & Daily Highlights */}
            <div className="space-y-3 sm:col-span-7">
              <div
                className="rounded-2xl border p-3.5"
                style={{ background: "var(--surface-card-solid)", borderColor: "var(--hairline)" }}
              >
                <div className="text-[11px] font-bold text-ink-3">معادله‌ی شفاف روزانه</div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-base font-black tabular-nums text-ink-1">
                      {faNum(dailyTarget)}
                    </div>
                    <div className="text-[11px] text-ink-3">هدف امروز</div>
                  </div>
                  <div>
                    <div className="text-base font-black tabular-nums text-amber-brand">
                      {faNum(totalEaten)}
                    </div>
                    <div className="text-[11px] text-ink-3">دریافتی</div>
                  </div>
                  <div>
                    <div className="text-base font-black tabular-nums text-wellness-sage">
                      ۲۱۰
                    </div>
                    <div className="text-[11px] text-ink-3">ورزش ثبت‌شده</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div
                  className="rounded-2xl border p-3"
                  style={{ background: "var(--surface-inset)", borderColor: "var(--hairline)" }}
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink-3">
                    <Flame className="h-3.5 w-3.5 text-amber-brand" />
                    استمرار فعلی
                  </div>
                  <div className="mt-1 text-sm font-black text-ink-1">۹ روز پیاپی</div>
                </div>
                <div
                  className="rounded-2xl border p-3"
                  style={{ background: "var(--surface-inset)", borderColor: "var(--hairline)" }}
                >
                  <div className="text-[11px] font-bold text-ink-3">آب امروز</div>
                  <div className="mt-1 text-sm font-black text-macro-fat">۶ از ۸ لیوان</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
