"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Check,
  HeartHandshake,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { faNum } from "../../../lib/format";
import { addDaysToKey, diffDaysKeys, formatJalaliFull } from "../wellness/jalaliCalendar";
import {
  COACHING_HABITS,
  CoachingHabitId,
  SLEEP_SURVEY_QUESTIONS,
  SleepDocument,
  SleepNightView,
  averageSleepWindow,
  formatClockFa,
  formatSleepDurationFa,
  programHabitsFromAnswers,
  sleepBaselineCount,
} from "./sleepStore";

interface SleepProgramTabProps {
  doc: SleepDocument;
  nights: SleepNightView[];
  todayKey: string;
  onUpdateSettings: (patch: { goalMin?: number; bed?: number; wake?: number }) => void;
  onUpdateProgram: (next: SleepDocument["program"]) => void;
  onOpenAddNight: () => void;
}

function clockAsciiFromMin(min: number): string {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

function minFromAsciiClock(clock: string): number {
  const [h = 0, m = 0] = clock.split(":").map(Number);
  return ((h * 60 + m) % 1440 + 1440) % 1440;
}

function dialPoint(cx: number, cy: number, r: number, minutesFromMidnight: number) {
  const angleRad = (minutesFromMidnight / 1440) * Math.PI * 2 - Math.PI / 2;
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}

function dialArcPath(
  cx: number,
  cy: number,
  r: number,
  startMin: number,
  endMin: number
): string {
  const span = ((endMin - startMin) % 1440 + 1440) % 1440;
  const p1 = dialPoint(cx, cy, r, startMin);
  const p2 = dialPoint(cx, cy, r, endMin);
  const large = span > 720 ? 1 : 0;
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
}

/**
 * Interactive 24-Hour `SleepDial` ported from `NouraFlutterApp/lib/screens/sleep/sleep_widgets.dart`:
 * - Midnight at top (0), 6 right, 12 bottom, 18 left
 * - Outer thick planned arc with Moon (bed) & Sun (wake) draggable handles (5-minute snaps)
 * - Inner teal arc showing actual 7-day average sleep window when nights exist
 */
const SleepScheduleDial: React.FC<{
  bedMin: number;
  wakeMin: number;
  actualWindow: { bed: number; wake: number } | null;
  onChangeSchedule: (next: { bed: number; wake: number }) => void;
}> = ({ bedMin, wakeMin, actualWindow, onChangeSchedule }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState<"bed" | "wake" | null>(null);

  const cx = 130;
  const cy = 130;
  const r = 98;

  const minutesFromPointer = (clientX: number, clientY: number): number => {
    const svg = svgRef.current;
    if (!svg) return 0;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 260 - cx;
    const y = ((clientY - rect.top) / rect.height) * 260 - cy;
    let angle = Math.atan2(y, x) + Math.PI / 2;
    if (angle < 0) angle += Math.PI * 2;
    const rawMin = (angle / (Math.PI * 2)) * 1440;
    return ((Math.round(rawMin / 5) * 5) % 1440 + 1440) % 1440;
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    const snapped = minutesFromPointer(e.clientX, e.clientY);
    if (dragging === "bed") onChangeSchedule({ bed: snapped, wake: wakeMin });
    else onChangeSchedule({ bed: bedMin, wake: snapped });
  };

  const plannedDuration = ((wakeMin - bedMin) % 1440 + 1440) % 1440 || 1440;
  const bedPos = dialPoint(cx, cy, r, bedMin);
  const wakePos = dialPoint(cx, cy, r, wakeMin);

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[240px] w-[240px] sm:h-[260px] sm:w-[260px]">
        <svg
          ref={svgRef}
          viewBox="0 0 260 260"
          className="h-full w-full touch-none select-none overflow-visible"
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDragging(null)}
          onPointerCancel={() => setDragging(null)}
          role="img"
          aria-label={`ساعت ۲۴ ساعته‌ی برنامه‌ی خواب از ${formatClockFa(bedMin)} تا ${formatClockFa(wakeMin)}`}
        >
          {/* Base 24h Track */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="rgba(29, 26, 24, 0.08)"
            strokeWidth="18"
          />

          {/* 24 Hour Ticks */}
          {Array.from({ length: 24 }, (_, h) => {
            const p1 = dialPoint(cx, cy, r - 18, h * 60);
            const p2 = dialPoint(cx, cy, r - (h % 6 === 0 ? 27 : 22), h * 60);
            return (
              <line
                key={h}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={h % 6 === 0 ? "rgba(29,26,24,0.35)" : "rgba(29,26,24,0.14)"}
                strokeWidth={h % 6 === 0 ? 2 : 1}
              />
            );
          })}

          {/* Inner Actual Weekly Average Arc */}
          {actualWindow && (
            <path
              d={dialArcPath(cx, cy, r - 14, actualWindow.bed, actualWindow.wake)}
              fill="none"
              stroke="#0D424D"
              strokeOpacity="0.6"
              strokeWidth="4"
              strokeLinecap="round"
            />
          )}

          {/* Planned Sleep Arc */}
          <path
            d={dialArcPath(cx, cy, r, bedMin, wakeMin)}
            fill="none"
            stroke="#5D55B8"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Bedtime Handle (Moon) */}
          <g
            className="cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => {
              e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
              setDragging("bed");
            }}
          >
            <circle
              cx={bedPos.x}
              cy={bedPos.y}
              r={15}
              fill="#463E9E"
              stroke="#FFF4E9"
              strokeWidth={2.5}
            />
            <foreignObject x={bedPos.x - 8} y={bedPos.y - 8} width="16" height="16">
              <div className="flex h-full w-full items-center justify-center text-white">
                <Moon className="h-3.5 w-3.5" />
              </div>
            </foreignObject>
          </g>

          {/* Wake Handle (Sun) */}
          <g
            className="cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => {
              e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
              setDragging("wake");
            }}
          >
            <circle
              cx={wakePos.x}
              cy={wakePos.y}
              r={15}
              fill="#FE8B03"
              stroke="#FFF4E9"
              strokeWidth={2.5}
            />
            <foreignObject x={wakePos.x - 8} y={wakePos.y - 8} width="16" height="16">
              <div className="flex h-full w-full items-center justify-center text-white">
                <Sun className="h-3.5 w-3.5" />
              </div>
            </foreignObject>
          </g>
        </svg>

        {/* Center Readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-10 text-center">
          <span
            className="font-persian text-lg font-black text-ink-1 sm:text-xl"
            data-sleep-dial-span="true"
          >
            {formatSleepDurationFa(plannedDuration)}
          </span>
          <span className="mt-0.5 font-persian text-[11px] font-bold text-ink-3">
            بازه‌ی برنامه‌ریزی‌شده
          </span>
        </div>
      </div>

      {actualWindow && (
        <span className="mt-1 font-persian text-[11px] font-bold text-[#0D424D]">
          کمان داخلی فیروزه‌ای: میانگین واقعی خواب هفته ({formatClockFa(actualWindow.bed)} تا{" "}
          {formatClockFa(actualWindow.wake)})
        </span>
      )}
    </div>
  );
};

/**
 * Complete Sleep Schedule & 4-Week Habit Program Tab (`برنامه`) matching
 * `sleep_reference_page.dart` `_settings` + `_program`.
 */
export const SleepProgramTab: React.FC<SleepProgramTabProps> = ({
  doc,
  nights,
  todayKey,
  onUpdateSettings,
  onUpdateProgram,
  onOpenAddNight,
}) => {
  const [surveyOpen, setSurveyOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const weekStartKey = addDaysToKey(todayKey, -6);
  const weekNights = useMemo(
    () => nights.filter((n) => n.date >= weekStartKey && n.date <= todayKey),
    [nights, todayKey, weekStartKey]
  );
  const actualWindow = useMemo(() => averageSleepWindow(weekNights), [weekNights]);
  const baselineCount = useMemo(
    () => sleepBaselineCount(nights, todayKey),
    [nights, todayKey]
  );

  const program = doc.program;
  const elapsedDays = program ? Math.max(0, diffDaysKeys(program.started, todayKey)) : 0;
  const currentWeek = program ? Math.min(4, Math.floor(elapsedDays / 7) + 1) : 1;
  const habits = program ? programHabitsFromAnswers(program.answers) : [];
  const todayChecks = program?.checks[todayKey] ?? [];

  const handleToggleHabit = (habitId: CoachingHabitId) => {
    if (!program) return;
    const set = new Set(todayChecks);
    if (set.has(habitId)) set.delete(habitId);
    else set.add(habitId);
    onUpdateProgram({
      ...program,
      checks: {
        ...program.checks,
        [todayKey]: Array.from(set),
      },
    });
  };

  return (
    <div className="space-y-6" data-sleep-tab-view="program">
      {/* ── Section 1: Sleep Target & 24h Interactive Schedule Dial ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Target Goal + Time Inputs */}
        <div
          className="flex flex-col justify-between space-y-5 rounded-[1.75rem] border p-5 sm:p-6 lg:col-span-6"
          style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
        >
          <div className="space-y-4">
            <div>
              <h4 className="font-persian text-base font-black text-ink-1 sm:text-lg">
                هدف و برنامه‌ی خواب
              </h4>
              <p className="mt-1 font-persian text-xs font-medium text-ink-3">
                توصیه‌ی علمی برای بزرگسالان: ۷ تا ۹ ساعت در شبانه‌روز (بنیاد ملی خواب / AASM)
              </p>
            </div>

            {/* Goal Duration Stepper (±15 min) */}
            <div
              className="flex items-center justify-between rounded-2xl border p-4"
              style={{ background: "var(--surface-card, #FFF8F0)", borderColor: "var(--hairline)" }}
            >
              <div>
                <span className="block font-persian text-xs font-extrabold text-ink-2">
                  هدف مدت خواب شبانه
                </span>
                <span
                  className="mt-0.5 block font-persian text-lg font-black text-[#0D424D]"
                  data-sleep-goal-display="true"
                >
                  {formatSleepDurationFa(doc.goalMin)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="کاهش هدف خواب ۱۵ دقیقه"
                  data-sleep-goal-minus="true"
                  onClick={() =>
                    onUpdateSettings({ goalMin: Math.max(240, doc.goalMin - 15) })
                  }
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border bg-white text-ink-1 hover:border-[#0D424D]"
                  style={{ borderColor: "var(--hairline-strong)" }}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="افزایش هدف خواب ۱۵ دقیقه"
                  data-sleep-goal-plus="true"
                  onClick={() =>
                    onUpdateSettings({ goalMin: Math.min(720, doc.goalMin + 15) })
                  }
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border bg-white text-ink-1 hover:border-[#0D424D]"
                  style={{ borderColor: "var(--hairline-strong)" }}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Direct Bedtime & Wake-up Clock Inputs */}
            <div className="grid grid-cols-2 gap-3">
              <label
                className="space-y-1.5 rounded-2xl border p-3.5"
                style={{ background: "var(--surface-card, #FFF8F0)", borderColor: "var(--hairline)" }}
              >
                <span className="flex items-center gap-1.5 font-persian text-xs font-extrabold text-ink-2">
                  <Moon className="h-3.5 w-3.5 text-[#463E9E]" />
                  <span>ساعت رفتن به بستر</span>
                </span>
                <input
                  type="time"
                  value={clockAsciiFromMin(doc.bed)}
                  data-sleep-schedule-bed="true"
                  onChange={(e) =>
                    onUpdateSettings({ bed: minFromAsciiClock(e.target.value) })
                  }
                  className="w-full rounded-xl border px-3 py-2 font-mono text-sm font-black text-ink-1 focus:border-[#0D424D] focus:outline-none"
                  style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
                />
              </label>

              <label
                className="space-y-1.5 rounded-2xl border p-3.5"
                style={{ background: "var(--surface-card, #FFF8F0)", borderColor: "var(--hairline)" }}
              >
                <span className="flex items-center gap-1.5 font-persian text-xs font-extrabold text-ink-2">
                  <Sun className="h-3.5 w-3.5 text-[#FE8B03]" />
                  <span>ساعت بیداری</span>
                </span>
                <input
                  type="time"
                  value={clockAsciiFromMin(doc.wake)}
                  data-sleep-schedule-wake="true"
                  onChange={(e) =>
                    onUpdateSettings({ wake: minFromAsciiClock(e.target.value) })
                  }
                  className="w-full rounded-xl border px-3 py-2 font-mono text-sm font-black text-ink-1 focus:border-[#0D424D] focus:outline-none"
                  style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
                />
              </label>
            </div>
          </div>

          <div
            className="flex items-start gap-2.5 rounded-2xl p-3.5 font-persian text-xs font-semibold leading-relaxed text-ink-2"
            style={{ background: "rgba(13, 66, 77, 0.06)" }}
          >
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D424D]" />
            <span>
              تغییر هدف و برنامه‌ی خواب بلافاصله نمودارهای تب «روز» و «روند» را به‌روز می‌کند و فقط در همین مرورگر ذخیره می‌شود.
            </span>
          </div>
        </div>

        {/* Right 24-Hour Interactive Sleep Dial */}
        <div
          className="flex flex-col items-center justify-center rounded-[1.75rem] border p-5 sm:p-6 lg:col-span-6"
          style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
          data-sleep-dial-card="true"
        >
          <SleepScheduleDial
            bedMin={doc.bed}
            wakeMin={doc.wake}
            actualWindow={actualWindow}
            onChangeSchedule={({ bed, wake }) => onUpdateSettings({ bed, wake })}
          />
          <p className="mt-2 font-persian text-[11px] font-medium text-ink-3">
            دستگیره‌های ماه و خورشید روی دایره یا باکس ساعت را برای تنظیم جابه‌جا کنید.
          </p>
        </div>
      </div>

      {/* ── Section 2: 4-Week Sleep Habits Program (`_program` in `sleep_reference_page.dart`) ── */}
      <div
        className="rounded-[1.75rem] border p-5 sm:p-6"
        style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
        data-sleep-coaching-program="true"
      >
        {!program ? (
          surveyOpen ? (
            <div className="space-y-5" data-sleep-survey="true">
              <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--hairline)" }}>
                <div>
                  <h4 className="font-persian text-base font-black text-ink-1">
                    شناخت عادت‌های خواب (پرسش‌نامه‌ی کوتاه)
                  </h4>
                  <p className="font-persian text-xs text-ink-3">
                    پاسخ‌های شما فقط برای چیدمان فهرست عادت‌های ۴ هفته‌ای روی دستگاه خودتان استفاده می‌شوند.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSurveyOpen(false)}
                  className="rounded-full px-3 py-1 font-persian text-xs font-bold text-ink-3"
                >
                  بستن
                </button>
              </div>

              <div className="space-y-4">
                {SLEEP_SURVEY_QUESTIONS.map((q) => (
                  <div key={q.id} className="space-y-2">
                    <span className="block font-persian text-xs font-black text-ink-1">
                      {q.question}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {q.options.map((opt, idx) => {
                        const active = answers[q.id] === idx;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                            className="rounded-full border px-3.5 py-1.5 font-persian text-xs font-bold"
                            style={{
                              background: active ? "#0D424D" : "var(--surface-card, #FFF8F0)",
                              borderColor: active ? "#0D424D" : "var(--hairline-strong)",
                              color: active ? "#FFFFFF" : "var(--ink-2)",
                            }}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={Object.keys(answers).length < SLEEP_SURVEY_QUESTIONS.length}
                onClick={() => {
                  onUpdateProgram({
                    started: todayKey,
                    answers,
                    checks: {},
                    reviews: {},
                    paused: false,
                  });
                  setSurveyOpen(false);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#0D424D] px-6 py-2.5 font-persian text-xs font-black text-white disabled:opacity-45"
              >
                <Check className="h-4 w-4" />
                <span>ساخت برنامه‌ی چهار هفته‌ای</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <HeartHandshake className="h-5 w-5 text-[#0D424D]" />
                  <h4 className="font-persian text-base font-black text-ink-1">
                    برنامه‌ی ۴ هفته‌ای عادت‌های خواب
                  </h4>
                </div>
                <p className="max-w-2xl font-persian text-xs font-medium leading-relaxed text-ink-2">
                  این برنامه پس از ثبت دست‌کم ۳ شب خواب در دو هفته‌ی اخیر، با ارزیابی اولیه آغاز می‌شود و شامل چک‌لیست روزانه‌ی بهداشت خواب و مرور هفتگی است.
                </p>
                <span
                  className="inline-block rounded-full bg-[#0D424D]/10 px-3 py-1 font-persian text-xs font-black text-[#0D424D]"
                  data-sleep-baseline-count="true"
                >
                  {faNum(Math.min(baselineCount, 3))} از ۳ شب ثبت شده
                </span>
              </div>

              <button
                type="button"
                data-sleep-program-cta="true"
                onClick={() => {
                  if (baselineCount < 3) onOpenAddNight();
                  else setSurveyOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#0D424D] px-5 py-2.5 font-persian text-xs font-black text-white hover:opacity-95"
              >
                <span>
                  {baselineCount < 3 ? "ادامه‌ی ثبت خواب" : "شروع پرسش‌های برنامه"}
                </span>
              </button>
            </div>
          )
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--hairline)" }}>
              <div>
                <h4 className="font-persian text-base font-black text-[#0D424D]">
                  {elapsedDays >= 28 ? "مرور چهار هفته‌ی شما" : `هفته‌ی ${faNum(currentWeek)} از ۴`}
                </h4>
                <span className="font-persian text-xs font-medium text-ink-3">
                  آغاز برنامه: {formatJalaliFull(program.started)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onUpdateProgram({ ...program, paused: !program.paused })}
                className="inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 font-persian text-xs font-extrabold text-ink-2"
                style={{ borderColor: "var(--hairline-strong)" }}
              >
                {program.paused ? (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>ادامه‌ی برنامه</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>توقف موقت</span>
                  </>
                )}
              </button>
            </div>

            {!program.paused && (
              <>
                <div className="space-y-2">
                  <span className="block font-persian text-xs font-black text-ink-1">
                    فهرست عادت‌های امروز
                  </span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {habits.map((hId) => {
                      const done = todayChecks.includes(hId);
                      return (
                        <button
                          key={hId}
                          type="button"
                          onClick={() => handleToggleHabit(hId)}
                          className="flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-right transition-colors"
                          style={{
                            background: done ? "rgba(13, 66, 77, 0.08)" : "var(--surface-card, #FFF8F0)",
                            borderColor: done ? "#0D424D" : "var(--hairline)",
                          }}
                        >
                          <span className="font-persian text-xs font-bold text-ink-1">
                            {COACHING_HABITS[hId]}
                          </span>
                          <span
                            className="inline-flex h-5 w-5 items-center justify-center rounded-full border"
                            style={{
                              background: done ? "#0D424D" : "transparent",
                              borderColor: done ? "#0D424D" : "var(--hairline-strong)",
                              color: "#FFFFFF",
                            }}
                          >
                            {done && <Check className="h-3 w-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Weekly Satisfaction Rating */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3.5" style={{ borderColor: "var(--hairline)" }}>
                  <span className="font-persian text-xs font-bold text-ink-2">
                    رضایت این هفته از کیفیت خواب:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((rating) => {
                      const selected = program.reviews[String(currentWeek)] === rating;
                      return (
                        <button
                          key={rating}
                          type="button"
                          onClick={() =>
                            onUpdateProgram({
                              ...program,
                              reviews: { ...program.reviews, [String(currentWeek)]: rating },
                            })
                          }
                          className="h-8 w-8 rounded-full border font-persian text-xs font-black"
                          style={{
                            background: selected ? "#0D424D" : "var(--surface-card, #FFF8F0)",
                            borderColor: selected ? "#0D424D" : "var(--hairline-strong)",
                            color: selected ? "#FFFFFF" : "var(--ink-2)",
                          }}
                        >
                          {faNum(rating)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            <p className="font-persian text-[11px] font-medium text-ink-3">
              این پیشنهادها بر عادت‌های عمومی بهداشت خواب، پاسخ‌های خودتان و ثبات ثبت‌ها تکیه دارند و جایگزین مشاوره‌ی پزشکی نیستند.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
