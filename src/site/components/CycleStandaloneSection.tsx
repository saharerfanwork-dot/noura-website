"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Check,
  Info,
  Lock,
  Power,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { AnimatedContent } from "../../components/reactbits/AnimatedContent";
import { GlareHover } from "../../components/reactbits/GlareHover";
import { faNum } from "../../lib/format";
import { CycleFourPhaseWheel } from "./cycle/CycleFourPhaseWheel";
import {
  CYCLE_PHASE_GUIDES,
  CyclePhaseId,
  JalaliDateValue,
  JALALI_MONTHS,
  addDaysToJalali,
  calculateCycleState,
  faPlainDigits,
  formatJalali,
  gregorianToJalali,
  jalaliMonthMaxDay,
} from "./cycle/cycleCalculation";

type BleedingIntensity = "لکه‌بینی" | "سبک" | "متوسط" | "شدید";
type CycleSymptom = "گرفتگی" | "تورم" | "میگرن هورمونی" | "هوس شیرینی";

const BLEEDING_OPTIONS: BleedingIntensity[] = ["لکه‌بینی", "سبک", "متوسط", "شدید"];
const SYMPTOM_OPTIONS: CycleSymptom[] = [
  "گرفتگی",
  "تورم",
  "میگرن هورمونی",
  "هوس شیرینی",
];

// Deterministic SSR fallback matching 2026-12-14 -> 23 Azar 1405; updated on client mount
const SSR_FALLBACK_TODAY: JalaliDateValue = { year: 1405, month: 9, day: 23 };

const JalaliDatePicker: React.FC<{
  label: string;
  value: JalaliDateValue | null;
  onChange: (next: JalaliDateValue) => void;
  defaultBase: JalaliDateValue;
}> = ({ label, value, onChange, defaultBase }) => {
  const current = value ?? defaultBase;
  const maxDay = jalaliMonthMaxDay(current.month);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs font-extrabold text-ink-2">
        <span>{label}</span>
        {value ? (
          <span className="text-[11px] font-bold text-[#9C3058]">
            {formatJalali(value)}
          </span>
        ) : (
          <span className="text-[11px] font-medium text-ink-4">ثبت نشده</span>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2">
        <select
          aria-label={`${label} - روز`}
          value={value ? value.day : ""}
          onChange={(e) => {
            const d = Number(e.target.value) || current.day;
            onChange({ ...current, day: Math.min(d, maxDay) });
          }}
          className="rounded-xl border px-2.5 py-2 text-xs font-bold text-ink-1 focus:border-[#B83B68] focus:outline-none"
          style={{
            background: "var(--surface-page)",
            borderColor: "var(--hairline-strong)",
          }}
        >
          <option value="" disabled>
            روز
          </option>
          {Array.from({ length: maxDay }, (_, i) => i + 1).map((d) => (
            <option key={d} value={d}>
              {faNum(d)}
            </option>
          ))}
        </select>

        <select
          aria-label={`${label} - ماه`}
          value={value ? value.month : ""}
          onChange={(e) => {
            const m = Number(e.target.value) || current.month;
            onChange({
              ...current,
              month: m,
              day: Math.min(current.day, jalaliMonthMaxDay(m)),
            });
          }}
          className="rounded-xl border px-2.5 py-2 text-xs font-bold text-ink-1 focus:border-[#B83B68] focus:outline-none"
          style={{
            background: "var(--surface-page)",
            borderColor: "var(--hairline-strong)",
          }}
        >
          <option value="" disabled>
            ماه
          </option>
          {JALALI_MONTHS.map((name, idx) => (
            <option key={name} value={idx + 1}>
              {name}
            </option>
          ))}
        </select>

        <select
          aria-label={`${label} - سال`}
          value={value ? value.year : ""}
          onChange={(e) => {
            const y = Number(e.target.value) || current.year;
            onChange({ ...current, year: y });
          }}
          className="rounded-xl border px-2.5 py-2 text-xs font-bold text-ink-1 focus:border-[#B83B68] focus:outline-none"
          style={{
            background: "var(--surface-page)",
            borderColor: "var(--hairline-strong)",
          }}
        >
          <option value="" disabled>
            سال
          </option>
          {[1404, 1405, 1406].map((y) => (
            <option key={y} value={y}>
              {faPlainDigits(y)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

const CycleOrbitalMark: React.FC = () => (
  <div
    aria-hidden="true"
    className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#B83B68]/25 bg-[#B83B68]/8"
  >
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className="noura-cycle-orbit h-9 w-9"
      strokeLinecap="round"
    >
      <circle
        cx="24"
        cy="24"
        r="17"
        stroke="#B83B68"
        strokeWidth="1.6"
        strokeOpacity="0.3"
      />
      <path d="M24 7A17 17 0 0 1 41 24" stroke="#B83B68" strokeWidth="2.2" />
      <path
        d="M24 41A17 17 0 0 1 7 24"
        stroke="#0D424D"
        strokeWidth="1.8"
        strokeOpacity="0.7"
      />
      <circle cx="41" cy="24" r="2.6" fill="#B83B68" />
      <circle cx="24" cy="24" r="4" stroke="#B83B68" strokeWidth="1.6" />
    </svg>
  </div>
);

/**
 * Standalone full-width Menstrual Cycle («چرخه قاعدگی») section grounded in
 * NouraFlutterApp (`lib/data/cycle.dart`, `lib/data/cycle_journal.dart`, `lib/screens/cycle/cycle_reference_page.dart`).
 */
const CYCLE_SESSION_KEY = "noura-cycle-session-v1";

export const CycleStandaloneSection: React.FC<{ embedded?: boolean }> = ({
  embedded = false,
}) => {
  const [today, setToday] = useState<JalaliDateValue>(SSR_FALLBACK_TODAY);

  // Optional and enabled only through explicit user choice (ephemeral sessionStorage matching allowBackup=false)
  const [isEnabled, setIsEnabled] = useState(false);

  // User-recorded cycle inputs (no hardcoded predictions)
  const [prevStartDate, setPrevStartDate] = useState<JalaliDateValue | null>(null);
  const [startDate, setStartDate] = useState<JalaliDateValue | null>(null);
  const [endDate, setEndDate] = useState<JalaliDateValue | null>(null);
  const [bleedingIntensity, setBleedingIntensity] =
    useState<BleedingIntensity>("متوسط");
  const [symptoms, setSymptoms] = useState<CycleSymptom[]>([]);
  const [cycleView, setCycleView] = useState<"wheel" | "calendar">("wheel");
  const [sessionHydrated, setSessionHydrated] = useState(false);

  useEffect(() => {
    setToday(gregorianToJalali(new Date()));
    try {
      const raw = window.sessionStorage.getItem(CYCLE_SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          isEnabled?: boolean;
          prevStartDate?: JalaliDateValue | null;
          startDate?: JalaliDateValue | null;
          endDate?: JalaliDateValue | null;
          bleedingIntensity?: BleedingIntensity;
          symptoms?: CycleSymptom[];
        };
        if (parsed.isEnabled !== undefined) setIsEnabled(Boolean(parsed.isEnabled));
        if (parsed.prevStartDate) setPrevStartDate(parsed.prevStartDate);
        if (parsed.startDate) setStartDate(parsed.startDate);
        if (parsed.endDate) setEndDate(parsed.endDate);
        if (parsed.bleedingIntensity) setBleedingIntensity(parsed.bleedingIntensity);
        if (Array.isArray(parsed.symptoms)) setSymptoms(parsed.symptoms);
      }
    } catch {
      // Ignore storage error
    }
    setSessionHydrated(true);
  }, []);

  useEffect(() => {
    if (!sessionHydrated) return;
    try {
      window.sessionStorage.setItem(
        CYCLE_SESSION_KEY,
        JSON.stringify({
          isEnabled,
          prevStartDate,
          startDate,
          endDate,
          bleedingIntensity,
          symptoms,
        })
      );
    } catch {
      // Ignore
    }
  }, [
    bleedingIntensity,
    endDate,
    isEnabled,
    prevStartDate,
    sessionHydrated,
    startDate,
    symptoms,
  ]);

  // Phase inspected in the educational panel
  const [selectedPhase, setSelectedPhase] = useState<CyclePhaseId>("menstrual");

  const calc = useMemo(
    () =>
      calculateCycleState({
        enabled: isEnabled,
        startDate,
        endDate,
        prevStartDate,
        today,
      }),
    [endDate, isEnabled, prevStartDate, startDate, today]
  );

  // Synchronize selected phase when user records or updates dates
  useEffect(() => {
    if (calc.hasData && calc.highlightPhase) {
      setSelectedPhase(calc.highlightPhase);
    }
  }, [calc.hasData, calc.highlightPhase]);

  const toggleSymptom = (item: CycleSymptom) => {
    setSymptoms((prev) =>
      prev.includes(item) ? prev.filter((s) => s !== item) : [...prev, item]
    );
  };

  // Sample loader anchored dynamically to today's Jalali date (never hardcoded)
  const handleLoadSampleDates = () => {
    const sampleStart = addDaysToJalali(today, -7); // Day 8 of cycle (Follicular)
    const sampleEnd = addDaysToJalali(sampleStart, 4); // 5-day period
    const samplePrev = addDaysToJalali(sampleStart, -28);
    setIsEnabled(true);
    setPrevStartDate(samplePrev);
    setStartDate(sampleStart);
    setEndDate(sampleEnd);
    setBleedingIntensity("متوسط");
    setSymptoms(["گرفتگی", "هوس شیرینی"]);
  };

  const handleTurnOffAndClear = () => {
    setIsEnabled(false);
    setPrevStartDate(null);
    setStartDate(null);
    setEndDate(null);
    setSymptoms([]);
    try {
      window.sessionStorage.removeItem(CYCLE_SESSION_KEY);
    } catch {
      // Ignore
    }
  };

  const inspectedGuide = CYCLE_PHASE_GUIDES[selectedPhase];

  const content = (
    <AnimatedContent distance={24} duration={560}>
      <GlareHover
        glareColor="rgba(184, 59, 104, 0.1)"
        className="rounded-[2.25rem]"
      >
            <div
              className="overflow-hidden rounded-[2.25rem] border p-6 sm:p-10 lg:p-14"
              style={{
                background:
                  "linear-gradient(155deg, var(--surface-card-solid) 0%, rgba(184, 59, 104, 0.045) 55%, rgba(13, 66, 77, 0.04) 100%)",
                borderColor: "rgba(184, 59, 104, 0.24)",
              }}
            >
              {/* ── 1. MENSTRUAL CYCLE TRACKER HEADING + OPT-IN CONTROL ──────── */}
              <div
                className="flex flex-wrap items-center justify-between gap-5 border-b pb-7"
                style={{ borderColor: "var(--hairline)" }}
              >
                <div className="flex items-center gap-4">
                  <CycleOrbitalMark />
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#9C3058]">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        اختیاری و کاملاً محرمانه
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#9C3058]/35 px-2.5 py-0.5 text-[11px]">
                        <Lock className="h-3 w-3" />
                        allowBackup=false • بدون ارسال ابری
                      </span>
                    </div>
                    <h2
                      dir="ltr"
                      className="mt-1 text-left font-sans text-3xl font-black tracking-tight text-ink-1 sm:text-4xl lg:text-[2.65rem]"
                    >
                      Menstrual Cycle Tracker
                    </h2>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div
                    role="tablist"
                    aria-label="نمای چرخه یا تقویم"
                    className="inline-flex rounded-full border p-0.5 text-[11px]"
                    style={{
                      background: "var(--surface-page)",
                      borderColor: "rgba(184, 59, 104, 0.24)",
                    }}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={cycleView === "wheel"}
                      data-cycle-view-tab="wheel"
                      onClick={() => setCycleView("wheel")}
                      className={`rounded-full px-3 py-1 font-extrabold transition ${
                        cycleView === "wheel"
                          ? "bg-[#9C3058] text-white"
                          : "text-ink-2 hover:text-[#9C3058]"
                      }`}
                    >
                      چرخه
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={cycleView === "calendar"}
                      data-cycle-view-tab="calendar"
                      onClick={() => setCycleView("calendar")}
                      className={`rounded-full px-3 py-1 font-extrabold transition ${
                        cycleView === "calendar"
                          ? "bg-[#9C3058] text-white"
                          : "text-ink-2 hover:text-[#9C3058]"
                      }`}
                    >
                      تقویم و روند
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      isEnabled ? handleTurnOffAndClear() : setIsEnabled(true)
                    }
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-black transition ${
                      isEnabled
                        ? "border border-[#9C3058]/35 bg-[#9C3058]/10 text-[#9C3058] hover:bg-[#9C3058]/15"
                        : "bg-[#9C3058] text-white shadow-sm hover:opacity-95"
                    }`}
                  >
                    <Power className="h-3.5 w-3.5" />
                    {isEnabled
                      ? "خاموش کردن و پاک‌سازی موقت"
                      : "فعال‌سازی پایش چرخه"}
                  </button>
                </div>
              </div>

              {/* ── 2. CURRENT PHASE STATUS BANNER ────────────────────────────── */}
              <div
                className="mt-7 rounded-[1.75rem] border p-5 sm:p-6"
                style={{
                  background: "var(--surface-page)",
                  borderColor: "rgba(184, 59, 104, 0.24)",
                }}
              >
                {calc.hasData && !calc.startInFuture && calc.currentPhase ? (
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div className="space-y-1.5">
                      <div className="text-xs font-extrabold text-[#9C3058]">
                        وضعیت فعلی چرخه (برآورد تقویمی از داده‌های شما)
                      </div>
                      <div className="font-persian text-xl font-black text-ink-1 sm:text-2xl">
                        {calc.currentPhase === "late"
                          ? "قاعدگی بعدی هنوز ثبت نشده است."
                          : `شما اکنون در فاز ${
                              CYCLE_PHASE_GUIDES[calc.currentPhase].label
                            } هستید.`}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-bold text-ink-2">
                        <span className="rounded-full bg-ink-1/[0.06] px-3 py-1 text-ink-1">
                          روز {faNum(calc.cycleDay!)} چرخه
                        </span>
                        {calc.daysUntilOvulation !== null && (
                          <span className="rounded-full bg-[#FE8B03]/12 px-3 py-1 text-[#B85D00]">
                            تا تخمک‌گذاری تخمینی: {faNum(calc.daysUntilOvulation)} روز
                          </span>
                        )}
                        {calc.currentPhase === "late" && (
                          <span className="rounded-full bg-[#9C3058]/12 px-3 py-1 text-[#9C3058]">
                            {faNum(calc.lateDays)} روز پس از تاریخ برآوردی
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 4. NEXT PERIOD PREDICTION CONNECTED TO STATUS */}
                    {calc.nextPeriodDate && (
                      <div
                        className="rounded-2xl border px-5 py-3.5 text-right"
                        style={{
                          background: "var(--surface-card-solid)",
                          borderColor: "rgba(184, 59, 104, 0.28)",
                        }}
                      >
                        <div className="text-[11px] font-extrabold text-[#9C3058]">
                          پیش‌بینی تاریخ پریود بعدی
                        </div>
                        <div className="mt-1 font-persian text-xl font-black text-ink-1">
                          {formatJalali(calc.nextPeriodDate)}
                        </div>
                        <div className="mt-0.5 text-[11px] text-ink-3">
                          {calc.daysUntilNextPeriod !== null &&
                          calc.daysUntilNextPeriod > 0
                            ? `حدود ${faNum(calc.daysUntilNextPeriod)} روز مانده • `
                            : ""}
                          {calc.hasMeasuredCycleLength
                            ? `طول چرخه: ${faNum(calc.cycleLength)} روز`
                            : "برآورد با میانگین ۲۸ روز"}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                      <div className="text-xs font-extrabold text-[#9C3058]">
                        پیش‌بینی تاریخ پریود بعدی و فاز فعلی
                      </div>
                      <div className="font-persian text-lg font-black text-ink-1 sm:text-xl">
                        برای نمایش فاز فعلی و تاریخ تخمینی، تاریخ قاعدگی خود را ثبت کنید
                      </div>
                      <p className="text-xs leading-6 text-ink-3">
                        این بخش به‌صورت اختیاری فعال می‌شود و بدون ثبت تاریخ، فاز یا تاریخ
                        تخمک‌گذاری فرضی نمایش نمی‌دهد. ثبت چرخه‌های بیشتر دقت برآورد را بهتر
                        می‌کند.
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setIsEnabled(true)}
                        className="rounded-xl bg-[#9C3058] px-4 py-2.5 text-xs font-black text-white transition hover:opacity-95"
                      >
                        فعال‌سازی و ثبت تاریخ
                      </button>
                      <button
                        type="button"
                        onClick={handleLoadSampleDates}
                        className="rounded-xl border border-[#9C3058]/35 px-4 py-2.5 text-xs font-extrabold text-[#9C3058] transition hover:bg-[#9C3058]/8"
                      >
                        مشاهده با تاریخ نمونه
                      </button>
                    </div>
                  </div>
                )}

                {/* Clinical / Validation Advisories */}
                {calc.startInFuture && (
                  <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs font-bold text-ink-1">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>
                      تاریخ شروع خونریزی نمی‌تواند در آینده باشد؛ لطفاً تاریخ گذشته یا امروز
                      را انتخاب کنید.
                    </span>
                  </div>
                )}
                {calc.endBeforeStart && (
                  <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs font-bold text-ink-1">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>تاریخ پایان خونریزی نمی‌تواند پیش از تاریخ شروع آن باشد.</span>
                  </div>
                )}
                {calc.cycleOutOfRange && (
                  <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#9C3058]/35 bg-[#9C3058]/10 px-3.5 py-2.5 text-xs leading-6 text-ink-1">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9C3058]" />
                    <span>
                      فاصله ثبت‌شده بین دو چرخه ({faNum(calc.cycleLength)} روز) خارج از بازه
                      مرجع FIGO (۲۴ تا ۳۸ روز) است. در صورت تکرار چرخه‌های کوتاه‌تر از ۲۱
                      روز یا طولانی‌تر از ۳۸ روز، ارزیابی تخصصی توسط پزشک توصیه می‌شود.
                    </span>
                  </div>
                )}
                {calc.bleedingTooLong && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#9C3058]/35 bg-[#9C3058]/10 px-3.5 py-2.5 text-xs leading-6 text-ink-1">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9C3058]" />
                    <span>
                      مدت خونریزی ثبت‌شده ({faNum(calc.measuredBleedingDays!)} روز) بیش از ۸
                      روز است؛ مشورت با متخصص زنان برای بررسی دقیق‌تر توصیه می‌شود.
                    </span>
                  </div>
                )}
              </div>

              {/* ── 3 & 5. LARGE 4-PHASE VISUALIZATION + INTERACTIVE PHASE PANEL ── */}
              <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
                {/* Right (RTL Start — 5 cols): Large 4-Phase Circular Visualization or Cycle Calendar Strip */}
                <div className="lg:col-span-5">
                  {cycleView === "wheel" ? (
                    <CycleFourPhaseWheel
                      calc={calc}
                      selectedPhase={selectedPhase}
                      onSelectPhase={setSelectedPhase}
                    />
                  ) : (
                    <div
                      data-cycle-calendar-panel="true"
                      className="space-y-4 rounded-[1.75rem] border p-5"
                      style={{
                        background: "var(--surface-card-solid)",
                        borderColor: "rgba(184, 59, 104, 0.24)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-persian text-sm font-black text-ink-1">
                          نمای روزهای چرخه ({faNum(calc.cycleLength)} روز)
                        </span>
                        <div className="flex items-center gap-2 text-[10px] font-bold">
                          <span className="inline-flex items-center gap-1 text-[#9C3058]">
                            <span className="h-2 w-2 rounded-full bg-[#9C3058]" />
                            ثبت‌شده
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#9C3058]">
                            <span className="h-2 w-2 rounded-full border border-dashed border-[#9C3058]" />
                            برآورد
                          </span>
                        </div>
                      </div>

                      {calc.hasData ? (
                        <>
                          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px]">
                            {Array.from(
                              { length: Math.min(35, Math.max(28, calc.cycleLength)) },
                              (_, idx) => idx + 1
                            ).map((dayNum) => {
                              const recordedLen = calc.measuredBleedingDays ?? 5;
                              const isRecordedPeriod = dayNum <= recordedLen;
                              const isCurrentDay = calc.cycleDay === dayNum;
                              const isEstimatedNext =
                                dayNum >= calc.cycleLength - 1;
                              return (
                                <div
                                  key={dayNum}
                                  className={`flex h-9 items-center justify-center rounded-xl font-black tabular-nums transition ${
                                    isRecordedPeriod
                                      ? "bg-[#9C3058] text-white"
                                      : isEstimatedNext
                                      ? "border border-dashed border-[#9C3058] text-[#9C3058]"
                                      : "bg-ink-1/[0.04] text-ink-2"
                                  } ${
                                    isCurrentDay ? "ring-2 ring-[#0D424D] ring-offset-1" : ""
                                  }`}
                                >
                                  {faNum(dayNum)}
                                </div>
                              );
                            })}
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF4E9]/80 px-3 py-2 text-[11px] font-bold text-ink-2">
                            <span>
                              دوره خونریزی ثبت‌شده:{" "}
                              {faNum(calc.measuredBleedingDays ?? 5)} روز
                            </span>
                            <span>
                              {calc.hasMeasuredCycleLength
                                ? `طول چرخه واقعی: ${faNum(calc.cycleLength)} روز`
                                : "برآورد مبنا: ۲۸ روز"}
                            </span>
                          </div>
                        </>
                      ) : (
                        <p className="rounded-xl border border-dashed p-5 text-center text-xs leading-6 text-ink-3" style={{ borderColor: "var(--hairline)" }}>
                          پس از فعال‌سازی و ثبت تاریخ شروع قاعدگی، روزهای ثبت‌شده و
                          برآورد قاعدگی بعدی (به‌صورت کاملاً تفکیک‌شده) در این تقویم
                          نمایش داده می‌شوند.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Left (RTL End — 7 cols): Interactive Phase Educational Details */}
                <div
                  key={selectedPhase}
                  className="rounded-[1.75rem] border p-6 transition-opacity duration-300 sm:p-7 lg:col-span-7"
                  style={{
                    background: "var(--surface-card-solid)",
                    borderColor: "var(--hairline-strong)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4" style={{ borderColor: "var(--hairline)" }}>
                    <div>
                      <div
                        className="text-xs font-extrabold"
                        style={{ color: inspectedGuide.color }}
                      >
                        {inspectedGuide.approxPosition}
                      </div>
                      <h3 className="mt-1 font-persian text-2xl font-black text-ink-1">
                        فاز {inspectedGuide.label}
                      </h3>
                    </div>
                    <span
                      dir="ltr"
                      className="rounded-full px-3 py-1 text-[11px] font-bold text-white"
                      style={{ backgroundColor: inspectedGuide.color }}
                    >
                      {inspectedGuide.englishLabel}
                    </span>
                  </div>

                  <p className="mt-4 font-persian text-sm leading-7 text-ink-1">
                    {inspectedGuide.summary}
                  </p>

                  {inspectedGuide.helpful.length > 0 && (
                    <div className="mt-5 space-y-2">
                      <div className="text-xs font-black text-teal-brand">
                        پیشنهادهای غذایی و مراقبتی مفید:
                      </div>
                      <ul className="space-y-1.5 text-xs leading-6 text-ink-2">
                        {inspectedGuide.helpful.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-teal-brand" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {inspectedGuide.moderate.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <div className="text-xs font-black text-[#9C3058]">
                        نکات تعادل و زمان‌بندی:
                      </div>
                      <ul className="space-y-1.5 text-xs leading-6 text-ink-2">
                        {inspectedGuide.moderate.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Info className="mt-1 h-3.5 w-3.5 shrink-0 text-[#9C3058]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div
                    className="mt-5 rounded-2xl border p-4 text-xs leading-6 text-ink-2"
                    style={{
                      background: "var(--surface-inset)",
                      borderColor: "var(--hairline)",
                    }}
                  >
                    <strong className="font-black text-ink-1">چرا این راهنما؟ </strong>
                    {inspectedGuide.why}
                  </div>
                </div>
              </div>

              {/* ── 6 & 7. QUESTIONNAIRE + FIGO / PRIVACY BOUNDARIES ─────────── */}
              <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
                <div
                  className="rounded-[1.75rem] border p-5 sm:p-7 lg:col-span-7"
                  style={{
                    background: "var(--surface-card-solid)",
                    borderColor: "var(--hairline-strong)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-persian text-lg font-black text-ink-1">
                        ثبت تاریخ و علائم چرخه
                      </h3>
                      <p className="mt-0.5 text-xs text-ink-3">
                        تغییر هر تاریخ بلافاصله چرخه دایره‌ای، فاز فعلی و تاریخ بعدی را
                        به‌روزرسانی می‌کند.
                      </p>
                    </div>
                    {isEnabled && (
                      <button
                        type="button"
                        onClick={handleLoadSampleDates}
                        className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold text-ink-2 hover:text-ink-1"
                        style={{ borderColor: "var(--hairline-strong)" }}
                      >
                        <RotateCcw className="h-3 w-3" />
                        پر کردن نمونه
                      </button>
                    )}
                  </div>

                  {!isEnabled ? (
                    <div
                      className="mt-5 rounded-2xl border border-dashed p-6 text-center"
                      style={{
                        borderColor: "var(--hairline-strong)",
                        background: "var(--surface-inset)",
                      }}
                    >
                      <p className="text-xs leading-7 text-ink-2 sm:text-sm">
                        پایش چرخه قاعدگی به‌صورت پیش‌فرض خاموش است. برای ثبت تاریخ شروع و
                        پایان خونریزی، شدت خونریزی و علائم همراه، این بخش را فعال کنید.
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsEnabled(true)}
                        className="mt-4 rounded-xl bg-[#9C3058] px-5 py-2.5 text-xs font-black text-white transition hover:opacity-95"
                      >
                        فعال‌سازی با انتخاب من
                      </button>
                    </div>
                  ) : (
                    <div className="mt-6 space-y-6">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <JalaliDatePicker
                          label="تاریخ شروع خونریزی"
                          value={startDate}
                          onChange={setStartDate}
                          defaultBase={addDaysToJalali(today, -7)}
                        />
                        <JalaliDatePicker
                          label="تاریخ پایان خونریزی"
                          value={endDate}
                          onChange={setEndDate}
                          defaultBase={addDaysToJalali(today, -3)}
                        />
                      </div>

                      <JalaliDatePicker
                        label="تاریخ شروع چرخه قبلی (اختیاری — برای محاسبه دقیق طول چرخه)"
                        value={prevStartDate}
                        onChange={setPrevStartDate}
                        defaultBase={addDaysToJalali(today, -35)}
                      />

                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-ink-2">
                          شدت خونریزی
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {BLEEDING_OPTIONS.map((opt) => {
                            const selected = bleedingIntensity === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setBleedingIntensity(opt)}
                                className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                                  selected
                                    ? "border-[#9C3058] bg-[#9C3058] text-white"
                                    : "bg-ink-1/[0.04] text-ink-2 hover:bg-ink-1/[0.08]"
                                }`}
                                style={
                                  selected
                                    ? undefined
                                    : { borderColor: "var(--hairline)" }
                                }
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-ink-2">
                          علائم همراه (چندانتخابی)
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {SYMPTOM_OPTIONS.map((sym) => {
                            const active = symptoms.includes(sym);
                            return (
                              <button
                                key={sym}
                                type="button"
                                onClick={() => toggleSymptom(sym)}
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition ${
                                  active
                                    ? "border-[#9C3058] bg-[#9C3058]/12 text-[#9C3058]"
                                    : "bg-ink-1/[0.04] text-ink-2 hover:bg-ink-1/[0.08]"
                                }`}
                                style={
                                  active
                                    ? undefined
                                    : { borderColor: "var(--hairline)" }
                                }
                              >
                                {active && <Check className="h-3.5 w-3.5" />}
                                <span>{sym}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Scientific & Privacy Guarantees */}
                <div className="space-y-4 lg:col-span-5">
                  <div
                    className="rounded-2xl border p-5"
                    style={{
                      background: "var(--surface-inset)",
                      borderColor: "var(--hairline)",
                    }}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-black text-[#9C3058]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>بازه مرجع FIGO و حدود علمی</span>
                    </div>
                    <p className="mt-2 text-xs leading-6 text-ink-2">
                      بازه مرجع چرخه معمول ۲۴ تا ۳۸ روز و خونریزی تا ۸ روز است. تخمک‌گذاری
                      همیشه در روز ثابتی رخ نمی‌دهد و این بخش ابزار تشخیص پزشکی یا پیشگیری
                      نیست؛ همچنین هدف کالری شما را خودکار تغییر نمی‌دهد.
                    </p>
                  </div>

                  <div
                    className="rounded-2xl border p-5"
                    style={{
                      background: "var(--surface-inset)",
                      borderColor: "var(--hairline)",
                    }}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-black text-teal-brand">
                      <Info className="h-3.5 w-3.5" />
                      <span>حریم خصوصی و محدودیت پیش‌نمایش وب</span>
                    </div>
                    <p className="mt-2 text-xs leading-6 text-ink-2">
                      در اپلیکیشن اصلی نورا، این بخش با تنظیم{" "}
                      <code dir="ltr" className="font-mono text-[11px]">
                        allowBackup=false
                      </code>{" "}
                      فقط روی گوشی شما می‌ماند و هرگز به سرور، تحلیل‌گر یا هوش مصنوعی ارسال
                      نمی‌شود. در این وب‌سایت نمایشی، داده‌های واردشده فقط در حافظه موقت
                      مرورگر نگه‌داری می‌شوند و روی سرور ذخیره نمی‌شوند.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </GlareHover>
        </AnimatedContent>
  );

  if (embedded) {
    return (
      <div id="spread-cycle" aria-label="چرخه قاعدگی در نورا" className="scroll-mt-28">
        {content}
      </div>
    );
  }

  return (
    <section
      id="spread-cycle"
      aria-label="چرخه قاعدگی در نورا"
      className="scroll-mt-24 border-b py-16 sm:py-24 lg:py-28"
      style={{ borderColor: "var(--hairline)" }}
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {content}
      </div>
    </section>
  );
};
