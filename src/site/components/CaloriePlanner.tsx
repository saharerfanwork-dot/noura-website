"use client";

import React, { useEffect, useMemo, useState } from "react";
import { faNum } from "../../lib/format";
import { Droplets, ShieldCheck, Sparkles, Target } from "lucide-react";

type Sex = "female" | "male";
type Goal = "lose" | "maintain" | "gain";

/**
 * Mirrors Noura's real nutrition & safety engine (`lib/profile.ts` + `pages.json` sources):
 * - Mifflin–St Jeor BMR
 * - Activity factor (1.375 light-moderate default)
 * - Safe calorie floor: 1200 kcal (women) / 1500 kcal (men)
 * - Max 25% cut of TDEE and max 1% body weight/wk loss guardrail
 * - Protein 1.8 g/kg, Fat 27%, Hydration 35 ml/kg, Fiber 14 g/1000 kcal (18–38 g)
 */
export const CaloriePlanner: React.FC<{ onOpenDownload: () => void }> = ({
  onOpenDownload,
}) => {
  const [sex, setSex] = useState<Sex>("female");
  const [goal, setGoal] = useState<Goal>("lose");
  const [age, setAge] = useState(30);
  const [height, setHeight] = useState(166);
  const [weight, setWeight] = useState(68);
  const [activity, setActivity] = useState(1.375);

  const plan = useMemo(() => {
    const bmr =
      sex === "male"
        ? 10 * weight + 6.25 * height - 5 * age + 5
        : 10 * weight + 6.25 * height - 5 * age - 161;
    const tdee = Math.round(bmr * activity);
    const floor = sex === "female" ? 1200 : 1500;

    let rawTarget = tdee;
    let weeklyKg = 0;
    if (goal === "lose") {
      // Safe pace: max 1% body weight/wk & max 25% cut
      const maxCut = Math.min(tdee * 0.25, (weight * 0.01 * 7700) / 7);
      const cut = Math.min(450, Math.round(maxCut));
      rawTarget = Math.max(floor, tdee - cut);
      weeklyKg = Number((((tdee - rawTarget) * 7) / 7700).toFixed(2));
    } else if (goal === "gain") {
      rawTarget = tdee + 275; // ~0.25 kg/week recommended lean pace
      weeklyKg = 0.25;
    }

    const calories = Math.round(rawTarget / 10) * 10;
    const proteinG = Math.round(weight * 1.8);
    const fatG = Math.round((calories * 0.27) / 9);
    const carbsG = Math.max(50, Math.round((calories - proteinG * 4 - fatG * 9) / 4));
    const waterMl = Math.round((weight * 35) / 50) * 50;
    const waterGlasses = Math.round(waterMl / 250);
    const fiberG = Math.min(38, Math.max(18, Math.round((calories / 1000) * 14)));
    const bmi = Number((weight / ((height / 100) * (height / 100))).toFixed(1));
    const hitFloor = goal === "lose" && rawTarget === floor;

    return {
      bmr: Math.round(bmr),
      tdee,
      calories,
      proteinG,
      fatG,
      carbsG,
      waterMl,
      waterGlasses,
      fiberG,
      bmi,
      weeklyKg,
      floor,
      hitFloor,
    };
  }, [sex, goal, age, height, weight, activity]);

  // Share live Mifflin-St Jeor target with Daily Nutrition Summary (never duplicated logic)
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const payload = {
        calories: plan.calories,
        proteinG: plan.proteinG,
        carbsG: plan.carbsG,
        fatG: plan.fatG,
      };
      window.localStorage.setItem(
        "noura-nutrition-target-v1",
        JSON.stringify(payload)
      );
      window.dispatchEvent(
        new CustomEvent("noura:target-updated", { detail: payload })
      );
    } catch {
      // Ignore storage errors
    }
  }, [plan.calories, plan.carbsG, plan.fatG, plan.proteinG]);

  return (
    <div className="noura-card overflow-hidden rounded-[2rem] p-5 sm:p-7">
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Controls Column */}
        <div className="space-y-5 lg:col-span-7">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-brand/10 px-3 py-1 text-xs font-extrabold text-teal-brand">
              <Target className="h-3.5 w-3.5" />
              پیش‌نمایش برنامه‌ی شخصی شما
            </span>
            <h3 className="mt-2 text-xl font-black text-ink-1 sm:text-2xl">
              محاسبه‌ی واقعی نورا با سقف‌های ایمنی پزشکی
            </h3>
            <p className="mt-1 text-xs leading-6 text-ink-3 sm:text-sm">
              مقادیر زیر دقیقاً با فرمول میفلین–سن‌ژئور و قواعد ایمن نورا (کف کالری ۱٬۲۰۰ / ۱٬۵۰۰ و
              سرعت ایمن کاهش وزن) حساب می‌شوند.
            </p>
          </div>

          {/* Sex & Goal */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 text-xs font-bold text-ink-3">جنسیت زیستی (برای فرمول BMR)</div>
              <div className="grid grid-cols-2 gap-1.5 rounded-2xl p-1" style={{ background: "var(--surface-inset)" }}>
                {[
                  { id: "female" as Sex, label: "زن" },
                  { id: "male" as Sex, label: "مرد" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSex(opt.id)}
                    className={`rounded-xl py-2 text-xs font-extrabold transition ${
                      sex === opt.id
                        ? "bg-teal-brand text-white shadow-sm"
                        : "text-ink-2 hover:text-ink-1"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-xs font-bold text-ink-3">هدف شما</div>
              <div className="grid grid-cols-3 gap-1 rounded-2xl p-1" style={{ background: "var(--surface-inset)" }}>
                {[
                  { id: "lose" as Goal, label: "کاهش" },
                  { id: "maintain" as Goal, label: "حفظ وزن" },
                  { id: "gain" as Goal, label: "افزایش" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGoal(opt.id)}
                    className={`rounded-xl py-2 text-xs font-extrabold transition ${
                      goal === opt.id
                        ? "bg-amber-brand text-white shadow-sm"
                        : "text-ink-2 hover:text-ink-1"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="rounded-2xl border p-3" style={{ borderColor: "var(--hairline)", background: "var(--surface-card-solid)" }}>
              <div className="flex items-center justify-between text-xs font-bold text-ink-3">
                <span>وزن</span>
                <span className="font-black tabular-nums text-ink-1">
                  {faNum(weight)} کیلو
                </span>
              </div>
              <input
                type="range"
                min={42}
                max={130}
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="mt-2.5 w-full accent-[#FF8F00]"
              />
            </label>

            <label className="rounded-2xl border p-3" style={{ borderColor: "var(--hairline)", background: "var(--surface-card-solid)" }}>
              <div className="flex items-center justify-between text-xs font-bold text-ink-3">
                <span>قد</span>
                <span className="font-black tabular-nums text-ink-1">
                  {faNum(height)} سانتی‌متر
                </span>
              </div>
              <input
                type="range"
                min={145}
                max={200}
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="mt-2.5 w-full accent-[#FF8F00]"
              />
            </label>

            <label className="rounded-2xl border p-3" style={{ borderColor: "var(--hairline)", background: "var(--surface-card-solid)" }}>
              <div className="flex items-center justify-between text-xs font-bold text-ink-3">
                <span>سن</span>
                <span className="font-black tabular-nums text-ink-1">
                  {faNum(age)} سال
                </span>
              </div>
              <input
                type="range"
                min={18}
                max={75}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="mt-2.5 w-full accent-[#FF8F00]"
              />
            </label>
          </div>

          {/* Activity Level */}
          <div>
            <div className="mb-1.5 text-xs font-bold text-ink-3">سطح فعالیت هفتگی</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { v: 1.2, l: "کم‌تحرک" },
                { v: 1.375, l: "فعالیت سبک" },
                { v: 1.55, l: "متوسط" },
                { v: 1.725, l: "پرتحرک" },
              ].map((a) => (
                <button
                  key={a.v}
                  type="button"
                  onClick={() => setActivity(a.v)}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    activity === a.v
                      ? "border-teal-brand bg-teal-brand/10 text-teal-brand"
                      : "border-transparent bg-ink-1/[0.04] text-ink-3 hover:text-ink-1"
                  }`}
                >
                  {a.l}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Output Card */}
        <div
          className="flex flex-col justify-between rounded-[1.75rem] border p-5 lg:col-span-5"
          style={{
            background: "var(--surface-card-solid)",
            borderColor: "var(--hairline-strong)",
          }}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-teal-brand">هدف روزانه‌ی پیشنهادی</span>
              <span className="rounded-full bg-amber-brand/15 px-2.5 py-1 text-[11px] font-extrabold text-ink-1">
                BMI: {faNum(plan.bmi)}
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-4xl font-black tabular-nums text-ink-1">
                {faNum(plan.calories)}
              </span>
              <span className="text-sm font-bold text-ink-3">کالری در روز</span>
            </div>

            <div className="mt-1.5 text-xs text-ink-3">
              سوخت‌وساز پایه {faNum(plan.bmr)} • مصرف روزانه (TDEE){" "}
              {faNum(plan.tdee)} کالری
            </div>

            {/* Macros Grid */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-2xl p-2.5 text-center" style={{ background: "rgba(197,30,58,0.08)" }}>
                <div className="text-sm font-black tabular-nums text-macro-protein">
                  {faNum(plan.proteinG)} گ
                </div>
                <div className="mt-0.5 text-[11px] font-bold text-ink-3">پروتئین</div>
              </div>
              <div className="rounded-2xl p-2.5 text-center" style={{ background: "rgba(255,215,0,0.14)" }}>
                <div className="text-sm font-black tabular-nums" style={{ color: "var(--macro-carb-ink)" }}>
                  {faNum(plan.carbsG)} گ
                </div>
                <div className="mt-0.5 text-[11px] font-bold text-ink-3">کربوهیدرات</div>
              </div>
              <div className="rounded-2xl p-2.5 text-center" style={{ background: "rgba(27,127,168,0.10)" }}>
                <div className="text-sm font-black tabular-nums text-macro-fat">
                  {faNum(plan.fatG)} گ
                </div>
                <div className="mt-0.5 text-[11px] font-bold text-ink-3">چربی</div>
              </div>
            </div>

            {/* Water & Fiber */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="flex items-center gap-2 rounded-2xl p-2.5" style={{ background: "var(--surface-inset)" }}>
                <Droplets className="h-4 w-4 shrink-0 text-macro-fat" />
                <div>
                  <div className="text-xs font-black text-ink-1">
                    {faNum(plan.waterGlasses)} لیوان آب
                  </div>
                  <div className="text-[10.5px] text-ink-3">
                    {faNum(plan.waterMl)} میلی‌لیتر
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-2xl p-2.5" style={{ background: "var(--surface-inset)" }}>
                <Sparkles className="h-4 w-4 shrink-0 text-wellness-sage" />
                <div>
                  <div className="text-xs font-black text-ink-1">
                    {faNum(plan.fiberG)} گرم فیبر
                  </div>
                  <div className="text-[10.5px] text-ink-3">۱۴ گرم / ۱٬۰۰۰ کالری</div>
                </div>
              </div>
            </div>

            {/* Safety Guardrail Badge */}
            <div
              className="mt-3 flex items-start gap-2 rounded-2xl p-3 text-[11.5px] leading-5"
              style={{ background: "rgba(94, 124, 76, 0.11)", color: "rgb(var(--ink2-rgb))" }}
            >
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-wellness-sage" />
              <span>
                {plan.hitFloor
                  ? `سقف ایمنی فعال شد: نورا کالری روزانه را زیر ${faNum(plan.floor)} کالری نمی‌آورد.`
                  : goal === "lose"
                  ? `سرعت ایمن برآوردی: حدود ${faNum(plan.weeklyKg)} کیلوگرم در هفته (حداکثر ۱٪ وزن بدن).`
                  : goal === "gain"
                  ? "سرعت توصیه‌شده: ۰٫۲۵ کیلوگرم در هفته برای افزایش وزن باکیفیت."
                  : "الگوی پایدار برای حفظ وزن فعلی و بهبود کیفیت تغذیه."}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenDownload}
            className="noura-btn-primary mt-5 w-full rounded-2xl py-3 text-xs font-extrabold"
          >
            ساخت برنامه‌ی کامل شما در اپلیکیشن نورا
          </button>
        </div>
      </div>
    </div>
  );
};
