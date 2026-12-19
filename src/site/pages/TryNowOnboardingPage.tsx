"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Droplets,
  Flame,
  Footprints,
  Info,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { assetPath } from "../../lib/assetPath";
import { CountUp } from "../../components/reactbits/CountUp";
import { PageId } from "../../types/wireframe";
import { JALALI_MONTHS, jalaliMonthLength, toJalali } from "../components/wellness/jalaliCalendar";
import {
  ACTIVITY_LABELS_FA,
  BMI_BAND_LABELS_FA,
  BMI_LIMIT_NOTE_FA,
  DAILY_MOVE_OPTIONS,
  EXTRA_GOAL_OPTIONS,
  FOOD_EXCLUSION_OPTIONS,
  GOAL_OPTIONS,
  NoraOnboardingForm,
  OnboardingStepId,
  RATE_LABEL_FA,
  RATE_NOTE_GAIN_FA,
  RATE_NOTE_LOSE_FA,
  WEEK_DAYS_FA,
  buildOnboardingPayload,
  buildOnboardingSteps,
  computeAgeFromJalali,
  computeBmi,
  computePersonalizedPlan,
  computeTargetDate,
  createInitialOnboardingForm,
  formatJalaliLongDate,
  getAllowedRate,
  getBmiBand,
  getBmiNote,
  getBmiRailPosition,
  getGoalHasNoRoom,
  getHealthyRangeKg,
  getRatesForGoal,
  getTargetBlock,
  isPersianNameValid,
} from "../components/onboarding/noraOnboardingEngine";

interface TryNowOnboardingPageProps {
  onNavigate: (page: PageId) => void;
  onOpenDownload: () => void;
}

const STORAGE_KEY = "nora_try_now_onboarding_v1";

function toFaPlain(value: number | string): string {
  const digits = "۰۱۲۳۴۵۶۷۸۹";
  return String(value).replace(/\d/g, (d) => digits[Number(d)]);
}

function toFaDecimal(value: number, decimals = 1): string {
  return toFaPlain(value.toFixed(decimals)).replace(".", "٫");
}

function toFaComma(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "٬")
    .replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

export const TryNowOnboardingPage: React.FC<TryNowOnboardingPageProps> = ({
  onNavigate,
  onOpenDownload,
}) => {
  const currentJalali = useMemo(() => toJalali(new Date()), []);
  const [form, setForm] = useState<NoraOnboardingForm>(() =>
    createInitialOnboardingForm(currentJalali.year)
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  // Restore saved local draft if user previously completed or started
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<NoraOnboardingForm>;
        if (parsed && typeof parsed === "object") {
          setForm((prev) => ({
            ...prev,
            ...parsed,
          }));
        }
      }
    } catch {
      // ignore corrupted local draft
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore storage quota errors
    }
  }, [form, hydrated]);

  const steps = useMemo(
    () => buildOnboardingSteps(form.goal, form.exerciseDays),
    [form.goal, form.exerciseDays]
  );

  const safeIndex = Math.min(stepIndex, steps.length - 1);
  const currentStep: OnboardingStepId = steps[safeIndex];
  const progressPct = Math.round(((safeIndex + 1) / steps.length) * 100);

  const age = useMemo(
    () =>
      computeAgeFromJalali(
        form.birthYear,
        form.birthMonth,
        Math.min(form.birthDay, jalaliMonthLength(form.birthYear, form.birthMonth)),
        currentJalali
      ),
    [form.birthYear, form.birthMonth, form.birthDay, currentJalali]
  );

  const bmi = useMemo(
    () => computeBmi(form.weightKg, form.heightCm),
    [form.weightKg, form.heightCm]
  );
  const bmiBand = useMemo(() => getBmiBand(bmi), [bmi]);
  const bmiNote = useMemo(() => getBmiNote(bmiBand), [bmiBand]);
  const bmiRailPct = useMemo(() => Math.round(getBmiRailPosition(bmi) * 100), [bmi]);
  const healthyRange = useMemo(() => getHealthyRangeKg(form.heightCm), [form.heightCm]);

  const targetBlock = useMemo(() => {
    if (form.goal !== "lose" && form.goal !== "gain") return null;
    return getTargetBlock(form.targetWeightKg, form.heightCm, form.goal, form.athlete);
  }, [form.targetWeightKg, form.heightCm, form.goal, form.athlete]);

  const goalNoRoom = useMemo(() => {
    if (form.goal !== "lose" && form.goal !== "gain") return false;
    return getGoalHasNoRoom(form.weightKg, form.heightCm, form.goal, form.athlete);
  }, [form.weightKg, form.heightCm, form.goal, form.athlete]);

  const allowedRates = useMemo(() => {
    if (form.goal !== "lose" && form.goal !== "gain") return [0.5];
    return getRatesForGoal(form.goal, form.weightKg);
  }, [form.goal, form.weightKg]);

  const selectedRate = useMemo(() => {
    if (form.goal !== "lose" && form.goal !== "gain") return 0;
    return getAllowedRate(form.goal, form.weightKg, form.weeklyGoalKg);
  }, [form.goal, form.weightKg, form.weeklyGoalKg]);

  const plan = useMemo(() => computePersonalizedPlan(form), [form]);

  // Persist structured payload locally when user reaches summary
  useEffect(() => {
    if (currentStep === "summary") {
      try {
        const payload = buildOnboardingPayload(form, plan);
        window.localStorage.setItem(`${STORAGE_KEY}_payload`, JSON.stringify(payload));
      } catch {
        // ignore storage errors
      }
    }
  }, [currentStep, form, plan]);

  const canContinue = useMemo(() => {
    switch (currentStep) {
      case "welcome":
      case "care":
      case "extraGoals":
      case "bodySummary":
      case "foodExclusions":
      case "birthday":
      case "height":
      case "exerciseMinutes":
      case "weight":
      case "weeklyRate":
        return true;
      case "sex":
        return form.sex !== null;
      case "goal":
        return form.goal !== null;
      case "exercise":
        return form.exerciseDays !== null;
      case "dailyMove":
        return form.dailyMove !== null;
      case "targetWeight": {
        if (form.goal === "lose") {
          return (
            !goalNoRoom &&
            form.targetWeightKg < form.weightKg &&
            targetBlock === null
          );
        }
        if (form.goal === "gain") {
          return (
            !goalNoRoom &&
            form.targetWeightKg > form.weightKg &&
            targetBlock === null
          );
        }
        return true;
      }
      case "name":
        return isPersianNameValid(form.name) && isPersianNameValid(form.lastName);
      case "summary":
        return true;
      default:
        return true;
    }
  }, [currentStep, form, goalNoRoom, targetBlock]);

  const updateForm = (patch: Partial<NoraOnboardingForm>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const goNext = () => {
    if (!canContinue) return;
    // Smartly pre-clamp target weight when stepping into targetWeight
    if (currentStep === "bodySummary" && (form.goal === "lose" || form.goal === "gain")) {
      const nextTarget =
        form.goal === "lose"
          ? Math.max(healthyRange.min, Math.round((form.weightKg - 4) * 10) / 10)
          : Math.min(healthyRange.max, Math.round((form.weightKg + 4) * 10) / 10);
      if (
        (form.goal === "lose" && form.targetWeightKg >= form.weightKg) ||
        (form.goal === "gain" && form.targetWeightKg <= form.weightKg)
      ) {
        updateForm({ targetWeightKg: nextTarget });
      }
    }
    if (safeIndex < steps.length - 1) {
      setStepIndex(safeIndex + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goBack = () => {
    if (safeIndex > 0) {
      setStepIndex(safeIndex - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      onNavigate("home");
    }
  };

  const handleReset = () => {
    const fresh = createInitialOnboardingForm(currentJalali.year);
    setForm(fresh);
    setStepIndex(0);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(`${STORAGE_KEY}_payload`);
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleExtraGoal = (id: string) => {
    setForm((prev) => {
      const exists = prev.extraGoals.includes(id);
      return {
        ...prev,
        extraGoals: exists
          ? prev.extraGoals.filter((x) => x !== id)
          : [...prev.extraGoals, id],
      };
    });
  };

  const toggleFoodExclusion = (id: string) => {
    setForm((prev) => {
      const exists = prev.foodExclusions.includes(id);
      return {
        ...prev,
        foodExclusions: exists
          ? prev.foodExclusions.filter((x) => x !== id)
          : [...prev.foodExclusions, id],
      };
    });
  };

  const toggleExerciseDay = (dayIdx: number) => {
    setForm((prev) => {
      const current = prev.exerciseDays ?? [];
      const exists = current.includes(dayIdx);
      const next = exists
        ? current.filter((d) => d !== dayIdx)
        : [...current, dayIdx].sort((a, b) => a - b);
      return {
        ...prev,
        exerciseDays: next,
      };
    });
  };

  const maxBirthYear = currentJalali.year - 10;
  const minBirthYear = Math.max(1305, currentJalali.year - 100);
  const birthYears = useMemo(() => {
    const list: number[] = [];
    for (let y = maxBirthYear; y >= minBirthYear; y--) list.push(y);
    return list;
  }, [maxBirthYear, minBirthYear]);

  const maxDayInMonth = jalaliMonthLength(form.birthYear, form.birthMonth);
  const birthDays = useMemo(() => {
    const list: number[] = [];
    for (let d = 1; d <= maxDayInMonth; d++) list.push(d);
    return list;
  }, [maxDayInMonth]);

  const previewTargetDate = useMemo(() => {
    if (form.goal !== "lose" && form.goal !== "gain") return null;
    if (selectedRate <= 0) return null;
    return formatJalaliLongDate(
      computeTargetDate(form.weightKg, form.targetWeightKg, selectedRate)
    );
  }, [form.goal, form.weightKg, form.targetWeightKg, selectedRate]);

  // Weight journey SVG curve points for Summary screen
  const curvePath = useMemo(() => {
    if (form.goal === "lose") return "M 24 30 C 110 38, 170 72, 276 112";
    if (form.goal === "gain") return "M 24 112 C 110 100, 170 68, 276 30";
    return "M 24 72 C 110 70, 170 74, 276 72";
  }, [form.goal]);

  const totalMacroKcal = Math.max(
    1,
    plan.proteinG * 4 + plan.carbG * 4 + plan.fatG * 9
  );
  const proteinPct = Math.round(((plan.proteinG * 4) / totalMacroKcal) * 100);
  const carbPct = Math.round(((plan.carbG * 4) / totalMacroKcal) * 100);
  const fatPct = Math.max(0, 100 - proteinPct - carbPct);

  return (
    <section
      dir="rtl"
      className="min-h-[calc(100vh-72px)] bg-[#FFF4E9] pb-20 pt-6 sm:pt-10"
    >
      <div className="mx-auto max-w-[680px] px-4 sm:px-6">
        {/* Top Onboarding Progress Bar */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#1D1A18]/12 bg-white text-[#1D1A18] transition hover:border-[#FE8B03] hover:text-[#FE8B03]"
            aria-label={safeIndex === 0 ? "بازگشت به صفحه‌ی اصلی" : "مرحله‌ی قبل"}
          >
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="flex-1">
            <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[#1D1A18]/65">
              <span>ارزیابی شخصی نورا</span>
              <span>
                مرحله {toFaPlain(safeIndex + 1)} از {toFaPlain(steps.length)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#1D1A18]/8">
              <div
                className="h-full rounded-full bg-[#FE8B03] transition-all duration-300 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="shrink-0 rounded-full px-3 py-1.5 text-xs font-bold text-[#1D1A18]/65 transition hover:bg-[#1D1A18]/5 hover:text-[#1D1A18]"
          >
            خروج
          </button>
        </div>

        {/* Main Step Card */}
        <div className="rounded-[2rem] border border-[#1D1A18]/8 bg-white p-6 shadow-[0_24px_60px_-28px_rgba(29,26,24,0.16)] sm:p-9">
          {/* 1. Welcome */}
          {currentStep === "welcome" && (
            <div className="text-center">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[1.5rem] bg-[#FFF4E9] p-3 shadow-sm">
                <img
                  src={assetPath("/brand/icon-512.png")}
                  alt="لوگوی نورا"
                  className="h-full w-full rounded-xl object-contain"
                />
              </div>
              <h1 className="text-2xl font-black leading-tight text-[#1D1A18] sm:text-3xl">
                برنامه‌ی سلامت شما را در ۲ دقیقه بسازیم
              </h1>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#1D1A18]/70 sm:text-base">
                چند سوال کوتاه می‌پرسیم تا کالری روزانه، درشت‌مغذی‌ها، هدف آب و مسیر
                وزنی شما را دقیقاً بر اساس الگوریتم علمی اپلیکیشن نورا محاسبه کنیم.
              </p>

              <div className="mt-7 grid gap-3 text-right sm:grid-cols-3">
                {[
                  {
                    icon: Target,
                    title: "فرمول واقعی نورا",
                    sub: "میفلین–سن‌ژئور و سقف ایمن",
                  },
                  {
                    icon: ShieldCheck,
                    title: "محاسبه‌ی محلی",
                    sub: "فقط روی مرورگر شما",
                  },
                  {
                    icon: Sparkles,
                    title: "بدون ثبت‌نام",
                    sub: "سریع، آرام و رایگان",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-[#1D1A18]/8 bg-[#FFF4E9]/60 p-4"
                  >
                    <item.icon className="mb-2 h-5 w-5 text-[#FE8B03]" />
                    <div className="text-xs font-extrabold text-[#1D1A18]">
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#1D1A18]/60">
                      {item.sub}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Sex */}
          {currentStep === "sex" && (
            <div>
              <h2 className="text-2xl font-black text-[#1D1A18]">جنسیت بیولوژیکی</h2>
              <p className="mt-2 text-sm leading-6 text-[#1D1A18]/65">
                این گزینه تنها برای دقت محاسبه‌ی سوخت‌وساز پایه (BMR) به کار می‌رود.
              </p>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {[
                  { id: "female" as const, label: "خانم" },
                  { id: "male" as const, label: "آقا" },
                ].map((opt) => {
                  const active = form.sex === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateForm({ sex: opt.id })}
                      className={`flex items-center justify-between rounded-2xl border-2 px-5 py-5 text-right transition ${
                        active
                          ? "border-[#FE8B03] bg-[#FFF4E9] text-[#1D1A18]"
                          : "border-[#1D1A18]/10 bg-white text-[#1D1A18]/80 hover:border-[#FE8B03]/45"
                      }`}
                    >
                      <span className="text-lg font-extrabold">{opt.label}</span>
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                          active
                            ? "border-[#FE8B03] bg-[#FE8B03] text-white"
                            : "border-[#1D1A18]/20"
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Main Goal */}
          {currentStep === "goal" && (
            <div>
              <h2 className="text-2xl font-black text-[#1D1A18]">هدف اصلی شما چیست؟</h2>
              <p className="mt-2 text-sm leading-6 text-[#1D1A18]/65">
                برنامه‌ی روزانه‌ی شما بر اساس همین هدف تنظیم می‌شود و هر زمان قابل
                تغییر است.
              </p>
              <div className="mt-6 space-y-3">
                {GOAL_OPTIONS.map((opt) => {
                  const active = form.goal === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateForm({ goal: opt.id })}
                      className={`flex w-full items-center justify-between rounded-2xl border-2 px-5 py-4 text-right transition ${
                        active
                          ? "border-[#FE8B03] bg-[#FFF4E9]"
                          : "border-[#1D1A18]/10 bg-white hover:border-[#FE8B03]/45"
                      }`}
                    >
                      <div>
                        <div className="text-base font-extrabold text-[#1D1A18]">
                          {opt.labelFa}
                        </div>
                        <div className="mt-0.5 text-xs text-[#1D1A18]/65">
                          {opt.descFa}
                        </div>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                          active
                            ? "border-[#FE8B03] bg-[#FE8B03] text-white"
                            : "border-[#1D1A18]/20"
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Extra Goals */}
          {currentStep === "extraGoals" && (
            <div>
              <h2 className="text-2xl font-black text-[#1D1A18]">
                در کنار آن، چه چیز دیگری برایتان مهم است؟
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#1D1A18]/65">
                اختیاری — می‌توانید چند مورد را انتخاب کنید.
              </p>
              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {EXTRA_GOAL_OPTIONS.map((opt) => {
                  const active = form.extraGoals.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleExtraGoal(opt.id)}
                      className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-right text-sm font-bold transition ${
                        active
                          ? "border-[#0D424D] bg-[#0D424D] text-white"
                          : "border-[#1D1A18]/12 bg-[#FFF4E9]/45 text-[#1D1A18] hover:border-[#0D424D]/40"
                      }`}
                    >
                      <span>{opt.labelFa}</span>
                      {active && <Check className="h-4 w-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. Care / Disclaimer */}
          {currentStep === "care" && (
            <div className="text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0D424D]/10 text-[#0D424D]">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <h2 className="text-2xl font-black text-[#1D1A18]">
                سلامت شما در اولویت است
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#1D1A18]/75">
                نورا یک ابزار کمک‌آموزشی و سبک زندگی است و جایگزین پزشک یا متخصص
                تغذیه نیست. اگر باردار هستید، شیردهی دارید، سن شما زیر ۱۸ سال است یا
                شرایط پزشکی خاصی مانند دیابت یا اختلالات خوردن دارید، حتماً پیش از
                تغییر رژیم غذایی با پزشک خود مشورت کنید.
              </p>
              <div className="mt-6 rounded-2xl border border-[#0D424D]/15 bg-[#0D424D]/5 p-4 text-right text-xs leading-6 text-[#0D424D]">
                نورا برای حفظ ایمنی شما از سقف کاهش کالری (۲۵٪) و کف روزانه‌ی ۱۲۰۰ تا
                ۱۵۰۰ کالری پیروی می‌کند.
              </div>
            </div>
          )}

          {/* 6. Birthday (Jalali) */}
          {currentStep === "birthday" && (
            <div>
              <h2 className="text-2xl font-black text-[#1D1A18]">
                تاریخ تولد شما چه روزی است؟
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#1D1A18]/65">
                سن محاسبه‌شده: <strong className="text-[#0D424D]">{toFaPlain(age)} سال</strong>
              </p>

              <div className="mt-7 grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#1D1A18]/65">
                    روز
                  </label>
                  <select
                    aria-label="روز تولد"
                    value={Math.min(form.birthDay, maxDayInMonth)}
                    onChange={(e) => updateForm({ birthDay: Number(e.target.value) })}
                    className="w-full rounded-2xl border border-[#1D1A18]/15 bg-[#FFF4E9]/50 px-3 py-3.5 text-sm font-bold text-[#1D1A18] focus:border-[#FE8B03] focus:outline-none"
                  >
                    {birthDays.map((d) => (
                      <option key={d} value={d}>
                        {toFaPlain(d)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#1D1A18]/65">
                    ماه
                  </label>
                  <select
                    aria-label="ماه تولد"
                    value={form.birthMonth}
                    onChange={(e) => updateForm({ birthMonth: Number(e.target.value) })}
                    className="w-full rounded-2xl border border-[#1D1A18]/15 bg-[#FFF4E9]/50 px-3 py-3.5 text-sm font-bold text-[#1D1A18] focus:border-[#FE8B03] focus:outline-none"
                  >
                    {JALALI_MONTHS.map((m, idx) => (
                      <option key={m} value={idx + 1}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#1D1A18]/65">
                    سال
                  </label>
                  <select
                    aria-label="سال تولد"
                    value={form.birthYear}
                    onChange={(e) => updateForm({ birthYear: Number(e.target.value) })}
                    className="w-full rounded-2xl border border-[#1D1A18]/15 bg-[#FFF4E9]/50 px-3 py-3.5 text-sm font-bold text-[#1D1A18] focus:border-[#FE8B03] focus:outline-none"
                  >
                    {birthYears.map((y) => (
                      <option key={y} value={y}>
                        {toFaPlain(y)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* 7. Height */}
          {currentStep === "height" && (
            <div className="text-center">
              <h2 className="text-2xl font-black text-[#1D1A18]">قد شما چقدر است؟</h2>
              <p className="mt-2 text-sm text-[#1D1A18]/65">
                برای محاسبه‌ی محدوده‌ی وزن سالم و سوخت‌وساز روزانه.
              </p>

              <div className="my-8 flex items-center justify-center gap-5">
                <button
                  type="button"
                  onClick={() =>
                    updateForm({ heightCm: Math.max(120, form.heightCm - 1) })
                  }
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-[#1D1A18]/15 text-xl font-bold text-[#1D1A18] hover:border-[#FE8B03] hover:text-[#FE8B03]"
                  aria-label="کاهش قد"
                >
                  −
                </button>
                <div className="min-w-[140px]">
                  <span className="text-5xl font-black text-[#1D1A18]">
                    {toFaPlain(form.heightCm)}
                  </span>
                  <span className="mr-1.5 text-base font-bold text-[#1D1A18]/55">
                    سانتی‌متر
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateForm({ heightCm: Math.min(230, form.heightCm + 1) })
                  }
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-[#1D1A18]/15 text-xl font-bold text-[#1D1A18] hover:border-[#FE8B03] hover:text-[#FE8B03]"
                  aria-label="افزایش قد"
                >
                  +
                </button>
              </div>

              <input
                type="range"
                min={120}
                max={230}
                step={1}
                value={form.heightCm}
                onChange={(e) => updateForm({ heightCm: Number(e.target.value) })}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#1D1A18]/10 accent-[#FE8B03]"
                aria-label="انتخاب قد"
              />
              <div className="mt-2 flex justify-between text-xs font-bold text-[#1D1A18]/45">
                <span>۱۲۰</span>
                <span>۱۷۵</span>
                <span>۲۳۰</span>
              </div>
            </div>
          )}

          {/* 8. Exercise Days */}
          {currentStep === "exercise" && (
            <div>
              <h2 className="text-2xl font-black text-[#1D1A18]">
                معمولاً کدام روزهای هفته ورزش می‌کنید؟
              </h2>
              <p className="mt-2 text-sm text-[#1D1A18]/65">
                هر روز که تمرین منظم دارید انتخاب کنید یا گزینه‌ی «ورزش نمی‌کنم» را
                بزنید.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {WEEK_DAYS_FA.map((day, idx) => {
                  const active = (form.exerciseDays ?? []).includes(idx);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleExerciseDay(idx)}
                      className={`rounded-2xl border px-3 py-3.5 text-sm font-bold transition ${
                        active
                          ? "border-[#FE8B03] bg-[#FE8B03] text-white"
                          : "border-[#1D1A18]/12 bg-[#FFF4E9]/50 text-[#1D1A18] hover:border-[#FE8B03]/50"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => updateForm({ exerciseDays: [] })}
                  className={`rounded-2xl border px-3 py-3.5 text-sm font-bold transition sm:col-span-1 ${
                    form.exerciseDays !== null && form.exerciseDays.length === 0
                      ? "border-[#0D424D] bg-[#0D424D] text-white"
                      : "border-[#1D1A18]/12 bg-white text-[#1D1A18]/75 hover:border-[#0D424D]/45"
                  }`}
                >
                  ورزش نمی‌کنم
                </button>
              </div>
            </div>
          )}

          {/* 9a. Exercise Minutes */}
          {currentStep === "exerciseMinutes" && (
            <div className="text-center">
              <h2 className="text-2xl font-black text-[#1D1A18]">
                هر جلسه‌ی ورزش شما به‌طور میانگین چند دقیقه است؟
              </h2>
              <p className="mt-2 text-sm text-[#1D1A18]/65">
                {toFaPlain(form.exerciseDays?.length ?? 0)} روز در هفته انتخاب کرده‌اید (مجموع:{" "}
                {toFaPlain((form.exerciseDays?.length ?? 0) * form.exerciseMinutes)} دقیقه در
                هفته)
              </p>

              <div className="my-8 flex items-center justify-center gap-5">
                <button
                  type="button"
                  onClick={() =>
                    updateForm({
                      exerciseMinutes: Math.max(10, form.exerciseMinutes - 5),
                    })
                  }
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-[#1D1A18]/15 text-xl font-bold text-[#1D1A18]"
                  aria-label="کاهش زمان تمرین"
                >
                  −
                </button>
                <div className="min-w-[140px]">
                  <span className="text-5xl font-black text-[#1D1A18]">
                    {toFaPlain(form.exerciseMinutes)}
                  </span>
                  <span className="mr-1.5 text-base font-bold text-[#1D1A18]/55">
                    دقیقه
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateForm({
                      exerciseMinutes: Math.min(180, form.exerciseMinutes + 5),
                    })
                  }
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-[#1D1A18]/15 text-xl font-bold text-[#1D1A18]"
                  aria-label="افزایش زمان تمرین"
                >
                  +
                </button>
              </div>

              <input
                type="range"
                min={10}
                max={180}
                step={5}
                value={form.exerciseMinutes}
                onChange={(e) =>
                  updateForm({ exerciseMinutes: Number(e.target.value) })
                }
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#1D1A18]/10 accent-[#FE8B03]"
                aria-label="انتخاب مدت تمرین"
              />
            </div>
          )}

          {/* 9b. Daily Move (if no exercise) */}
          {currentStep === "dailyMove" && (
            <div>
              <h2 className="text-2xl font-black text-[#1D1A18]">
                تحرک روزانه‌ی شما چطور است؟
              </h2>
              <p className="mt-2 text-sm text-[#1D1A18]/65">
                بر اساس فعالیت شغلی و رفت‌وآمد روزمره‌ی خود انتخاب کنید.
              </p>
              <div className="mt-6 space-y-3">
                {DAILY_MOVE_OPTIONS.map((opt) => {
                  const active = form.dailyMove === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateForm({ dailyMove: opt.id })}
                      className={`flex w-full items-center justify-between gap-4 rounded-2xl border-2 px-5 py-4 text-right transition ${
                        active
                          ? "border-[#FE8B03] bg-[#FFF4E9]"
                          : "border-[#1D1A18]/10 bg-white hover:border-[#FE8B03]/45"
                      }`}
                    >
                      <div>
                        <div className="text-base font-extrabold text-[#1D1A18]">
                          {opt.labelFa}
                        </div>
                        <div className="mt-1 text-xs leading-5 text-[#1D1A18]/65">
                          {opt.descFa}
                        </div>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                          active
                            ? "border-[#FE8B03] bg-[#FE8B03] text-white"
                            : "border-[#1D1A18]/20"
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 10. Current Weight */}
          {currentStep === "weight" && (
            <div className="text-center">
              <h2 className="text-2xl font-black text-[#1D1A18]">
                وزن فعلی شما چقدر است؟
              </h2>
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#0D424D]/8 px-3.5 py-1 text-xs font-bold text-[#0D424D]">
                <span>شاخص توده‌ی بدنی (BMI):</span>
                <span>{toFaDecimal(bmi, 1)}</span>
                <span>({BMI_BAND_LABELS_FA[bmiBand]})</span>
              </div>

              <div className="my-8 flex items-center justify-center gap-5">
                <button
                  type="button"
                  onClick={() =>
                    updateForm({
                      weightKg: Math.max(
                        30,
                        Math.round((form.weightKg - 0.5) * 10) / 10
                      ),
                    })
                  }
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-[#1D1A18]/15 text-xl font-bold text-[#1D1A18]"
                  aria-label="کاهش وزن فعلی"
                >
                  −
                </button>
                <div className="min-w-[160px]">
                  <span className="text-5xl font-black text-[#1D1A18]">
                    {toFaDecimal(form.weightKg, 1)}
                  </span>
                  <span className="mr-1.5 text-base font-bold text-[#1D1A18]/55">
                    کیلوگرم
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateForm({
                      weightKg: Math.min(
                        250,
                        Math.round((form.weightKg + 0.5) * 10) / 10
                      ),
                    })
                  }
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-[#1D1A18]/15 text-xl font-bold text-[#1D1A18]"
                  aria-label="افزایش وزن فعلی"
                >
                  +
                </button>
              </div>

              <input
                type="range"
                min={30}
                max={200}
                step={0.5}
                value={Math.min(200, form.weightKg)}
                onChange={(e) => updateForm({ weightKg: Number(e.target.value) })}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#1D1A18]/10 accent-[#FE8B03]"
                aria-label="انتخاب وزن فعلی"
              />
            </div>
          )}

          {/* 11. Body Summary (BMI Rail) */}
          {currentStep === "bodySummary" && (
            <div>
              <h2 className="text-2xl font-black text-[#1D1A18]">
                تصویر کلی بدن شما
              </h2>
              <p className="mt-2 text-sm text-[#1D1A18]/65">{bmiNote.rangeFa}</p>

              <div className="mt-7 rounded-2xl border border-[#1D1A18]/8 bg-[#FFF4E9]/60 p-5">
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-xs font-bold text-[#1D1A18]/55">
                      شاخص توده‌ی بدنی (BMI)
                    </div>
                    <div className="mt-1 text-4xl font-black text-[#1D1A18]">
                      {toFaDecimal(bmi, 1)}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-3.5 py-1 text-xs font-extrabold ${
                      bmiNote.tone === "good"
                        ? "bg-[#0D424D] text-white"
                        : "bg-[#FE8B03]/18 text-[#B85E00]"
                    }`}
                  >
                    {BMI_BAND_LABELS_FA[bmiBand]}
                  </span>
                </div>

                {/* Visual 15–40 BMI rail */}
                <div
                  className="relative mt-6 h-3 w-full overflow-visible rounded-full"
                  style={{
                    background:
                      "linear-gradient(to left, #D9534F 0%, #FE8B03 33%, #1C9988 66%, #5B8FD9 100%)",
                  }}
                >
                  <span
                    className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-[#1D1A18] shadow-md transition-all duration-500"
                    style={{ left: `${100 - bmiRailPct}%` }}
                  />
                </div>
                <div className="mt-2 flex justify-between text-[11px] font-bold text-[#1D1A18]/55">
                  <span>چاقی</span>
                  <span>اضافه‌وزن</span>
                  <span>طبیعی</span>
                  <span>کم‌وزن</span>
                </div>

                <div className="mt-4 text-xs font-bold text-[#0D424D]">
                  محدوده‌ی وزن سالم برای قد {toFaPlain(form.heightCm)} سانتی‌متر:{" "}
                  {toFaDecimal(healthyRange.min, 1)} تا{" "}
                  {toFaDecimal(healthyRange.max, 1)} کیلوگرم
                </div>
              </div>

              <ul className="mt-5 space-y-2 text-sm leading-6 text-[#1D1A18]/80">
                {bmiNote.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#FE8B03]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-4 flex items-start gap-2 rounded-xl bg-[#1D1A18]/[0.04] p-3 text-xs leading-5 text-[#1D1A18]/65">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1D1A18]/45" />
                <span>{BMI_LIMIT_NOTE_FA}</span>
              </p>
            </div>
          )}

          {/* 12. Target Weight */}
          {currentStep === "targetWeight" && (form.goal === "lose" || form.goal === "gain") && (
            <div className="text-center">
              <h2 className="text-2xl font-black text-[#1D1A18]">
                وزن هدف شما چقدر است؟
              </h2>
              <p className="mt-2 text-sm text-[#1D1A18]/65">
                محدوده‌ی پیشنهادی سالم: {toFaDecimal(healthyRange.min, 1)} تا{" "}
                {toFaDecimal(healthyRange.max, 1)} کیلوگرم
              </p>

              <div className="my-7 flex items-center justify-center gap-5">
                <button
                  type="button"
                  onClick={() =>
                    updateForm({
                      targetWeightKg: Math.max(
                        30,
                        Math.round((form.targetWeightKg - 0.5) * 10) / 10
                      ),
                    })
                  }
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-[#1D1A18]/15 text-xl font-bold text-[#1D1A18]"
                  aria-label="کاهش وزن هدف"
                >
                  −
                </button>
                <div className="min-w-[160px]">
                  <span className="text-5xl font-black text-[#1D1A18]">
                    {toFaDecimal(form.targetWeightKg, 1)}
                  </span>
                  <span className="mr-1.5 text-base font-bold text-[#1D1A18]/55">
                    کیلوگرم
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateForm({
                      targetWeightKg: Math.min(
                        200,
                        Math.round((form.targetWeightKg + 0.5) * 10) / 10
                      ),
                    })
                  }
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-[#1D1A18]/15 text-xl font-bold text-[#1D1A18]"
                  aria-label="افزایش وزن هدف"
                >
                  +
                </button>
              </div>

              <input
                type="range"
                min={35}
                max={160}
                step={0.5}
                value={Math.min(160, Math.max(35, form.targetWeightKg))}
                onChange={(e) =>
                  updateForm({ targetWeightKg: Number(e.target.value) })
                }
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#1D1A18]/10 accent-[#FE8B03]"
                aria-label="انتخاب وزن هدف"
              />

              {form.goal === "gain" && (
                <label className="mt-5 flex cursor-pointer items-center justify-center gap-2 text-xs font-bold text-[#0D424D]">
                  <input
                    type="checkbox"
                    checked={form.athlete}
                    onChange={(e) => updateForm({ athlete: e.target.checked })}
                    className="h-4 w-4 accent-[#0D424D]"
                  />
                  <span>ورزشکار هستم و هدفم افزایش توده‌ی عضلانی است</span>
                </label>
              )}

              {(targetBlock !== null ||
                goalNoRoom ||
                (form.goal === "lose" && form.targetWeightKg >= form.weightKg) ||
                (form.goal === "gain" && form.targetWeightKg <= form.weightKg)) && (
                <div className="mt-5 rounded-2xl border border-[#FE8B03]/35 bg-[#FFF4E9] p-4 text-right text-xs leading-6 text-[#8E4900]">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FE8B03]" />
                    <div>
                      {goalNoRoom
                        ? "وزن فعلی شما در محدوده‌ای است که تغییر بیشتر در این جهت توصیه نمی‌شود. می‌توانید هدف را به «حفظ وزن» تغییر دهید."
                        : targetBlock === "under"
                        ? `برای حفظ سلامت، وزن هدف نباید کمتر از ${toFaDecimal(
                            healthyRange.min,
                            1
                          )} کیلوگرم باشد.`
                        : targetBlock === "over"
                        ? `این وزن بالاتر از محدوده‌ی سالم (${toFaDecimal(
                            healthyRange.max,
                            1
                          )} کیلوگرم) است. اگر ورزشکار هستید، گزینه‌ی بالا را فعال کنید.`
                        : targetBlock === "athleteMax"
                        ? "وزن هدف بالاتر از سقف مجاز محاسباتی است."
                        : form.goal === "lose"
                        ? "وزن هدف باید کمتر از وزن فعلی شما باشد."
                        : "وزن هدف باید بیشتر از وزن فعلی شما باشد."}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateForm({ goal: "maintain" })}
                    className="mt-3 rounded-full bg-[#0D424D] px-4 py-1.5 text-xs font-bold text-white"
                  >
                    تغییر هدف به «حفظ وزن»
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 13. Weekly Rate */}
          {currentStep === "weeklyRate" && (form.goal === "lose" || form.goal === "gain") && (
            <div>
              <h2 className="text-2xl font-black text-[#1D1A18]">
                سرعت تغییر وزن را انتخاب کنید
              </h2>
              <p className="mt-2 text-sm text-[#1D1A18]/65">
                {previewTargetDate
                  ? `تاریخ تخمینی رسیدن به هدف: ${previewTargetDate}`
                  : "هرچه آرام‌تر، پایدارتر و راحت‌تر."}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {allowedRates.map((rate) => {
                  const active = Math.abs(selectedRate - rate) < 0.01;
                  return (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => updateForm({ weeklyGoalKg: rate })}
                      className={`rounded-2xl border-2 px-3 py-4 text-center transition ${
                        active
                          ? "border-[#FE8B03] bg-[#FFF4E9]"
                          : "border-[#1D1A18]/10 bg-white hover:border-[#FE8B03]/45"
                      }`}
                    >
                      <div className="text-lg font-black text-[#1D1A18]">
                        {toFaDecimal(rate, 2)}
                      </div>
                      <div className="text-[11px] font-bold text-[#1D1A18]/55">
                        کیلو در هفته
                      </div>
                      <div className="mt-1.5 inline-block rounded-full bg-[#0D424D]/10 px-2.5 py-0.5 text-[11px] font-extrabold text-[#0D424D]">
                        {RATE_LABEL_FA[rate]}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 rounded-2xl bg-[#FFF4E9]/70 p-4 text-sm leading-6 text-[#1D1A18]/80">
                {form.goal === "lose"
                  ? RATE_NOTE_LOSE_FA[selectedRate]
                  : RATE_NOTE_GAIN_FA[selectedRate]}
              </div>
            </div>
          )}

          {/* 14. Food Exclusions */}
          {currentStep === "foodExclusions" && (
            <div>
              <h2 className="text-2xl font-black text-[#1D1A18]">
                محدودیت یا حساسیت غذایی دارید؟
              </h2>
              <p className="mt-2 text-sm text-[#1D1A18]/65">
                اختیاری — پیشنهادهای غذایی در اپلیکیشن نورا بر همین اساس فیلتر می‌شوند.
              </p>

              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {FOOD_EXCLUSION_OPTIONS.map((opt) => {
                  const active = form.foodExclusions.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleFoodExclusion(opt.id)}
                      className={`rounded-2xl border px-4 py-3 text-right transition ${
                        active
                          ? "border-[#0D424D] bg-[#0D424D] text-white"
                          : "border-[#1D1A18]/12 bg-[#FFF4E9]/40 text-[#1D1A18] hover:border-[#0D424D]/45"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold">{opt.labelFa}</span>
                        {active && <Check className="h-4 w-4 shrink-0" />}
                      </div>
                      {opt.descFa && (
                        <div
                          className={`mt-0.5 text-[11px] ${
                            active ? "text-white/75" : "text-[#1D1A18]/55"
                          }`}
                        >
                          {opt.descFa}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 15. Name */}
          {currentStep === "name" && (
            <div>
              <h2 className="text-2xl font-black text-[#1D1A18]">
                شما را چطور صدا بزنیم؟
              </h2>
              <p className="mt-2 text-sm text-[#1D1A18]/65">
                لطفاً نام و نام خانوادگی خود را با حروف فارسی وارد کنید تا برنامه‌ی
                شخصی‌سازی‌شده آماده شود.
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#1D1A18]/75">
                    نام
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => updateForm({ name: e.target.value })}
                    placeholder="مثلاً سارا"
                    className="w-full rounded-2xl border border-[#1D1A18]/15 bg-[#FFF4E9]/40 px-4 py-3.5 text-base font-bold text-[#1D1A18] focus:border-[#FE8B03] focus:outline-none"
                  />
                  {form.name.trim().length > 0 && !isPersianNameValid(form.name) && (
                    <p className="mt-1 text-xs font-bold text-[#C93B2B]">
                      لطفاً دست‌کم ۲ حرف فارسی (بدون عدد یا حروف انگلیسی) وارد کنید.
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#1D1A18]/75">
                    نام خانوادگی
                  </label>
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={(e) => updateForm({ lastName: e.target.value })}
                    placeholder="مثلاً رضایی"
                    className="w-full rounded-2xl border border-[#1D1A18]/15 bg-[#FFF4E9]/40 px-4 py-3.5 text-base font-bold text-[#1D1A18] focus:border-[#FE8B03] focus:outline-none"
                  />
                  {form.lastName.trim().length > 0 &&
                    !isPersianNameValid(form.lastName) && (
                      <p className="mt-1 text-xs font-bold text-[#C93B2B]">
                        لطفاً دست‌کم ۲ حرف فارسی (بدون عدد یا حروف انگلیسی) وارد کنید.
                      </p>
                    )}
                </div>
              </div>
            </div>
          )}

          {/* 16. Summary Screen (matches plan.dart) */}
          {currentStep === "summary" && (
            <div>
              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FE8B03]/15 px-3.5 py-1 text-xs font-extrabold text-[#B85E00]">
                  <Sparkles className="h-3.5 w-3.5" />
                  برنامه‌ی شخصی آماده شد
                </span>
                <h2 className="mt-3 text-2xl font-black text-[#1D1A18] sm:text-3xl">
                  {form.name.trim() ? `${form.name.trim()} عزیز، ` : ""}این نقشه‌ی روزانه‌ی
                  شماست
                </h2>
                <p className="mt-1.5 text-xs font-bold text-[#1D1A18]/55">
                  سطح فعالیت: {ACTIVITY_LABELS_FA[plan.activity]} · سن: {toFaPlain(plan.age)}{" "}
                  سال
                </p>
              </div>

              {/* Daily Calorie Ring */}
              <div className="mt-6 flex flex-col items-center rounded-3xl bg-[#FFF4E9] p-6">
                <div className="relative flex h-44 w-44 items-center justify-center">
                  <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
                    <circle
                      cx="90"
                      cy="90"
                      r="76"
                      fill="none"
                      stroke="rgba(29,26,24,0.09)"
                      strokeWidth="12"
                    />
                    <circle
                      cx="90"
                      cy="90"
                      r="76"
                      fill="none"
                      stroke="#FE8B03"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 76}
                      strokeDashoffset={2 * Math.PI * 76 * 0.22}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-black text-[#1D1A18]">
                      <CountUp end={plan.dailyKcal} duration={0.9} />
                    </span>
                    <span className="mt-0.5 text-xs font-bold text-[#1D1A18]/60">
                      کالری هدف روزانه
                    </span>
                  </div>
                </div>

                {/* Macro Bars */}
                <div className="mt-5 grid w-full grid-cols-3 gap-3">
                  {[
                    {
                      label: "پروتئین",
                      grams: plan.proteinG,
                      pct: proteinPct,
                      color: "#D94F4F",
                    },
                    {
                      label: "کربوهیدرات",
                      grams: plan.carbG,
                      pct: carbPct,
                      color: "#0D424D",
                    },
                    {
                      label: "چربی",
                      grams: plan.fatG,
                      pct: fatPct,
                      color: "#FE8B03",
                    },
                  ].map((m) => (
                    <div
                      key={m.label}
                      className="rounded-2xl bg-white p-3 text-center shadow-sm"
                    >
                      <div className="text-xs font-bold text-[#1D1A18]/60">
                        {m.label}
                      </div>
                      <div className="mt-1 text-lg font-black text-[#1D1A18]">
                        {toFaPlain(m.grams)} گ
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#1D1A18]/8">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${m.pct}%`, backgroundColor: m.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3-line Personalized Analysis */}
              <div className="mt-5 rounded-2xl border border-[#1D1A18]/8 bg-[#FFF4E9]/40 p-5">
                <div className="mb-2.5 text-xs font-extrabold text-[#0D424D]">
                  تحلیل علمی برنامه‌ی شما
                </div>
                <ul className="space-y-2 text-sm leading-6 text-[#1D1A18]/80">
                  {plan.analysisLines.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-[#FE8B03]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Weight Journey SVG Curve */}
              {(form.goal === "lose" || form.goal === "gain") &&
                plan.goalDateJalaliFa && (
                  <div className="mt-5 rounded-2xl border border-[#1D1A18]/8 bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-extrabold text-[#1D1A18]">
                        مسیر وزن شما
                      </div>
                      <span className="rounded-full bg-[#0D424D]/10 px-3 py-1 text-[11px] font-bold text-[#0D424D]">
                        هدف: {plan.goalDateJalaliFa}
                      </span>
                    </div>
                    <svg
                      viewBox="0 0 300 132"
                      className="mt-3 h-32 w-full"
                      role="img"
                      aria-label="نمودار مسیر وزن"
                    >
                      <path
                        d={curvePath}
                        fill="none"
                        stroke="#FE8B03"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="24"
                        cy={form.goal === "lose" ? 30 : 112}
                        r="7"
                        fill="#1D1A18"
                      />
                      <circle
                        cx="276"
                        cy={form.goal === "lose" ? 112 : 30}
                        r="7"
                        fill="#0D424D"
                      />
                    </svg>
                    <div className="flex justify-between text-xs font-bold text-[#1D1A18]/70">
                      <span>فعلی: {toFaDecimal(form.weightKg, 1)} کیلو</span>
                      {plan.firstMilestoneKg > 0 && (
                        <span className="text-[#B85E00]">
                          نقطه‌ی عطف اول: {toFaDecimal(plan.firstMilestoneKg, 1)} کیلو در{" "}
                          {toFaPlain(plan.firstMilestoneWeeks)} هفته
                        </span>
                      )}
                      <span>هدف: {toFaDecimal(form.targetWeightKg, 1)} کیلو</span>
                    </div>
                  </div>
                )}

              {/* Hydration, Steps & Burn Tiles */}
              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-[#1D1A18]/8 bg-white p-3.5 text-center">
                  <Droplets className="mx-auto h-5 w-5 text-[#0D424D]" />
                  <div className="mt-1.5 text-sm font-black text-[#1D1A18]">
                    {toFaComma(plan.hydrationMl)}
                  </div>
                  <div className="text-[11px] font-bold text-[#1D1A18]/55">
                    میلی‌لیتر آب
                  </div>
                </div>
                <div className="rounded-2xl border border-[#1D1A18]/8 bg-white p-3.5 text-center">
                  <Footprints className="mx-auto h-5 w-5 text-[#FE8B03]" />
                  <div className="mt-1.5 text-sm font-black text-[#1D1A18]">
                    {toFaComma(plan.stepGoal)}
                  </div>
                  <div className="text-[11px] font-bold text-[#1D1A18]/55">
                    قدم روزانه
                  </div>
                </div>
                <div className="rounded-2xl border border-[#1D1A18]/8 bg-white p-3.5 text-center">
                  <Flame className="mx-auto h-5 w-5 text-[#D94F4F]" />
                  <div className="mt-1.5 text-sm font-black text-[#1D1A18]">
                    {toFaComma(plan.burnKcal)}
                  </div>
                  <div className="text-[11px] font-bold text-[#1D1A18]/55">
                    سوزاندن کالری
                  </div>
                </div>
              </div>

              {/* Honest Local-Only Notice */}
              <div className="mt-5 rounded-2xl border border-[#0D424D]/15 bg-[#0D424D]/5 p-4 text-xs leading-6 text-[#0D424D]">
                <strong>شفافیت:</strong> این نتیجه فقط روی مرورگر شما محاسبه و ذخیره
                شده است و هیچ حساب کاربری در وب ساخته نمی‌شود. برای ثبت روزانه‌ی غذا،
                خواب، چرخه، فستینگ، آب و ورزش، اپلیکیشن نورا را روی گوشی خود دریافت
                کنید.
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={onOpenDownload}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#FE8B03] px-6 py-4 text-sm font-black text-white shadow-[0_14px_30px_-10px_rgba(254,139,3,0.65)] transition hover:bg-[#E57D02]"
                >
                  <Download className="h-4 w-4" />
                  <span>دریافت اپلیکیشن نورا</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center justify-center gap-2 rounded-full border border-[#1D1A18]/15 bg-white px-5 py-4 text-sm font-bold text-[#1D1A18] transition hover:border-[#0D424D]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>محاسبه‌ی دوباره</span>
                </button>
              </div>
            </div>
          )}

          {/* Action Footer (all steps except summary) */}
          {currentStep !== "summary" && (
            <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#1D1A18]/8 pt-5">
              <button
                type="button"
                onClick={goBack}
                className="rounded-full px-4 py-3 text-sm font-bold text-[#1D1A18]/65 transition hover:bg-[#1D1A18]/5 hover:text-[#1D1A18]"
              >
                {safeIndex === 0 ? "بازگشت" : "مرحله‌ی قبل"}
              </button>

              <button
                type="button"
                onClick={goNext}
                disabled={!canContinue}
                className={`inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-black transition ${
                  canContinue
                    ? "bg-[#FE8B03] text-white shadow-[0_12px_26px_-10px_rgba(254,139,3,0.6)] hover:bg-[#E57D02]"
                    : "cursor-not-allowed bg-[#1D1A18]/10 text-[#1D1A18]/35"
                }`}
              >
                <span>
                  {currentStep === "welcome"
                    ? "شروع ارزیابی"
                    : currentStep === "name"
                    ? "مشاهده‌ی برنامه‌ی من"
                    : "ادامه"}
                </span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
