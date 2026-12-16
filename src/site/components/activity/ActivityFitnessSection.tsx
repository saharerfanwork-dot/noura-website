"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  Award,
  Calendar,
  Check,
  Clock,
  Edit3,
  Flame,
  Footprints,
  Info,
  Plus,
  RotateCcw,
  Scale,
  Smartphone,
  Trash2,
  X,
} from "lucide-react";
import { AnimatedContent } from "../../../components/reactbits/AnimatedContent";
import { faNum } from "../../../lib/format";
import {
  ACTIVITY_CATALOG,
  ACTIVITY_CATEGORIES,
  ActivityCategoryId,
  DEFAULT_TODAY_INDEX,
  DEFAULT_WEIGHT_KG,
  INITIAL_SAMPLE_WORKOUTS,
  INTENSITY_LABELS,
  PERSIAN_WEEKDAYS,
  WorkoutIntensity,
  WorkoutRecord,
  calculateMetKcal,
  getActivityById,
  isDuplicateWorkout,
  loadPersistedActivity,
  savePersistedActivity,
  workoutDisplayKcal,
} from "./activityData";
import { ActivityHeroAnimation, SportMotionIcon } from "./ActivityMotionIcons";

type StepConnectionState =
  | "connected-sample"
  | "disconnected"
  | "permission"
  | "empty";

const DURATION_PRESETS = [15, 30, 45, 60] as const;

function formatDurationFa(minutes: number): string {
  if (minutes <= 0) return "۰ دقیقه";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${faNum(m)} دقیقه`;
  if (m === 0) return `${faNum(h)} ساعت`;
  return `${faNum(h)} ساعت و ${faNum(m)} دقیقه`;
}

/**
 * Complete Daily Physical Activity & Fitness Tracker (`#spread-activity`):
 * 1. Hero («بدن شما در حرکت است») + 4 primary dynamic metrics + running silhouette
 * 2. Workout Registration («امروز چه ورزشی انجام دادید؟») + 5 categories + MET calculator
 * 3. Weekly Activity Analysis («روند فعالیت شما در این هفته») — 7 full Persian weekdays
 * 4. Exercise Calendar & Weekly Routine («تقویم فعالیت بدنی شما»)
 * 5. Recent Workouts («فعالیت‌های اخیر شما») with sport-specific icons, edit & delete
 * 6. Step Counter («قدم‌های روزانه شما») — secondary section at the END with truthful Health Connect states
 */
export const ActivityFitnessSection: React.FC = () => {
  const [workouts, setWorkouts] = useState<WorkoutRecord[]>(
    INITIAL_SAMPLE_WORKOUTS
  );
  const [weightKg, setWeightKg] = useState<number>(DEFAULT_WEIGHT_KG);
  const [hydrated, setHydrated] = useState(false);

  // Selected weekday for inspection (defaults to sample "today" = چهارشنبه)
  const [selectedDayIdx, setSelectedDayIdx] =
    useState<number>(DEFAULT_TODAY_INDEX);

  // Workout registration form state
  const [activeCategory, setActiveCategory] =
    useState<ActivityCategoryId>("cardio");
  const [selectedActivityId, setSelectedActivityId] =
    useState<string>("running");
  const [formDayIdx, setFormDayIdx] = useState<number>(DEFAULT_TODAY_INDEX);
  const [formStartTime, setFormStartTime] = useState<string>("18:00");
  const [formDuration, setFormDuration] = useState<number>(30);
  const [customDurationMode, setCustomDurationMode] = useState(false);
  const [formIntensity, setFormIntensity] =
    useState<WorkoutIntensity>("moderate");
  const [formDistance, setFormDistance] = useState<string>("");
  const [formHeartRate, setFormHeartRate] = useState<string>("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [achievementToast, setAchievementToast] = useState<string | null>(null);

  // Secondary Step Counter connection state (default: disconnected/truthful web preview or switchable)
  const [stepState, setStepState] =
    useState<StepConnectionState>("connected-sample");

  const formRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const saved = loadPersistedActivity();
    setWorkouts(saved.workouts);
    setWeightKg(saved.weightKg);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedActivity(workouts, weightKg);
  }, [hydrated, weightKg, workouts]);

  const selectedActivity = useMemo(
    () => getActivityById(selectedActivityId),
    [selectedActivityId]
  );

  const categoryActivities = useMemo(
    () => ACTIVITY_CATALOG.filter((a) => a.category === activeCategory),
    [activeCategory]
  );

  const activeMet = selectedActivity.metByIntensity[formIntensity];
  const liveEstimatedKcal = useMemo(
    () => calculateMetKcal(activeMet, weightKg, formDuration),
    [activeMet, formDuration, weightKg]
  );

  // Per-day aggregation across all 7 Persian weekdays (شنبه .. جمعه)
  const weeklyDays = useMemo(() => {
    return PERSIAN_WEEKDAYS.map((label, dayIndex) => {
      const items = workouts.filter((w) => w.dayIndex === dayIndex);
      const totalMin = items.reduce((s, w) => s + w.durationMin, 0);
      const totalKcal = items.reduce((s, w) => s + workoutDisplayKcal(w), 0);
      return {
        dayIndex,
        label,
        items,
        totalMin,
        totalKcal,
        sessionCount: items.length,
        active: items.length > 0,
      };
    });
  }, [workouts]);

  const todaySummary = weeklyDays[DEFAULT_TODAY_INDEX];
  const selectedDayData = weeklyDays[selectedDayIdx];

  const weeklyTotals = useMemo(() => {
    const totalMin = weeklyDays.reduce((s, d) => s + d.totalMin, 0);
    const totalSessions = weeklyDays.reduce((s, d) => s + d.sessionCount, 0);
    const activeDaysCount = weeklyDays.filter((d) => d.active).length;
    const avgDailyMin = Math.round(totalMin / 7);
    const mostActive = weeklyDays.reduce(
      (best, d) => (d.totalMin > best.totalMin ? d : best),
      weeklyDays[0]
    );
    return {
      totalMin,
      totalSessions,
      activeDaysCount,
      avgDailyMin,
      mostActive: mostActive.totalMin > 0 ? mostActive : null,
    };
  }, [weeklyDays]);

  const maxDayMin = useMemo(
    () => Math.max(60, ...weeklyDays.map((d) => d.totalMin)),
    [weeklyDays]
  );

  const handleSelectActivityCard = (activityId: string) => {
    const def = getActivityById(activityId);
    setSelectedActivityId(def.id);
    setActiveCategory(def.category);
    setFormNotice(null);
  };

  const handleSaveWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    setFormNotice(null);
    const safeDuration = Math.max(5, Math.min(360, Math.round(formDuration)));
    const parsedDist = formDistance ? Number(formDistance) : undefined;
    const parsedHr = formHeartRate ? Number(formHeartRate) : undefined;

    if (
      !editingId &&
      isDuplicateWorkout(workouts, {
        activityId: selectedActivity.id,
        dayIndex: formDayIdx,
        startTime: formStartTime,
      })
    ) {
      setFormNotice(
        "فعالیت مشابهی در همین روز و ساعت ثبت شده است (جلوگیری از ثبت تکراری)."
      );
      return;
    }

    const kcal = calculateMetKcal(activeMet, weightKg, safeDuration);

    if (editingId) {
      setWorkouts((prev) =>
        prev.map((w) =>
          w.id === editingId
            ? {
                ...w,
                activityId: selectedActivity.id,
                nameFa: selectedActivity.nameFa,
                category: selectedActivity.category,
                motionKind: selectedActivity.motionKind,
                dayIndex: formDayIdx,
                startTime: formStartTime,
                durationMin: safeDuration,
                intensity: formIntensity,
                met: activeMet,
                estimatedKcal: kcal,
                deviceActiveKcal: undefined,
                distanceKm:
                  parsedDist && parsedDist > 0 ? parsedDist : undefined,
                heartRateBpm:
                  parsedHr && parsedHr >= 40 && parsedHr <= 220
                    ? Math.round(parsedHr)
                    : undefined,
                source: "manual",
              }
            : w
        )
      );
      setEditingId(null);
      setAchievementToast("تغییرات جلسه تمرین با موفقیت ذخیره شد.");
    } else {
      const nextRecord: WorkoutRecord = {
        id: `manual-${Date.now()}`,
        activityId: selectedActivity.id,
        nameFa: selectedActivity.nameFa,
        category: selectedActivity.category,
        motionKind: selectedActivity.motionKind,
        dayIndex: formDayIdx,
        startTime: formStartTime,
        durationMin: safeDuration,
        intensity: formIntensity,
        met: activeMet,
        estimatedKcal: kcal,
        distanceKm: parsedDist && parsedDist > 0 ? parsedDist : undefined,
        heartRateBpm:
          parsedHr && parsedHr >= 40 && parsedHr <= 220
            ? Math.round(parsedHr)
            : undefined,
        source: "manual",
      };
      setWorkouts((prev) => [nextRecord, ...prev]);
      setSelectedDayIdx(formDayIdx);
      setAchievementToast(
        `${selectedActivity.nameFa} (${faNum(safeDuration)} دقیقه • حدود ${faNum(
          kcal
        )} کیلوکالری تخمینی) ثبت شد.`
      );
    }

    setFormDistance("");
    setFormHeartRate("");
    window.setTimeout(() => setAchievementToast(null), 4200);
  };

  const handleEditWorkout = (w: WorkoutRecord) => {
    setEditingId(w.id);
    setActiveCategory(w.category);
    setSelectedActivityId(w.activityId);
    setFormDayIdx(w.dayIndex);
    setFormStartTime(w.startTime);
    setFormDuration(w.durationMin);
    setCustomDurationMode(
      !DURATION_PRESETS.includes(
        w.durationMin as (typeof DURATION_PRESETS)[number]
      )
    );
    setFormIntensity(w.intensity);
    setFormDistance(w.distanceKm ? String(w.distanceKm) : "");
    setFormHeartRate(w.heartRateBpm ? String(w.heartRateBpm) : "");
    setFormNotice(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const handleDeleteWorkout = (id: string) => {
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
    if (editingId === id) {
      setEditingId(null);
    }
  };

  const handleResetSamples = () => {
    setWorkouts(INITIAL_SAMPLE_WORKOUTS);
    setWeightKg(DEFAULT_WEIGHT_KG);
    setEditingId(null);
    setFormNotice(null);
  };

  // Secondary Step Counter values (truthful web preview)
  const stepGoal = 8500;
  const sampleSteps = stepState === "connected-sample" ? 6420 : 0;
  const stepPct = Math.min(100, Math.round((sampleSteps / stepGoal) * 100));
  const stepRingR = 46;
  const stepRingCirc = 2 * Math.PI * stepRingR;
  const stepRingOffset = stepRingCirc * (1 - stepPct / 100);

  return (
    <AnimatedContent distance={26} duration={560}>
      <article
        id="spread-activity"
        aria-label="فعالیت بدنی و تناسب اندام در نورا"
        className="scroll-mt-24 space-y-8"
      >
        {/* ── 1. SECTION HERO — TODAY'S ACTIVITY («بدن شما در حرکت است») ── */}
        <div
          className="overflow-hidden rounded-[2rem] border p-6 sm:p-8 lg:p-10"
          style={{
            background:
              "linear-gradient(155deg, var(--surface-card-solid) 0%, rgba(27, 127, 168, 0.06) 55%, rgba(13, 66, 77, 0.05) 100%)",
            borderColor: "rgba(27, 127, 168, 0.24)",
          }}
        >
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#1B7FA8]">
                <span className="inline-flex items-center gap-1.5">
                  <Activity className="h-4 w-4" />
                  پایش کامل فعالیت بدنی و ورزش روزانه
                </span>
                <span className="rounded-full bg-[#1B7FA8]/12 px-2.5 py-0.5 text-[11px] text-[#0D424D]">
                  پیش‌نمایش تعاملی (قابل ثبت و ویرایش)
                </span>
              </div>

              <h2 className="font-persian text-3xl font-black leading-tight text-[#1D1A18] sm:text-4xl">
                بدن شما در حرکت است
              </h2>
              <p className="max-w-2xl font-persian text-sm leading-7 text-ink-2 sm:text-base">
                فعالیت‌های روزانه‌تان را دنبال کنید و روند پیشرفت خود را بهتر
                بشناسید.
              </p>

              {/* Body Weight Control for Live MET Calculations */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <label className="inline-flex items-center gap-2 rounded-xl border border-[#1B7FA8]/25 bg-white/85 px-3 py-1.5 text-xs font-bold text-[#0D424D]">
                  <Scale className="h-3.5 w-3.5 text-[#1B7FA8]" />
                  <span>وزن برای محاسبه MET:</span>
                  <input
                    type="number"
                    min={30}
                    max={220}
                    value={weightKg}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isFinite(val)) {
                        setWeightKg(Math.max(30, Math.min(220, val)));
                      }
                    }}
                    aria-label="وزن کاربر به کیلوگرم"
                    className="w-14 rounded-lg border border-[#1B7FA8]/25 bg-[#FFF4E9]/60 px-2 py-0.5 text-center font-black tabular-nums text-[#1D1A18] focus:border-[#1B7FA8] focus:outline-none"
                  />
                  <span>کیلوگرم</span>
                </label>

                <button
                  type="button"
                  onClick={handleResetSamples}
                  className="inline-flex items-center gap-1 rounded-xl border border-ink-1/15 bg-white/75 px-3 py-1.5 text-[11px] font-bold text-ink-2 transition hover:bg-white hover:text-ink-1"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>بازنشانی نمونه هفته</span>
                </button>
              </div>
            </div>

            {/* Minimal Athletic Hero Animation */}
            <ActivityHeroAnimation
              progressPct={Math.round((todaySummary.totalMin / 60) * 100)}
            />
          </div>

          {/* 4 Primary Dynamic Metrics (Today's Overview) */}
          <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#1B7FA8]/20 bg-white/85 p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink-3">
                <Clock className="h-3.5 w-3.5 text-[#1B7FA8]" />
                <span>مدت فعالیت امروز ({PERSIAN_WEEKDAYS[DEFAULT_TODAY_INDEX]})</span>
              </div>
              <div
                data-activity-today-duration
                className="mt-1.5 font-persian text-xl font-black text-[#1D1A18] sm:text-2xl"
              >
                {formatDurationFa(todaySummary.totalMin)}
              </div>
            </div>

            <div className="rounded-2xl border border-[#1B7FA8]/20 bg-white/85 p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink-3">
                <Flame className="h-3.5 w-3.5 text-[#FE8B03]" />
                <span>کالری مصرف‌شده تخمینی امروز</span>
              </div>
              <div
                data-activity-today-kcal
                className="mt-1.5 font-persian text-xl font-black tabular-nums text-[#1D1A18] sm:text-2xl"
              >
                {faNum(todaySummary.totalKcal)}{" "}
                <span className="text-xs font-bold text-ink-3">کیلوکالری</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#1B7FA8]/20 bg-white/85 p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink-3">
                <Award className="h-3.5 w-3.5 text-[#0D424D]" />
                <span>جلسات تمرین امروز</span>
              </div>
              <div
                data-activity-today-sessions
                className="mt-1.5 font-persian text-xl font-black tabular-nums text-[#1D1A18] sm:text-2xl"
              >
                {faNum(todaySummary.sessionCount)}{" "}
                <span className="text-xs font-bold text-ink-3">جلسه تمرین</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#1B7FA8]/20 bg-white/85 p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink-3">
                <Calendar className="h-3.5 w-3.5 text-[#1B7FA8]" />
                <span>روزهای فعال این هفته</span>
              </div>
              <div
                data-activity-active-days
                className="mt-1.5 font-persian text-xl font-black tabular-nums text-[#0D424D] sm:text-2xl"
              >
                {faNum(weeklyTotals.activeDaysCount)}{" "}
                <span className="text-xs font-bold text-ink-3">از ۷ روز</span>
              </div>
            </div>
          </div>

          {/* Tasteful Achievement Confirmation Toast */}
          {achievementToast && (
            <div
              role="status"
              data-activity-toast="true"
              className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-[#1B7FA8]/35 bg-[#1B7FA8]/10 px-4 py-3 text-xs font-black text-[#0D424D]"
            >
              <span className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-[#FE8B03]" />
                {achievementToast}
              </span>
              <button
                type="button"
                onClick={() => setAchievementToast(null)}
                aria-label="بستن پیام تأیید"
                className="text-ink-3 hover:text-ink-1"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* ── 2. WORKOUT RECORDING («امروز چه ورزشی انجام دادید؟») ──────── */}
        <div
          ref={formRef}
          className="rounded-[2rem] border p-6 sm:p-8"
          style={{
            background: "var(--surface-card-solid)",
            borderColor: "var(--hairline-strong)",
          }}
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="font-persian text-2xl font-black text-[#1D1A18]">
                امروز چه ورزشی انجام دادید؟
              </h3>
              <p className="mt-1 text-xs leading-6 text-ink-3 sm:text-sm">
                فعالیت خود را ثبت کنید تا تصویر دقیق‌تری از تحرک روزانه‌تان داشته
                باشید.
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="inline-flex items-center gap-1 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-extrabold text-[#1D1A18]"
              >
                <X className="h-3.5 w-3.5" />
                لغو ویرایش
              </button>
            )}
          </div>

          {/* 5 Category Tabs */}
          <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="دسته‌بندی ورزش‌ها">
            {ACTIVITY_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    const first = ACTIVITY_CATALOG.find(
                      (a) => a.category === cat.id
                    );
                    if (first) setSelectedActivityId(first.id);
                  }}
                  className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                    active
                      ? "bg-[#0D424D] text-white shadow-sm"
                      : "bg-[#FFF4E9] text-ink-2 hover:bg-[#1B7FA8]/12"
                  }`}
                >
                  {cat.labelFa}
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Activity Cards Grid (7 cols) */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:col-span-7">
              {categoryActivities.map((act) => {
                const selected = selectedActivityId === act.id;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => handleSelectActivityCard(act.id)}
                    className={`flex flex-col items-center justify-center rounded-2xl border p-3.5 text-center transition ${
                      selected
                        ? "border-[#1B7FA8] bg-[#1B7FA8]/10 shadow-sm"
                        : "border-ink-1/10 bg-[#FFF4E9]/50 hover:border-[#1B7FA8]/40 hover:bg-white"
                    }`}
                  >
                    <SportMotionIcon kind={act.motionKind} className="h-11 w-11" />
                    <span className="mt-2 font-persian text-xs font-black text-[#1D1A18]">
                      {act.nameFa}
                    </span>
                    <span
                      dir="ltr"
                      className="mt-0.5 text-[10px] font-bold text-ink-3"
                    >
                      MET {faNum(act.metByIntensity.moderate)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Interactive Workout Form & Live MET Calorie Estimator (5 cols) */}
            <form
              onSubmit={handleSaveWorkout}
              className="space-y-4 rounded-2xl border border-[#1B7FA8]/25 bg-[#FFF4E9]/65 p-5 lg:col-span-5"
            >
              <div className="flex items-center justify-between gap-2 border-b border-ink-1/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <SportMotionIcon
                    kind={selectedActivity.motionKind}
                    className="h-9 w-9"
                  />
                  <div>
                    <div className="text-[11px] font-bold text-[#1B7FA8]">
                      {editingId ? "ویرایش جلسه تمرین" : "ثبت فعالیت انتخاب‌شده"}
                    </div>
                    <div className="font-persian text-base font-black text-[#1D1A18]">
                      {selectedActivity.nameFa}
                    </div>
                  </div>
                </div>
                <span
                  dir="ltr"
                  className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-black text-[#0D424D]"
                >
                  MET {faNum(activeMet)}
                </span>
              </div>

              {/* Day of Week & Start Time */}
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-bold text-ink-2">
                  <span>روز هفته</span>
                  <select
                    value={formDayIdx}
                    onChange={(e) => setFormDayIdx(Number(e.target.value))}
                    aria-label="روز هفته تمرین"
                    className="w-full rounded-xl border border-ink-1/15 bg-white px-3 py-2 text-xs font-bold text-[#1D1A18] focus:border-[#1B7FA8] focus:outline-none"
                  >
                    {PERSIAN_WEEKDAYS.map((day, idx) => (
                      <option key={day} value={idx}>
                        {day}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-bold text-ink-2">
                  <span>ساعت شروع</span>
                  <input
                    type="time"
                    value={formStartTime}
                    onChange={(e) => setFormStartTime(e.target.value)}
                    aria-label="ساعت شروع تمرین"
                    className="w-full rounded-xl border border-ink-1/15 bg-white px-3 py-2 text-xs font-bold text-[#1D1A18] focus:border-[#1B7FA8] focus:outline-none"
                  />
                </label>
              </div>

              {/* Duration Presets (15, 30, 45, 60 + Custom) */}
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-ink-2">مدت تمرین</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {DURATION_PRESETS.map((min) => {
                    const active = !customDurationMode && formDuration === min;
                    return (
                      <button
                        key={min}
                        type="button"
                        onClick={() => {
                          setCustomDurationMode(false);
                          setFormDuration(min);
                        }}
                        className={`rounded-xl py-2 text-xs font-extrabold transition ${
                          active
                            ? "bg-[#1B7FA8] text-white"
                            : "bg-white text-ink-2 hover:bg-[#1B7FA8]/10"
                        }`}
                      >
                        {faNum(min)} د
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setCustomDurationMode(true)}
                    className={`rounded-xl py-2 text-[11px] font-extrabold transition ${
                      customDurationMode
                        ? "bg-[#1B7FA8] text-white"
                        : "bg-white text-ink-2 hover:bg-[#1B7FA8]/10"
                    }`}
                  >
                    دلخواه
                  </button>
                </div>

                {customDurationMode && (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="number"
                      min={5}
                      max={360}
                      value={formDuration}
                      onChange={(e) =>
                        setFormDuration(
                          Math.max(5, Math.min(360, Number(e.target.value) || 5))
                        )
                      }
                      aria-label="مدت زمان دلخواه به دقیقه"
                      className="w-24 rounded-xl border border-[#1B7FA8]/35 bg-white px-3 py-1.5 text-center text-xs font-black text-[#1D1A18]"
                    />
                    <span className="text-xs font-bold text-ink-2">دقیقه</span>
                  </div>
                )}
              </div>

              {/* Segmented Intensity Control */}
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-ink-2">شدت تمرین</div>
                <div
                  className="grid grid-cols-3 gap-1.5 rounded-xl bg-white p-1"
                  role="radiogroup"
                  aria-label="شدت تمرین"
                >
                  {(["light", "moderate", "vigorous"] as WorkoutIntensity[]).map(
                    (level) => {
                      const active = formIntensity === level;
                      return (
                        <button
                          key={level}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setFormIntensity(level)}
                          className={`rounded-lg py-1.5 text-xs font-extrabold transition ${
                            active
                              ? "bg-[#0D424D] text-white shadow-sm"
                              : "text-ink-2 hover:bg-[#FFF4E9]"
                          }`}
                        >
                          {INTENSITY_LABELS[level]}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Optional Distance & Heart Rate */}
              <div className="grid grid-cols-2 gap-3">
                {selectedActivity.supportsDistance && (
                  <label className="space-y-1 text-[11px] font-bold text-ink-3">
                    <span>مسافت (کیلومتر - اختیاری)</span>
                    <input
                      type="number"
                      step="0.1"
                      min={0}
                      max={200}
                      placeholder="مثلاً ۳٫۵"
                      value={formDistance}
                      onChange={(e) => setFormDistance(e.target.value)}
                      className="w-full rounded-xl border border-ink-1/15 bg-white px-3 py-1.5 text-xs font-bold text-[#1D1A18]"
                    />
                  </label>
                )}
                <label className="space-y-1 text-[11px] font-bold text-ink-3">
                  <span>ضربان قلب (اختیاری)</span>
                  <input
                    type="number"
                    min={40}
                    max={220}
                    placeholder="مثلاً ۱۳۵"
                    value={formHeartRate}
                    onChange={(e) => setFormHeartRate(e.target.value)}
                    className="w-full rounded-xl border border-ink-1/15 bg-white px-3 py-1.5 text-xs font-bold text-[#1D1A18]"
                  />
                </label>
              </div>

              {/* Live MET Calorie-Burn Estimate Box */}
              <div className="rounded-xl border border-[#1B7FA8]/25 bg-white p-3.5">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="text-[#0D424D]">کالری مصرف‌شده تخمینی:</span>
                  <span
                    data-met-preview-kcal
                    className="text-lg font-black tabular-nums text-[#1B7FA8]"
                  >
                    {faNum(liveEstimatedKcal)} کیلوکالری
                  </span>
                </div>
                <p className="mt-1 text-[10.5px] leading-5 text-ink-3">
                  بر اساس فرمول علمی MET ({faNum(activeMet)} × ۳٫۵ ×{" "}
                  {faNum(weightKg)} کیلوگرم ÷ ۲۰۰ × {faNum(formDuration)} دقیقه).
                  این مقدار صرفاً کالری فعال تخمینی تمرین است، نه کل انرژی روزانه.
                </p>
              </div>

              {formNotice && (
                <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-[11px] font-bold text-[#1D1A18]">
                  {formNotice}
                </div>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B7FA8] py-2.5 text-xs font-black text-white shadow-sm transition hover:bg-[#0D424D]"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {editingId ? "ذخیره تغییرات تمرین" : "ثبت این فعالیت در گزارش امروز"}
                </span>
              </button>
            </form>
          </div>
        </div>

        {/* ── 3 & 4. WEEKLY ACTIVITY ANALYSIS + EXERCISE CALENDAR ──────── */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Weekly Bar Chart (7 cols) */}
          <div
            className="rounded-[2rem] border p-6 sm:p-7 lg:col-span-7"
            style={{
              background: "var(--surface-card-solid)",
              borderColor: "var(--hairline-strong)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-persian text-xl font-black text-[#1D1A18]">
                  روند فعالیت شما در این هفته
                </h3>
                <p className="mt-0.5 text-xs text-ink-3">
                  برای مشاهده جزئیات تمرین‌ها، هر روز هفته را انتخاب کنید.
                </p>
              </div>
              <span className="rounded-full bg-[#1B7FA8]/10 px-3 py-1 text-[11px] font-black text-[#0D424D]">
                مجموع هفته: {formatDurationFa(weeklyTotals.totalMin)}
              </span>
            </div>

            {/* 7 Complete Persian Weekday Bars */}
            <div className="mt-7 grid grid-cols-7 items-end gap-1.5 sm:gap-3">
              {weeklyDays.map((day) => {
                const selected = selectedDayIdx === day.dayIndex;
                const barPct =
                  day.totalMin > 0
                    ? Math.max(14, Math.round((day.totalMin / maxDayMin) * 100))
                    : 6;
                return (
                  <button
                    key={day.label}
                    type="button"
                    onClick={() => setSelectedDayIdx(day.dayIndex)}
                    aria-label={`جزئیات فعالیت روز ${day.label}`}
                    className="group flex flex-col items-center gap-2 focus:outline-none"
                  >
                    <span className="whitespace-nowrap text-[9.5px] font-bold tabular-nums text-ink-3 sm:text-[11px]">
                      {day.totalMin > 0 ? `${faNum(day.totalMin)} د` : "—"}
                    </span>
                    <div className="flex h-40 w-full items-end rounded-xl bg-[#FFF4E9] p-1.5">
                      <div
                        className={`w-full rounded-lg transition-all duration-500 ${
                          !day.active
                            ? "bg-ink-1/10"
                            : selected
                            ? "bg-[#FE8B03] shadow-sm"
                            : "bg-[#1B7FA8] group-hover:bg-[#0D424D]"
                        }`}
                        style={{ height: `${barPct}%` }}
                      />
                    </div>
                    <span
                      className={`whitespace-nowrap text-[9px] font-extrabold sm:text-xs ${
                        selected
                          ? "text-[#FE8B03]"
                          : day.active
                          ? "text-[#1D1A18]"
                          : "text-ink-4"
                      }`}
                    >
                      {day.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Weekly Summary Metrics */}
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl bg-[#FFF4E9] p-3">
                <div className="text-[10.5px] font-bold text-ink-3">
                  مجموع مدت هفته
                </div>
                <div className="mt-0.5 text-xs font-black text-[#1D1A18]">
                  {formatDurationFa(weeklyTotals.totalMin)}
                </div>
              </div>
              <div className="rounded-xl bg-[#FFF4E9] p-3">
                <div className="text-[10.5px] font-bold text-ink-3">
                  تعداد جلسات
                </div>
                <div className="mt-0.5 text-xs font-black tabular-nums text-[#1D1A18]">
                  {faNum(weeklyTotals.totalSessions)} جلسه
                </div>
              </div>
              <div className="rounded-xl bg-[#FFF4E9] p-3">
                <div className="text-[10.5px] font-bold text-ink-3">
                  میانگین روزانه
                </div>
                <div className="mt-0.5 text-xs font-black tabular-nums text-[#1D1A18]">
                  {faNum(weeklyTotals.avgDailyMin)} دقیقه
                </div>
              </div>
              <div className="rounded-xl bg-[#FFF4E9] p-3">
                <div className="text-[10.5px] font-bold text-ink-3">
                  پرفعالیت‌ترین روز
                </div>
                <div className="mt-0.5 text-xs font-black text-[#0D424D]">
                  {weeklyTotals.mostActive
                    ? weeklyTotals.mostActive.label
                    : "ثبت نشده"}
                </div>
              </div>
            </div>
          </div>

          {/* Weekly Routine Calendar (5 cols) */}
          <div
            className="flex flex-col justify-between rounded-[2rem] border p-6 sm:p-7 lg:col-span-5"
            style={{
              background: "var(--surface-card-solid)",
              borderColor: "var(--hairline-strong)",
            }}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-persian text-xl font-black text-[#1D1A18]">
                  تقویم فعالیت بدنی شما
                </h3>
                <Calendar className="h-4 w-4 text-[#1B7FA8]" />
              </div>
              <p className="mt-1 text-xs font-bold text-[#0D424D]">
                این هفته {faNum(weeklyTotals.activeDaysCount)} روز فعالیت داشته‌اید.
              </p>

              <div className="mt-4 space-y-2">
                {weeklyDays.map((day) => {
                  const isSelected = selectedDayIdx === day.dayIndex;
                  return (
                    <button
                      key={day.label}
                      type="button"
                      onClick={() => setSelectedDayIdx(day.dayIndex)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-right text-xs transition ${
                        isSelected
                          ? "border-[#1B7FA8] bg-[#1B7FA8]/10"
                          : day.active
                          ? "border-[#1B7FA8]/20 bg-[#FFF4E9]/60 hover:border-[#1B7FA8]/45"
                          : "border-ink-1/10 bg-white hover:bg-[#FFF4E9]/40"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            day.active ? "bg-[#1B7FA8]" : "bg-ink-1/15"
                          }`}
                        />
                        <span className="font-black text-[#1D1A18]">
                          {day.label}
                        </span>
                      </div>

                      {day.active ? (
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <span className="text-[11px] font-bold text-ink-2">
                            {day.items.map((i) => i.nameFa).join("، ")}
                          </span>
                          <span className="rounded-md bg-white px-2 py-0.5 text-[10.5px] font-black text-[#0D424D]">
                            {faNum(day.totalMin)} د
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] font-medium text-ink-4">
                          استراحت / بدون ثبت
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Day Inspector */}
            <div className="mt-4 rounded-xl border border-[#1B7FA8]/20 bg-[#FFF4E9]/70 px-4 py-3 text-xs">
              <div className="font-black text-[#0D424D]">
                جزئیات روز {selectedDayData.label}:
              </div>
              {selectedDayData.active ? (
                <div className="mt-1 text-ink-2">
                  {faNum(selectedDayData.sessionCount)} جلسه •{" "}
                  {formatDurationFa(selectedDayData.totalMin)} •{" "}
                  {faNum(selectedDayData.totalKcal)} کیلوکالری فعال
                </div>
              ) : (
                <div className="mt-1 text-ink-3">
                  در این روز فعالیتی ثبت نشده است؛ روزهای استراحت بخشی طبیعی از
                  برنامه پایدار هستند.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── 5. RECENT WORKOUTS («فعالیت‌های اخیر شما») ────────────────── */}
        <div
          className="rounded-[2rem] border p-6 sm:p-8"
          style={{
            background: "var(--surface-card-solid)",
            borderColor: "var(--hairline-strong)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-persian text-xl font-black text-[#1D1A18]">
                فعالیت‌های اخیر شما
              </h3>
              <p className="mt-0.5 text-xs text-ink-3">
                هر جلسه را می‌توانید ویرایش یا حذف کنید؛ کالری‌های دستی به‌عنوان
                برآورد تخمینی نمایش داده می‌شوند.
              </p>
            </div>
            <span className="text-xs font-bold text-ink-3">
              {faNum(workouts.length)} فعالیت ثبت‌شده
            </span>
          </div>

          {workouts.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-ink-1/20 bg-[#FFF4E9]/50 p-6 text-center text-xs font-bold text-ink-3">
              هنوز تمرینی ثبت نشده است. از بخش «امروز چه ورزشی انجام دادید؟» اولین
              فعالیت خود را اضافه کنید.
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
              {workouts.map((w) => (
                <div
                  key={w.id}
                  data-workout-item={w.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-ink-1/10 bg-[#FFF4E9]/45 p-4 transition hover:border-[#1B7FA8]/35"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                      <SportMotionIcon kind={w.motionKind} className="h-10 w-10" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-persian text-sm font-black text-[#1D1A18]">
                          {w.nameFa}
                        </span>
                        <span className="rounded-full bg-[#1B7FA8]/12 px-2 py-0.5 text-[10px] font-extrabold text-[#0D424D]">
                          {INTENSITY_LABELS[w.intensity]}
                        </span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-ink-3">
                          {w.source === "health-connect-sample"
                            ? "نمونه Health Connect"
                            : "ثبت دستی"}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-ink-3">
                        <span>
                          {PERSIAN_WEEKDAYS[w.dayIndex]} • ساعت {w.startTime}
                        </span>
                        <span>• {faNum(w.durationMin)} دقیقه</span>
                        {w.distanceKm && (
                          <span>• {faNum(w.distanceKm)} کیلومتر</span>
                        )}
                      </div>
                      <div className="text-[11px] font-extrabold text-[#1B7FA8]">
                        {w.deviceActiveKcal !== undefined
                          ? `${faNum(w.deviceActiveKcal)} کیلوکالری فعال (ثبت دستگاه)`
                          : `${faNum(w.estimatedKcal)} کیلوکالری مصرف‌شده تخمینی`}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEditWorkout(w)}
                      aria-label={`ویرایش ${w.nameFa}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-ink-1/15 bg-white text-ink-2 transition hover:border-[#1B7FA8] hover:text-[#1B7FA8]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteWorkout(w.id)}
                      aria-label={`حذف ${w.nameFa}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-ink-1/15 bg-white text-ink-2 transition hover:border-red-500 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── 6. STEP COUNTER — SECONDARY SECTION AT THE END («قدم‌های روزانه شما») ── */}
        <div
          id="spread-steps"
          className="rounded-[2rem] border p-6 sm:p-8"
          style={{
            background: "rgba(13, 66, 77, 0.04)",
            borderColor: "rgba(13, 66, 77, 0.16)",
          }}
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0D424D]">
                <Footprints className="h-4 w-4 text-[#1B7FA8]" />
                <span>بخش تکمیلی پایش حرکت</span>
              </div>
              <h3 className="font-persian text-xl font-black text-[#1D1A18]">
                قدم‌های روزانه شما
              </h3>
              <p className="text-xs leading-6 text-ink-3">
                قدم‌هایتان را از طریق گوشی یا دستبند هوشمند دنبال کنید.
              </p>

              {/* Truthful Health Connect State Switcher (for transparent preview of all 4 app states) */}
              <div className="flex flex-wrap gap-1.5 pt-2">
                {(
                  [
                    { id: "connected-sample", label: "متصل (نمونه)" },
                    { id: "disconnected", label: "متصل نیست" },
                    { id: "permission", label: "نیاز به مجوز" },
                    { id: "empty", label: "بدون داده امروز" },
                  ] as { id: StepConnectionState; label: string }[]
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStepState(st.id)}
                    className={`rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                      stepState === st.id
                        ? "bg-[#0D424D] text-white"
                        : "bg-white text-ink-2 hover:bg-[#1B7FA8]/10"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {/* Exact Connection State Message */}
              <div
                data-step-state={stepState}
                className="mt-3 flex items-start gap-2 rounded-xl border border-[#1B7FA8]/20 bg-white/85 px-3.5 py-2.5 text-xs leading-6 text-[#1D1A18]"
              >
                <Smartphone className="mt-1 h-4 w-4 shrink-0 text-[#1B7FA8]" />
                <div>
                  {stepState === "connected-sample" && (
                    <>
                      <strong className="font-black text-[#0D424D]">
                        اتصال به Health Connect برقرار است.
                      </strong>{" "}
                      <span className="text-ink-3">
                        (پیش‌نمایش وب با داده نمونه؛ مرورگر به سنسور زنده یا
                        Health Connect دسترسی مستقیم ندارد.)
                      </span>
                    </>
                  )}
                  {stepState === "disconnected" && (
                    <span>
                      برای مشاهده قدم‌های روزانه، گوشی یا دستبند هوشمند خود را
                      متصل کنید.
                    </span>
                  )}
                  {stepState === "permission" && (
                    <span>
                      برای نمایش قدم‌ها، اجازه دسترسی به اطلاعات فعالیت را فعال
                      کنید.
                    </span>
                  )}
                  {stepState === "empty" && (
                    <span>هنوز اطلاعاتی برای امروز ثبت نشده است.</span>
                  )}
                </div>
              </div>
            </div>

            {/* Animated Circular Step Progress Ring */}
            <div className="flex shrink-0 items-center gap-5 self-center rounded-2xl border border-ink-1/10 bg-white px-6 py-4 lg:self-auto">
              <div className="relative flex h-28 w-28 items-center justify-center">
                <svg viewBox="0 0 112 112" className="h-28 w-28 -rotate-90">
                  <circle
                    cx="56"
                    cy="56"
                    r={stepRingR}
                    fill="none"
                    stroke="#1B7FA8"
                    strokeOpacity="0.14"
                    strokeWidth="8"
                  />
                  <circle
                    cx="56"
                    cy="56"
                    r={stepRingR}
                    fill="none"
                    stroke="#1B7FA8"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={stepRingCirc}
                    strokeDashoffset={stepRingOffset}
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-lg font-black tabular-nums text-[#1D1A18]">
                    {faNum(sampleSteps)}
                  </span>
                  <span className="text-[10px] font-bold text-ink-3">
                    {faNum(stepPct)}٪ از هدف
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="font-black text-[#0D424D]">
                  هدف روزانه: {faNum(stepGoal)} قدم
                </div>
                <div className="text-ink-3">
                  {stepState === "connected-sample"
                    ? "مسافت پیاده‌روی تخمینی: ۴٫۷ کیلومتر (نمونه)"
                    : "مسافت در انتظار اتصال منبع معتبر"}
                </div>
                <div className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#1B7FA8]">
                  <Info className="h-3 w-3" />
                  <span>تفکیک منابع برای جلوگیری از شمارش تکراری</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    </AnimatedContent>
  );
};
