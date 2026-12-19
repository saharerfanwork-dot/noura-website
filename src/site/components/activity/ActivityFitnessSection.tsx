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
  Search,
  Smartphone,
  Trash2,
  X,
} from "lucide-react";
import { AnimatedContent } from "../../../components/reactbits/AnimatedContent";
import { BlurText } from "../../../components/reactbits/BlurText";
import { CountUp } from "../../../components/reactbits/CountUp";
import { faNum } from "../../../lib/format";
import { JALALI_MONTHS, faPlainDigits, gregorianToJalali } from "../cycle/cycleCalculation";
import { getPersianWeekdayIndex } from "../fasting/fastingStore";
import {
  ACTIVITY_CATALOG,
  ACTIVITY_CATEGORIES,
  ActivityCategoryId,
  DEFAULT_TODAY_INDEX,
  DEFAULT_WEIGHT_KG,
  INITIAL_SAMPLE_WORKOUTS,
  INTENSITY_LABELS,
  PERSIAN_WEEKDAYS,
  POPULAR_ACTIVITY_IDS,
  WorkoutIntensity,
  WorkoutRecord,
  calculateMetKcal,
  getActivityById,
  getCurrentWeekDayKeys,
  isDuplicateWorkout,
  loadPersistedActivity,
  normalizeFaQuery,
  savePersistedActivity,
  workoutDisplayKcal,
} from "./activityData";
import { ActivityHeroAnimation, SportMotionIcon } from "./ActivityMotionIcons";

type StepConnectionState =
  | "disconnected"
  | "permission"
  | "empty"
  | "connected-sample";

type CategoryFilter = "all" | ActivityCategoryId;
type ChartMetricMode = "minutes" | "kcal";

const DURATION_PRESETS = [15, 30, 45, 60] as const;

function formatDurationFa(minutes: number): string {
  if (minutes <= 0) return "۰ دقیقه";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${faNum(m)} دقیقه`;
  if (m === 0) return `${faNum(h)} ساعت`;
  return `${faNum(h)} ساعت و ${faNum(m)} دقیقه`;
}

function jalaliShortFromKey(dayKey: string): string {
  const parts = dayKey.split("-").map(Number);
  if (parts.length !== 3) return "";
  const j = gregorianToJalali(new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1, 12, 0, 0));
  return `${faPlainDigits(j.day)} ${JALALI_MONTHS[j.month - 1]}`;
}

/**
 * Complete Daily Physical Activity & Fitness Tracker (`#spread-activity`):
 * 1. Hero («پایش فعالیت بدنی و ورزش») + 4 live metrics + 10-sport animated dial
 * 2. Expanded 50+ activity catalog across 5 categories + live Persian search + MET calculator + notes
 * 3. Weekly trend chart (Duration / Calories toggle) + real Category Breakdown + Calendar Inspector
 * 4. Secondary Step Counter at the end defaulting truthfully to `disconnected` on web
 */
export const ActivityFitnessSection: React.FC = () => {
  const [workouts, setWorkouts] = useState<WorkoutRecord[]>(
    INITIAL_SAMPLE_WORKOUTS
  );
  const [weightKg, setWeightKg] = useState<number>(DEFAULT_WEIGHT_KG);
  const [todayIdx, setTodayIdx] = useState<number>(DEFAULT_TODAY_INDEX);
  const [weekDayKeys, setWeekDayKeys] = useState<string[]>(() =>
    getCurrentWeekDayKeys(new Date(2026, 11, 18, 12, 0, 0))
  );
  const [hydrated, setHydrated] = useState(false);

  // Selected weekday & analytics mode
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(DEFAULT_TODAY_INDEX);
  const [chartMetric, setChartMetric] = useState<ChartMetricMode>("minutes");

  // Search & category filter
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("cardio");
  const [selectedActivityId, setSelectedActivityId] = useState<string>("running");

  // Form state
  const [formDayIdx, setFormDayIdx] = useState<number>(DEFAULT_TODAY_INDEX);
  const [formStartTime, setFormStartTime] = useState<string>("18:00");
  const [formDuration, setFormDuration] = useState<number>(30);
  const [customDurationMode, setCustomDurationMode] = useState(false);
  const [formIntensity, setFormIntensity] = useState<WorkoutIntensity>("moderate");
  const [formDistance, setFormDistance] = useState<string>("");
  const [formHeartRate, setFormHeartRate] = useState<string>("");
  const [formNotes, setFormNotes] = useState<string>("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [achievementToast, setAchievementToast] = useState<string | null>(null);

  // Secondary Step Counter defaults truthfully to disconnected on web
  const [stepState, setStepState] = useState<StepConnectionState>("disconnected");

  const formRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const now = new Date();
    const realTodayIdx = getPersianWeekdayIndex(now);
    const saved = loadPersistedActivity();
    setWorkouts(saved.workouts);
    setWeightKg(saved.weightKg);
    setTodayIdx(realTodayIdx);
    setSelectedDayIdx(realTodayIdx);
    setFormDayIdx(realTodayIdx);
    setWeekDayKeys(getCurrentWeekDayKeys(now));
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

  const filteredActivities = useMemo(() => {
    const q = normalizeFaQuery(searchQuery);
    const base =
      activeCategory === "all" || q.length > 0
        ? ACTIVITY_CATALOG
        : ACTIVITY_CATALOG.filter((a) => a.category === activeCategory);

    if (!q) return base;
    return base.filter((a) => normalizeFaQuery(a.nameFa).includes(q));
  }, [activeCategory, searchQuery]);

  const popularActivities = useMemo(
    () => POPULAR_ACTIVITY_IDS.map((id) => getActivityById(id)),
    []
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
      const key = weekDayKeys[dayIndex] ?? "";
      return {
        dayIndex,
        label,
        dateKey: key,
        jalaliShort: key ? jalaliShortFromKey(key) : "",
        items,
        totalMin,
        totalKcal,
        sessionCount: items.length,
        active: items.length > 0,
      };
    });
  }, [weekDayKeys, workouts]);

  const todaySummary = weeklyDays[todayIdx] ?? weeklyDays[DEFAULT_TODAY_INDEX];
  const selectedDayData = weeklyDays[selectedDayIdx] ?? todaySummary;

  const weeklyTotals = useMemo(() => {
    const totalMin = weeklyDays.reduce((s, d) => s + d.totalMin, 0);
    const totalKcal = weeklyDays.reduce((s, d) => s + d.totalKcal, 0);
    const totalSessions = weeklyDays.reduce((s, d) => s + d.sessionCount, 0);
    const activeDaysCount = weeklyDays.filter((d) => d.active).length;
    const avgDailyMin = Math.round(totalMin / 7);
    const mostActive = weeklyDays.reduce(
      (best, d) => (d.totalMin > best.totalMin ? d : best),
      weeklyDays[0]
    );
    return {
      totalMin,
      totalKcal,
      totalSessions,
      activeDaysCount,
      avgDailyMin,
      mostActive: mostActive.totalMin > 0 ? mostActive : null,
    };
  }, [weeklyDays]);

  const categoryBreakdown = useMemo(() => {
    const totalMinAll = Math.max(
      1,
      workouts.reduce((sum, w) => sum + w.durationMin, 0)
    );
    return ACTIVITY_CATEGORIES.map((cat) => {
      const items = workouts.filter((w) => w.category === cat.id);
      const minutes = items.reduce((sum, w) => sum + w.durationMin, 0);
      const kcal = items.reduce((sum, w) => sum + workoutDisplayKcal(w), 0);
      return {
        ...cat,
        sessions: items.length,
        minutes,
        kcal,
        sharePct: items.length > 0 ? Math.round((minutes / totalMinAll) * 100) : 0,
      };
    }).filter((c) => c.sessions > 0);
  }, [workouts]);

  const maxChartScale = useMemo(() => {
    if (chartMetric === "kcal") {
      return Math.max(250, ...weeklyDays.map((d) => d.totalKcal));
    }
    return Math.max(60, ...weeklyDays.map((d) => d.totalMin));
  }, [chartMetric, weeklyDays]);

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
    const trimmedNotes = formNotes.trim() ? formNotes.trim() : undefined;
    const targetDateKey = weekDayKeys[formDayIdx];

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
                dateKey: targetDateKey,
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
                notes: trimmedNotes,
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
        dateKey: targetDateKey,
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
        notes: trimmedNotes,
        source: "manual",
      };
      setWorkouts((prev) => [nextRecord, ...prev]);
      setSelectedDayIdx(formDayIdx);
      setAchievementToast(
        `${selectedActivity.nameFa} (${faNum(safeDuration)} دقیقه • حدود ${faNum(
          kcal
        )} کیلوکالری تخمینی) ثبت و با جمع کل تغذیه همگام شد.`
      );
    }

    setFormDistance("");
    setFormHeartRate("");
    setFormNotes("");
    window.setTimeout(() => setAchievementToast(null), 4600);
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
    setFormNotes(w.notes ?? "");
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

  const handleStartEmpty = () => {
    setWorkouts([]);
    setEditingId(null);
    setFormNotice(null);
  };

  // Secondary Step Counter values (truthful disconnected default on web)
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
        {/* ── 1. SECTION HERO — («پایش فعالیت بدنی و ورزش») ── */}
        <div
          className="overflow-hidden rounded-[2rem] border p-6 sm:p-8 lg:p-10"
          style={{
            background:
              "linear-gradient(155deg, var(--surface-card-solid) 0%, rgba(27, 127, 168, 0.06) 55%, rgba(13, 66, 77, 0.05) 100%)",
            borderColor: "rgba(27, 127, 168, 0.24)",
          }}
        >
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#1B7FA8]">
                <span className="inline-flex items-center gap-1.5">
                  <Activity className="h-4 w-4" />
                  تحرک، ورزش و مصرف انرژی
                </span>
                <span className="rounded-full bg-[#1B7FA8]/12 px-2.5 py-0.5 text-[11px] text-[#0D424D]">
                  همگام با جمع کل کالری روزانه
                </span>
              </div>

              <h2 className="font-persian text-3xl font-black leading-tight text-[#1D1A18] sm:text-4xl lg:text-[2.65rem]">
                <BlurText text="پایش فعالیت بدنی و ورزش" />
              </h2>

              {/* Body Weight Control + Sample/Empty Controls */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <label className="inline-flex items-center gap-2 rounded-xl border border-[#1B7FA8]/25 bg-white/85 px-3 py-1.5 text-xs font-bold text-[#0D424D]">
                  <Scale className="h-3.5 w-3.5 text-[#1B7FA8]" />
                  <span>وزن برای MET:</span>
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
                  onClick={handleStartEmpty}
                  className="inline-flex items-center gap-1 rounded-xl border border-ink-1/15 bg-white/80 px-3 py-1.5 text-[11px] font-bold text-ink-2 transition hover:bg-white hover:text-ink-1"
                >
                  <span>شروع از صفر (حذف نمونه‌ها)</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetSamples}
                  className="inline-flex items-center gap-1 rounded-xl border border-ink-1/15 bg-white/80 px-3 py-1.5 text-[11px] font-bold text-ink-2 transition hover:bg-white hover:text-ink-1"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>بازنشانی نمونه</span>
                </button>
              </div>
            </div>

            {/* Multi-Sport Hero Dial */}
            <ActivityHeroAnimation
              progressPct={Math.round((todaySummary.totalMin / 60) * 100)}
            />
          </div>

          {/* 4 Primary Dynamic Metrics (Real Current Day & Weekly Consistency) */}
          <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#1B7FA8]/20 bg-white/85 p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink-3">
                <Clock className="h-3.5 w-3.5 text-[#1B7FA8]" />
                <span>مدت امروز ({todaySummary.label})</span>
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
                <span>کالری فعال تخمینی امروز</span>
              </div>
              <div
                data-activity-today-kcal
                className="mt-1.5 font-persian text-xl font-black tabular-nums text-[#1D1A18] sm:text-2xl"
              >
                <CountUp end={todaySummary.totalKcal} />{" "}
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
                <span>ثبات هفتگی</span>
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

        {/* ── 2. EXPANDED WORKOUT RECORDING («امروز چه ورزشی انجام دادید؟») ── */}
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
                انتخاب از میان {faNum(ACTIVITY_CATALOG.length)} فعالیت علمی با
                تنظیم شدت، زمان و یادداشت شخصی.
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

          {/* Search Input + Popular Quick Chips */}
          <div className="mt-5 space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-activity-search="true"
                placeholder="جستجوی ورزش (مثلاً بوکس، تردمیل، روئینگ، پیلاتس، شنا)..."
                aria-label="جستجوی فعالیت ورزشی"
                className="w-full rounded-2xl border border-ink-1/15 bg-[#FFF4E9]/55 py-2.5 pl-4 pr-10 text-xs font-bold text-[#1D1A18] placeholder:text-ink-4 focus:border-[#1B7FA8] focus:bg-white focus:outline-none sm:text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-extrabold text-ink-3">
                پرتکرارها:
              </span>
              {popularActivities.map((pop) => (
                <button
                  key={pop.id}
                  type="button"
                  onClick={() => handleSelectActivityCard(pop.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    selectedActivityId === pop.id
                      ? "bg-[#FE8B03] text-white"
                      : "bg-[#FFF4E9] text-ink-2 hover:bg-[#1B7FA8]/12"
                  }`}
                >
                  {pop.nameFa}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Tabs (همه + 5 Categories) */}
          <div
            className="mt-4 flex flex-wrap gap-2"
            role="tablist"
            aria-label="دسته‌بندی ورزش‌ها"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "all"}
              onClick={() => {
                setActiveCategory("all");
                setSearchQuery("");
              }}
              className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                activeCategory === "all" && !searchQuery
                  ? "bg-[#0D424D] text-white shadow-sm"
                  : "bg-[#FFF4E9] text-ink-2 hover:bg-[#1B7FA8]/12"
              }`}
            >
              همه ({faNum(ACTIVITY_CATALOG.length)})
            </button>
            {ACTIVITY_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id && !searchQuery;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-activity-cat={cat.id}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setSearchQuery("");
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
            {/* Activity Cards Grid (7 cols, scrollable if > 12 items) */}
            <div className="lg:col-span-7">
              {filteredActivities.length === 0 ? (
                <div className="rounded-2xl border border-ink-1/10 bg-[#FFF4E9]/50 p-6 text-center text-xs font-bold text-ink-3">
                  فعالیتی با عبارت «{searchQuery}» یافت نشد.
                </div>
              ) : (
                <div
                  data-activity-grid="true"
                  className="grid max-h-[430px] grid-cols-2 gap-2.5 overflow-y-auto pl-1 sm:grid-cols-3"
                >
                  {filteredActivities.map((act) => {
                    const selected = selectedActivityId === act.id;
                    return (
                      <button
                        key={act.id}
                        type="button"
                        data-activity-item={act.id}
                        onClick={() => handleSelectActivityCard(act.id)}
                        className={`flex flex-col items-center justify-center rounded-2xl border p-3.5 text-center transition ${
                          selected
                            ? "border-[#1B7FA8] bg-[#1B7FA8]/10 shadow-sm"
                            : "border-ink-1/10 bg-[#FFF4E9]/50 hover:border-[#1B7FA8]/40 hover:bg-white"
                        }`}
                      >
                        <SportMotionIcon
                          kind={act.motionKind}
                          className="h-11 w-11"
                        />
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
              )}
            </div>

            {/* Interactive Workout Form & Live MET Calorie Estimator (5 cols) */}
            <form
              onSubmit={handleSaveWorkout}
              className="space-y-3.5 rounded-2xl border border-[#1B7FA8]/25 bg-[#FFF4E9]/65 p-5 lg:col-span-5"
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

              {/* Weekday (+ Jalali Date) & Start Time */}
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-bold text-ink-2">
                  <span>روز و تاریخ</span>
                  <select
                    value={formDayIdx}
                    onChange={(e) => setFormDayIdx(Number(e.target.value))}
                    aria-label="روز هفته تمرین"
                    className="w-full rounded-xl border border-ink-1/15 bg-white px-2.5 py-2 text-xs font-bold text-[#1D1A18] focus:border-[#1B7FA8] focus:outline-none"
                  >
                    {PERSIAN_WEEKDAYS.map((day, idx) => (
                      <option key={day} value={idx}>
                        {day}{" "}
                        {weeklyDays[idx]?.jalaliShort
                          ? `(${weeklyDays[idx].jalaliShort})`
                          : ""}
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
                    <span>مسافت (کیلومتر)</span>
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

              {/* Optional Notes */}
              <label className="block space-y-1 text-[11px] font-bold text-ink-3">
                <span>یادداشت تمرین (اختیاری)</span>
                <input
                  type="text"
                  maxLength={120}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="مثلاً حس خوب بعد از تمرین، فضای باز..."
                  aria-label="یادداشت تمرین"
                  className="w-full rounded-xl border border-ink-1/15 bg-white px-3 py-1.5 text-xs font-bold text-[#1D1A18]"
                />
              </label>

              {/* Live MET Calorie-Burn Estimate Box */}
              <div className="rounded-xl border border-[#1B7FA8]/25 bg-white p-3.5">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="text-[#0D424D]">کالری فعال تخمینی (MET):</span>
                  <span
                    data-met-preview-kcal
                    className="text-lg font-black tabular-nums text-[#1B7FA8]"
                  >
                    {faNum(liveEstimatedKcal)} کیلوکالری
                  </span>
                </div>
                <p className="mt-1 text-[10.5px] leading-5 text-ink-3">
                  فرمول استاندارد: {faNum(activeMet)} × ۳٫۵ × {faNum(weightKg)} ÷
                  ۲۰۰ × {faNum(formDuration)} دقیقه. اگر در هدف کالری روزانه
                  تحرک بالا انتخاب کرده‌اید، از جمع تکراری پرهیز کنید.
                </p>
              </div>

              {formNotice && (
                <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-[11px] font-bold text-[#1D1A18]">
                  {formNotice}
                </div>
              )}

              <button
                type="submit"
                data-activity-submit="true"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B7FA8] py-2.5 text-xs font-black text-white shadow-sm transition hover:bg-[#0D424D]"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {editingId ? "ذخیره تغییرات تمرین" : "ثبت این فعالیت در گزارش"}
                </span>
              </button>
            </form>
          </div>
        </div>

        {/* ── 3 & 4. WEEKLY ACTIVITY ANALYSIS, CATEGORY BREAKDOWN & CALENDAR ── */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Weekly Bar Chart + Category Breakdown (7 cols) */}
          <div
            className="space-y-6 rounded-[2rem] border p-6 sm:p-7 lg:col-span-7"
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
                  نمایش بر اساس{" "}
                  {chartMetric === "minutes" ? "مدت تمرین (دقیقه)" : "کالری فعال"}
                </p>
              </div>
              <div className="inline-flex rounded-full border border-[#1B7FA8]/25 bg-[#FFF4E9]/60 p-0.5 text-[11px] font-black">
                <button
                  type="button"
                  onClick={() => setChartMetric("minutes")}
                  className={`rounded-full px-3 py-1 transition ${
                    chartMetric === "minutes"
                      ? "bg-[#0D424D] text-white"
                      : "text-ink-2"
                  }`}
                >
                  مدت (دقیقه)
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric("kcal")}
                  className={`rounded-full px-3 py-1 transition ${
                    chartMetric === "kcal"
                      ? "bg-[#0D424D] text-white"
                      : "text-ink-2"
                  }`}
                >
                  کالری (kcal)
                </button>
              </div>
            </div>

            {/* 7 Complete Persian Weekday Bars */}
            <div className="grid grid-cols-7 items-end gap-1.5 sm:gap-3">
              {weeklyDays.map((day) => {
                const selected = selectedDayIdx === day.dayIndex;
                const val =
                  chartMetric === "kcal" ? day.totalKcal : day.totalMin;
                const barPct =
                  val > 0
                    ? Math.max(14, Math.round((val / maxChartScale) * 100))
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
                      {val > 0
                        ? chartMetric === "kcal"
                          ? `${faNum(val)}`
                          : `${faNum(val)} د`
                        : "—"}
                    </span>
                    <div className="flex h-36 w-full items-end rounded-xl bg-[#FFF4E9] p-1.5">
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
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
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
                  کالری فعال هفته
                </div>
                <div className="mt-0.5 text-xs font-black tabular-nums text-[#FE8B03]">
                  {faNum(weeklyTotals.totalKcal)} kcal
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

            {/* Real Exercise Category Breakdown */}
            <div className="border-t pt-4" style={{ borderColor: "var(--hairline)" }}>
              <div className="text-xs font-black text-[#0D424D]">
                تفکیک دسته‌های ورزشی ثبت‌شده در این هفته
              </div>
              {categoryBreakdown.length === 0 ? (
                <p className="mt-2 text-[11px] text-ink-3">
                  با ثبت اولین فعالیت، سهم هر دسته (کاردیو، قدرتی، ذهن و بدن...)
                  به‌صورت خودکار نمایش داده می‌شود.
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {categoryBreakdown.map((cat) => (
                    <div key={cat.id} className="space-y-1 text-[11px]">
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-[#1D1A18]">
                          {cat.labelFa} ({faNum(cat.sessions)} جلسه)
                        </span>
                        <span className="tabular-nums text-[#0D424D]">
                          {formatDurationFa(cat.minutes)} • {faNum(cat.kcal)} kcal
                          ({faNum(cat.sharePct)}٪)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#FFF4E9]">
                        <div
                          className="h-full rounded-full bg-[#1B7FA8] transition-all duration-500"
                          style={{ width: `${Math.max(5, cat.sharePct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Weekly Routine Calendar & Selected Day History (5 cols) */}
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
                  تقویم و تاریخچه فعالیت
                </h3>
                <Calendar className="h-4 w-4 text-[#1B7FA8]" />
              </div>
              <p className="mt-1 text-xs font-bold text-[#0D424D]">
                این هفته {faNum(weeklyTotals.activeDaysCount)} روز فعال و{" "}
                {faNum(weeklyTotals.totalSessions)} جلسه تمرین ثبت شده است.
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
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            day.active ? "bg-[#1B7FA8]" : "bg-ink-1/15"
                          }`}
                        />
                        <span className="font-black text-[#1D1A18]">
                          {day.label}
                        </span>
                        {day.jalaliShort && (
                          <span className="text-[10px] font-medium text-ink-3">
                            ({day.jalaliShort})
                          </span>
                        )}
                      </div>

                      {day.active ? (
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <span className="max-w-[120px] truncate text-[11px] font-bold text-ink-2">
                            {day.items.map((i) => i.nameFa).join("، ")}
                          </span>
                          <span className="rounded-md bg-white px-2 py-0.5 text-[10.5px] font-black text-[#0D424D]">
                            {faNum(day.totalMin)} د
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] font-medium text-ink-4">
                          استراحت
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Day Inspector with Edit/Delete & Notes */}
            <div className="mt-4 rounded-xl border border-[#1B7FA8]/20 bg-[#FFF4E9]/70 px-4 py-3 text-xs">
              <div className="font-black text-[#0D424D]">
                جزئیات {selectedDayData.label}{" "}
                {selectedDayData.jalaliShort
                  ? `(${selectedDayData.jalaliShort})`
                  : ""}
                :
              </div>
              {selectedDayData.active ? (
                <div className="mt-1.5 space-y-1.5">
                  <div className="text-ink-2">
                    {faNum(selectedDayData.sessionCount)} جلسه •{" "}
                    {formatDurationFa(selectedDayData.totalMin)} •{" "}
                    {faNum(selectedDayData.totalKcal)} کیلوکالری فعال
                  </div>
                  <div className="space-y-1.5 pt-1">
                    {selectedDayData.items.map((w) => (
                      <div
                        key={w.id}
                        className="rounded-lg bg-white/90 px-2.5 py-2 text-[11px]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <SportMotionIcon
                              kind={getActivityById(w.activityId).motionKind}
                              className="h-6 w-6"
                            />
                            <div>
                              <span className="font-black text-[#1D1A18]">
                                {w.nameFa}
                              </span>
                              <span className="mr-1.5 text-ink-3">
                                ({faNum(w.durationMin)} د •{" "}
                                {INTENSITY_LABELS[w.intensity]})
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="ml-1 rounded-md bg-[#1B7FA8]/10 px-1.5 py-0.5 text-[10px] font-black tabular-nums text-[#0D424D]">
                              {faNum(workoutDisplayKcal(w))} kcal
                            </span>
                            <button
                              type="button"
                              onClick={() => handleEditWorkout(w)}
                              aria-label={`ویرایش ${w.nameFa}`}
                              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-ink-3 hover:bg-[#1B7FA8]/10 hover:text-[#1B7FA8]"
                            >
                              <Edit3 className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteWorkout(w.id)}
                              aria-label={`حذف ${w.nameFa}`}
                              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-ink-3 hover:bg-red-500/10 hover:text-red-600"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                        {(w.distanceKm || w.heartRateBpm || w.notes) && (
                          <div className="mt-1 flex flex-wrap items-center gap-2 pr-8 text-[10px] text-ink-3">
                            {w.distanceKm && (
                              <span>مسافت: {faNum(w.distanceKm)} کیلومتر</span>
                            )}
                            {w.heartRateBpm && (
                              <span>ضربان: {faNum(w.heartRateBpm)} bpm</span>
                            )}
                            {w.notes && <span>یادداشت: {w.notes}</span>}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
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

        {/* ── 5. STEP COUNTER — TRUTHFUL HEALTH CONNECT STATES ────────────── */}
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
                <span>اتصال اختیاری ساعت هوشمند و Health Connect</span>
              </div>
              <h3 className="font-persian text-xl font-black text-[#1D1A18]">
                قدم‌های روزانه شما
              </h3>
              <p className="text-xs leading-6 text-ink-3">
                مرورگر به گام‌شمار گوشی یا Health Connect دسترسی مستقیم ندارد؛ در اپ
                اندروید نورا همگام‌سازی خودکار انجام می‌شود.
              </p>

              {/* State Switcher to preview all 4 real Android Health Connect states */}
              <div className="flex flex-wrap gap-1.5 pt-2">
                {(
                  [
                    { id: "disconnected", label: "متصل نیست (حالت واقعی وب)" },
                    { id: "permission", label: "نیاز به مجوز" },
                    { id: "empty", label: "بدون داده امروز" },
                    { id: "connected-sample", label: "پیش‌نمایش حالت متصل" },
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

              <div
                data-step-state={stepState}
                className="mt-3 flex items-start gap-2 rounded-xl border border-[#1B7FA8]/20 bg-white/85 px-3.5 py-2.5 text-xs leading-6 text-[#1D1A18]"
              >
                <Smartphone className="mt-1 h-4 w-4 shrink-0 text-[#1B7FA8]" />
                <div>
                  {stepState === "disconnected" && (
                    <span>
                      در حال حاضر هیچ گام‌شمار یا ساعت هوشمندی به این مرورگر متصل
                      نیست (۰ قدم نمایش داده می‌شود تا داده ساختگی نشان داده نشود).
                    </span>
                  )}
                  {stepState === "permission" && (
                    <span>
                      برای نمایش خودکار قدم‌ها در اپلیکیشن اندروید، اجازه دسترسی
                      به Health Connect را فعال کنید.
                    </span>
                  )}
                  {stepState === "empty" && (
                    <span>هنوز اطلاعاتی برای امروز ثبت نشده است.</span>
                  )}
                  {stepState === "connected-sample" && (
                    <>
                      <strong className="font-black text-[#0D424D]">
                        پیش‌نمایش حالت متصل به Health Connect:
                      </strong>{" "}
                      <span className="text-ink-3">
                        نمایش نمونه برای مشاهده ظاهر کارت در اپلیکیشن اندروید.
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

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
                    ? "مسافت نمونه: ۴٫۷ کیلومتر"
                    : "در انتظار اتصال دستگاه یا اپلیکیشن"}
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
