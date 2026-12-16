"use client";
import { assetPath } from "../../lib/assetPath";

import React, { useEffect, useState } from "react";
import {
  Camera,
  Check,
  CheckCircle2,
  Edit3,
  Keyboard,
  Lock,
  Mic,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { PERSIAN_DISHES } from "../../data/nouraData";
import { faNum } from "../../lib/format";
import { ForcedUiState } from "../../types/wireframe";
import { Dotted } from "./Dotted";

interface HeroShowcaseProps {
  forcedState: ForcedUiState;
  onClearForcedState: () => void;
}

type LogMethod = "photo" | "voice" | "type";

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  forcedState,
  onClearForcedState,
}) => {
  const [method, setMethod] = useState<LogMethod>("photo");
  const [dishIdx, setDishIdx] = useState(0);
  const [portionScale, setPortionScale] = useState(1);
  const [voiceActive, setVoiceActive] = useState(false);
  const [confirmedGuess, setConfirmedGuess] = useState<"yes" | "fix" | null>(null);

  const dish = PERSIAN_DISHES[dishIdx];
  const kcal = Math.round(dish.kcal * portionScale);
  const protein = Math.round(dish.protein * portionScale);
  const carbs = Math.round(dish.carbs * portionScale);
  const fat = Math.round(dish.fat * portionScale);
  const fiber = Number((dish.fiber * portionScale).toFixed(1));
  const grams = Math.round(dish.grams * portionScale);

  const dailyTarget = 1950;
  const baselineEaten = 720;
  const remaining = Math.max(0, dailyTarget - (baselineEaten + kcal));
  const ringProgress = Math.min(1, (baselineEaten + kcal) / dailyTarget);
  const ringCircumference = 2 * Math.PI * 22;

  useEffect(() => {
    if (forcedState === "voice-listening") {
      setMethod("voice");
      setVoiceActive(true);
    } else if (forcedState === "photo-result") {
      setMethod("photo");
      setVoiceActive(false);
    }
  }, [forcedState]);

  const selectMethod = (m: LogMethod) => {
    setMethod(m);
    setVoiceActive(m === "voice");
    onClearForcedState();
  };

  return (
    <div className="relative mx-auto w-full max-w-[540px] py-2 lg:py-4">
      {/* Subtle architectural glow halo behind phone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-10 bottom-10 rounded-full opacity-55 blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 30% 30%, rgba(255, 143, 0, 0.28), transparent 62%), radial-gradient(circle at 75% 70%, rgba(13, 66, 77, 0.25), transparent 60%)",
        }}
      />

      {/* ── FLOATING SATELLITE 1 (Desktop top-right): Live Calorie Ring Pill ── */}
      <div className="animate-gentle-float noura-card pointer-events-auto absolute -right-6 top-6 z-20 hidden w-[196px] rounded-[1.5rem] p-3.5 xl:block">
        <div className="flex items-center gap-3">
          <div className="relative flex h-13 w-13 shrink-0 items-center justify-center">
            <svg className="h-12 w-12 -rotate-90" viewBox="0 0 52 52">
              <circle
                cx="26"
                cy="26"
                r="22"
                fill="none"
                stroke="rgba(13,66,77,0.14)"
                strokeWidth="5"
              />
              <circle
                cx="26"
                cy="26"
                r="22"
                fill="none"
                stroke="rgb(var(--teal-rgb))"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringCircumference * (1 - ringProgress)}
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute text-[10px] font-black tabular-nums text-teal-brand">
              {faNum(Math.round(ringProgress * 100))}٪
            </span>
          </div>
          <div className="min-w-0">
            <div className="text-[10.5px] font-bold text-ink-3">کالری باقیمانده</div>
            <div className="text-lg font-black tabular-nums leading-tight text-ink-1">
              {faNum(remaining)}
            </div>
            <div className="text-[10px] font-semibold text-ink-4">
              از هدف {faNum(dailyTarget)}
            </div>
          </div>
        </div>
      </div>

      {/* ── FLOATING SATELLITE 2 (Desktop bottom-left): Live Macro Trio Card ── */}
      <div className="animate-gentle-float-delay noura-card absolute -left-8 bottom-14 z-20 hidden w-[212px] rounded-[1.5rem] p-3.5 xl:block">
        <div className="mb-2 flex items-center justify-between text-[10.5px] font-extrabold text-teal-brand">
          <span>درشت‌مغذی‌های این وعده</span>
          <span className="tabular-nums text-ink-3">فیبر {faNum(fiber)} گ</span>
        </div>
        <div className="space-y-2">
          <div>
            <div className="flex justify-between text-[10.5px] font-bold">
              <span className="text-macro-protein">پروتئین</span>
              <span className="tabular-nums text-ink-1">{faNum(protein)} گرم</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-macro-protein/15">
              <div
                className="h-full rounded-full bg-macro-protein transition-all duration-300"
                style={{ width: `${Math.min(100, (protein / 42) * 100)}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[10.5px] font-bold">
              <span style={{ color: "var(--macro-carb-ink)" }}>کربوهیدرات</span>
              <span className="tabular-nums text-ink-1">{faNum(carbs)} گرم</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-macro-carb/25">
              <div
                className="h-full rounded-full bg-macro-carb transition-all duration-300"
                style={{ width: `${Math.min(100, (carbs / 95) * 100)}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[10.5px] font-bold">
              <span className="text-macro-fat">چربی</span>
              <span className="tabular-nums text-ink-1">{faNum(fat)} گرم</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-macro-fat/20">
              <div
                className="h-full rounded-full bg-macro-fat transition-all duration-300"
                style={{ width: `${Math.min(100, (fat / 36) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── FLOATING SATELLITE 3 (Desktop top-left): Privacy + Nutrition Score ── */}
      <div className="noura-solid-card absolute -left-4 top-20 z-20 hidden items-center gap-2 rounded-full px-3.5 py-2 shadow-lg xl:flex">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-wellness-sage/15 text-wellness-sage">
          <Lock className="h-3.5 w-3.5" />
        </span>
        <div className="text-[11px] font-extrabold text-ink-1">
          امتیاز {faNum(dish.score)} ({dish.scoreBand})
        </div>
      </div>

      {/* ── CENTERPIECE: SCULPTED INTERACTIVE NOURA PHONE MOCKUP ────────────── */}
      <div className="noura-phone-shell relative z-10 mx-auto w-full max-w-[368px] overflow-hidden rounded-[2.4rem]">
        {/* Phone Top Notch / Status Bar */}
        <div
          className="flex items-center justify-between border-b px-5 py-2.5 text-[11px] font-bold text-ink-3"
          style={{ borderColor: "var(--hairline)" }}
        >
          <span className="flex items-center gap-1.5 text-ink-1">
            <img src={assetPath("/brand/logo.svg")} alt="نورا" className="h-3.5 w-4 object-contain" />
            <span>نورا</span>
          </span>
          <span className="h-1.5 w-12 rounded-full bg-ink-1/15" aria-hidden="true" />
          <span className="text-teal-brand">پیش‌نمایش زنده</span>
        </div>

        <div className="space-y-3.5 p-4">
          {/* 3 Verified Logging Modes from Reference & App */}
          <div
            className="grid grid-cols-3 gap-1 rounded-2xl p-1"
            style={{ background: "var(--surface-inset)" }}
            role="tablist"
            aria-label="روش ثبت غذا"
          >
            {[
              { id: "photo" as LogMethod, label: "با عکس", icon: Camera },
              { id: "voice" as LogMethod, label: "با صدا", icon: Mic },
              { id: "type" as LogMethod, label: "با نوشتن", icon: Keyboard },
            ].map((item) => {
              const Icon = item.icon;
              const active = method === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectMethod(item.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11.5px] font-extrabold transition ${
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

          {/* Dynamic Mode Stage inside Phone */}
          {method === "photo" && (
            <div
              className="relative flex items-center justify-between gap-3 overflow-hidden rounded-[1.5rem] border p-3.5"
              style={{
                background:
                  "radial-gradient(circle at 25% 50%, var(--surface-accent-strong), var(--surface-accent) 70%)",
                borderColor: "var(--hairline)",
              }}
            >
              <div
                aria-hidden="true"
                className="animate-scan-beam pointer-events-none absolute inset-x-3 top-1 h-0.5 rounded-full bg-amber-brand/85 shadow-[0_0_10px_#FF8F00]"
              />
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-white/75 p-2 shadow-sm">
                <img
                  src={dish.image}
                  alt={dish.nameFa}
                  className="h-20 w-20 object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-0.5 text-[10px] font-extrabold text-teal-brand">
                  <Sparkles className="h-3 w-3 text-amber-brand" />
                  {dish.mealLabel}
                </span>
                <div className="mt-1.5 text-sm font-black leading-snug text-ink-1">
                  {dish.nameFa}
                </div>
                <div className="mt-1 text-[11px] font-semibold text-ink-3">
                  {dish.portionFa}
                </div>
              </div>
            </div>
          )}

          {method === "voice" && (
            <div
              className="rounded-[1.5rem] border p-3.5 text-center"
              style={{ background: "var(--surface-card-solid)", borderColor: "var(--hairline)" }}
            >
              <div className="text-[11px] font-extrabold text-teal-brand">
                {voiceActive ? "در حال شنیدن گفتار فارسی شما..." : "برای تست مکالمه‌ی فارسی لمس کنید"}
              </div>
              <p
                className="mt-2 rounded-xl px-3 py-2 text-xs font-extrabold leading-6 text-ink-1"
                style={{ background: "var(--surface-inset)" }}
              >
                «{dish.voicePrompt}»
              </p>
              <div className="mt-3 flex h-8 items-center justify-center gap-1">
                {[0.4, 0.85, 0.55, 1, 0.72, 0.9, 0.45, 0.8, 0.5].map((h, i) => (
                  <span
                    key={i}
                    className={`w-1.5 rounded-full ${
                      voiceActive ? "animate-voice-bar bg-amber-brand" : "bg-teal-brand/30"
                    }`}
                    style={{
                      height: `${Math.round(h * 26)}px`,
                      animationDelay: `${i * 85}ms`,
                    }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setVoiceActive((v) => !v)}
                className="mt-2.5 rounded-full bg-amber-brand/15 px-3.5 py-1 text-[11px] font-extrabold text-ink-1 hover:bg-amber-brand/25"
              >
                {voiceActive ? "توقف شبیه‌سازی صدا" : "شروع شبیه‌سازی صدا"}
              </button>
            </div>
          )}

          {method === "type" && (
            <div
              className="rounded-[1.5rem] border p-3.5"
              style={{ background: "var(--surface-card-solid)", borderColor: "var(--hairline)" }}
            >
              <div className="text-[11px] font-bold text-ink-3">جستجوی آنی در ۲٬۲۰۰+ غذای ایرانی</div>
              <div
                className="mt-2 flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-extrabold text-ink-1"
                style={{ borderColor: "rgb(var(--teal-rgb))", background: "var(--surface-page)" }}
              >
                <span>{dish.typedQuery}</span>
                <span className="text-[10.5px] text-teal-brand">مطابق جدول بومی</span>
              </div>
              <div className="mt-2 text-[11px] text-ink-3">
                واحد خانگی تشخیص‌داده‌شده: <strong className="text-ink-1">{dish.portionFa}</strong>
              </div>
            </div>
          )}

          {/* Sample Iranian Meals Switcher (from Reference + App) */}
          <div>
            <div className="mb-1.5 text-[11px] font-bold text-ink-3">
              یک وعده‌ی ایرانی انتخاب کنید تا خروجی زنده تغییر کند:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PERSIAN_DISHES.slice(0, 4).map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setDishIdx(idx);
                    setPortionScale(1);
                    setConfirmedGuess(null);
                  }}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-extrabold transition ${
                    dishIdx === idx
                      ? "border-amber-brand bg-amber-brand text-white"
                      : "border-transparent bg-ink-1/[0.05] text-ink-2 hover:bg-ink-1/[0.09]"
                  }`}
                >
                  {item.shortName}
                </button>
              ))}
            </div>
          </div>

          {/* Live Nutrition Output Card */}
          <div
            className="rounded-2xl border p-3.5"
            style={{ background: "var(--surface-card-solid)", borderColor: "var(--hairline)" }}
          >
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black tabular-nums text-ink-1">{faNum(kcal)}</span>
                <span className="text-xs font-bold text-ink-3">کیلوکالری</span>
              </div>
              <span className="text-[11px] font-bold text-ink-4">
                <Dotted parts={[`${faNum(grams)} گرم`, `فیبر ${faNum(fiber)} گ`]} />
              </span>
            </div>

            {/* Compact macro pills inside phone (always visible on mobile & tablet too) */}
            <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center text-[11px]">
              <div className="rounded-xl py-1.5" style={{ background: "rgba(197,30,58,0.08)" }}>
                <div className="font-black tabular-nums text-macro-protein">{faNum(protein)} گ</div>
                <div className="text-[10px] text-ink-3">پروتئین</div>
              </div>
              <div className="rounded-xl py-1.5" style={{ background: "rgba(255,215,0,0.14)" }}>
                <div className="font-black tabular-nums" style={{ color: "var(--macro-carb-ink)" }}>
                  {faNum(carbs)} گ
                </div>
                <div className="text-[10px] text-ink-3">کربوهیدرات</div>
              </div>
              <div className="rounded-xl py-1.5" style={{ background: "rgba(27,127,168,0.10)" }}>
                <div className="font-black tabular-nums text-macro-fat">{faNum(fat)} گ</div>
                <div className="text-[10px] text-ink-3">چربی</div>
              </div>
            </div>

            {/* Portion Slider */}
            <div className="mt-3">
              <div className="flex items-center justify-between text-[11px] font-bold text-ink-3">
                <span className="flex items-center gap-1">
                  <SlidersHorizontal className="h-3 w-3 text-teal-brand" />
                  تنظیم سهم شما
                </span>
                <span className="tabular-nums text-teal-brand">
                  {faNum(Math.round(portionScale * 100))}٪
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1.5}
                step={0.1}
                value={portionScale}
                onChange={(e) => setPortionScale(parseFloat(e.target.value))}
                aria-label="تنظیم سهم وعده"
                className="mt-1 w-full accent-[#FF8F00]"
              />
            </div>

            {/* Authentic Noura "Did I guess right?" Confirmation Strip */}
            <div
              className="mt-2.5 flex items-center justify-between gap-2 border-t pt-2.5 text-[11px]"
              style={{ borderColor: "var(--hairline)" }}
            >
              <span className="font-bold text-ink-3">
                {confirmedGuess === "yes"
                  ? "عالی! آماده‌ی ثبت در امروز"
                  : confirmedGuess === "fix"
                  ? "با یک جمله سهم یا نوع غذا را اصلاح کنید"
                  : "درست حدس زدم؟"}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setConfirmedGuess("yes")}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-extrabold transition ${
                    confirmedGuess === "yes"
                      ? "bg-wellness-sage text-white"
                      : "bg-ink-1/[0.06] text-ink-2 hover:bg-wellness-sage/20"
                  }`}
                >
                  <Check className="h-3 w-3" />
                  بله
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmedGuess("fix")}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-extrabold transition ${
                    confirmedGuess === "fix"
                      ? "bg-teal-brand text-white"
                      : "bg-ink-1/[0.06] text-ink-2 hover:bg-teal-brand/15"
                  }`}
                >
                  <Edit3 className="h-3 w-3" />
                  اصلاح
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Satellite Telemetry Strip for < XL viewports (never overlaps phone) */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 xl:hidden">
        <div className="noura-solid-card flex items-center justify-between rounded-2xl px-3.5 py-2.5">
          <div>
            <div className="text-[10.5px] font-bold text-ink-3">کالری باقیمانده امروز</div>
            <div className="text-base font-black tabular-nums text-teal-brand">
              {faNum(remaining)} از {faNum(dailyTarget)}
            </div>
          </div>
          <CheckCircle2 className="h-5 w-5 text-teal-brand" />
        </div>
        <div className="noura-solid-card flex items-center justify-between rounded-2xl px-3.5 py-2.5">
          <div>
            <div className="text-[10.5px] font-bold text-ink-3">امتیاز و محرمانگی</div>
            <div className="text-base font-black text-wellness-sage">
              {faNum(dish.score)} ({dish.scoreBand})
            </div>
          </div>
          <Lock className="h-5 w-5 text-wellness-sage" />
        </div>
      </div>
    </div>
  );
};
