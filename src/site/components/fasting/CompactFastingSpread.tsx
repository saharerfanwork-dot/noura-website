"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Clock,
  Edit3,
  HeartPulse,
  Pause,
  Play,
  Settings,
  Square,
  X,
} from "lucide-react";
import { FadeContent } from "../../../components/reactbits/FadeContent";
import StarBorder from "../../../components/reactbits/StarBorder";
import { faNum } from "../../../lib/format";
import { FastingCircularTimer } from "./FastingCircularTimer";
import { FastingProgressChart } from "./FastingProgressChart";
import {
  CHECKIN_TIMING_LABELS,
  INITIAL_FASTING_STATE,
  PERSIAN_WEEKDAYS,
  addHoursToClock,
  computeSessionTiming,
  formatClockFa,
  formatClockFromTimestamp,
  formatHoursMinutesFa,
  formatJalaliFromTimestamp,
  getEffectivePlan,
  getPersianWeekdayIndex,
  loadFastingState,
  saveFastingState,
} from "./fastingStore";
import {
  ActiveFastingSession,
  CheckInTiming,
  FastingHistoryRecord,
  FastingPersistedState,
  FastingPlanId,
  FastingSchedule,
  FastingSessionStatus,
  MoodOption,
  SymptomOption,
  WellbeingCheckIn,
} from "./fastingTypes";

const FOUR_QUICK_PLANS: { id: FastingPlanId; ratio: string; levelFa: string }[] = [
  { id: "12:12", ratio: "۱۲:۱۲", levelFa: "مبتدی" },
  { id: "14:10", ratio: "۱۴:۱۰", levelFa: "ملایم" },
  { id: "16:8", ratio: "۱۶:۸", levelFa: "رایج‌ترین الگو" },
  { id: "18:6", ratio: "۱۸:۶", levelFa: "پیشرفته" },
];

const COMPACT_MOODS: { id: MoodOption; labelFa: string }[] = [
  { id: "good", labelFa: "خوب" },
  { id: "calm", labelFa: "آرام" },
  { id: "neutral", labelFa: "معمولی" },
  { id: "low", labelFa: "خسته" },
  { id: "stressed", labelFa: "تحت فشار" },
];

const COMPACT_SYMPTOMS: {
  id: SymptomOption;
  labelFa: string;
  concerning?: boolean;
}[] = [
  { id: "headache", labelFa: "سردرد" },
  { id: "dizziness", labelFa: "سرگیجه", concerning: true },
  { id: "weakness", labelFa: "ضعف", concerning: true },
  { id: "nausea", labelFa: "تهوع", concerning: true },
  { id: "none", labelFa: "بدون علامت" },
];

const STATUS_BADGE: Record<
  FastingSessionStatus,
  { label: string; cls: string }
> = {
  not_started: {
    label: "شروع نشده",
    cls: "bg-ink-1/[0.06] text-ink-2",
  },
  fasting: {
    label: "در حال فستینگ",
    cls: "bg-[#FE8B03]/15 text-[#B45309]",
  },
  paused: {
    label: "متوقف شده",
    cls: "bg-amber-500/18 text-amber-800",
  },
  completed: {
    label: "تکمیل شده",
    cls: "bg-[#0D424D] text-white",
  },
  ended_early: {
    label: "تکمیل شده",
    cls: "bg-[#0D424D]/12 text-[#0D424D]",
  },
};

/**
 * Compact, full-featured Homepage Fasting Card (`#spread-fasting`):
 * Preserves original compact card dimensions beside Water Tracker while providing:
 * - Plan selector (12:12, 14:10, 16:8, 18:6) + Custom Settings modal
 * - Live 1-second circular timer with Start / Pause / Resume / End & localStorage persistence
 * - Compact expandable «امروز چه احساسی دارید؟» check-in with safety alert
 * - Compact last-session summary + «مشاهده تاریخچه» modal
 */
export const CompactFastingSpread: React.FC = () => {
  const [state, setState] = useState<FastingPersistedState>(
    INITIAL_FASTING_STATE
  );
  const [hydrated, setHydrated] = useState(false);
  const [nowMs, setNowMs] = useState(0);

  // Compact overlays / expandable panels (never permanently bloating the card)
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [pendingSchedule, setPendingSchedule] =
    useState<FastingSchedule | null>(null);

  // Compact Wellbeing Check-In state
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [editingCheckInId, setEditingCheckInId] = useState<string | null>(null);
  const [ciTiming, setCiTiming] = useState<CheckInTiming>("during");
  const [ciHunger, setCiHunger] = useState(2);
  const [ciEnergy, setCiEnergy] = useState(4);
  const [ciMood, setCiMood] = useState<MoodOption>("calm");
  const [ciSymptoms, setCiSymptoms] = useState<SymptomOption[]>(["none"]);
  const [ciNote, setCiNote] = useState("");

  useEffect(() => {
    setState(loadFastingState());
    setNowMs(Date.now());
    setHydrated(true);

    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveFastingState(state);
  }, [hydrated, state]);

  const effectivePlan = useMemo(
    () => getEffectivePlan(state.schedule),
    [state.schedule]
  );

  const timing = useMemo(
    () =>
      computeSessionTiming(
        state.activeSession,
        hydrated ? nowMs : Date.now()
      ),
    [hydrated, nowMs, state.activeSession]
  );

  const displayStatus: FastingSessionStatus = state.activeSession
    ? timing.status
    : state.lastOutcome;

  const badge = STATUS_BADGE[displayStatus];
  const latestCheckIn = state.checkIns[0] ?? null;
  const reminderEnabled = state.reminders.some((r) => r.enabled);

  // ── Session Controls ───────────────────────────────────────────────────────
  const handleStartFast = () => {
    if (state.activeSession) return; // Prevent simultaneous sessions
    const now = Date.now();
    const plannedMs = effectivePlan.fastHours * 3600000;
    const session: ActiveFastingSession = {
      id: `fast-${now}`,
      planId: effectivePlan.id,
      planRatio: effectivePlan.ratio,
      planNameFa: effectivePlan.nameFa,
      plannedDurationMs: plannedMs,
      startedAt: now,
      pausedAt: null,
      accumulatedPausedMs: 0,
      startClock: formatClockFromTimestamp(now),
      expectedEndAt: now + plannedMs,
    };
    setNowMs(now);
    setState((prev) => ({
      ...prev,
      activeSession: session,
      lastOutcome: "not_started",
    }));
  };

  const handleTogglePause = () => {
    if (!state.activeSession) return;
    const now = Date.now();
    setNowMs(now);
    setState((prev) => {
      const s = prev.activeSession;
      if (!s) return prev;
      if (s.pausedAt === null) {
        return { ...prev, activeSession: { ...s, pausedAt: now } };
      }
      const delta = Math.max(0, now - s.pausedAt);
      const totalPaused = s.accumulatedPausedMs + delta;
      return {
        ...prev,
        activeSession: {
          ...s,
          pausedAt: null,
          accumulatedPausedMs: totalPaused,
          expectedEndAt: s.startedAt + s.plannedDurationMs + totalPaused,
        },
      };
    });
  };

  const handleConfirmEndFast = () => {
    const s = state.activeSession;
    if (!s) return;
    const now = Date.now();
    const computed = computeSessionTiming(s, now);
    const status: "completed" | "ended_early" =
      computed.elapsedMs >= s.plannedDurationMs ? "completed" : "ended_early";

    const record: FastingHistoryRecord = {
      id: s.id,
      planId: s.planId,
      planRatio: s.planRatio,
      planNameFa: s.planNameFa,
      startedAt: s.startedAt,
      endedAt: now,
      plannedDurationMs: s.plannedDurationMs,
      actualDurationMs: computed.elapsedMs,
      pausedTotalMs:
        s.pausedAt !== null
          ? s.accumulatedPausedMs + Math.max(0, now - s.pausedAt)
          : s.accumulatedPausedMs,
      status,
      weekdayIndex: getPersianWeekdayIndex(new Date(s.startedAt)),
      jalaliDateStr: formatJalaliFromTimestamp(now),
      startClock: s.startClock,
      endClock: formatClockFromTimestamp(now),
    };

    setState((prev) => ({
      ...prev,
      activeSession: null,
      lastOutcome: status,
      history: [record, ...prev.history],
    }));
    setShowEndConfirm(false);
  };

  // ── Plan & Schedule Controls (Protects active session) ─────────────────────
  const applyScheduleChange = (nextSchedule: FastingSchedule) => {
    if (state.activeSession) {
      setPendingSchedule(nextSchedule);
      return;
    }
    setState((prev) => ({ ...prev, schedule: nextSchedule }));
  };

  const handleSelectQuickPlan = (planId: FastingPlanId) => {
    const hours =
      planId === "12:12"
        ? 12
        : planId === "14:10"
        ? 10 + 4
        : planId === "18:6"
        ? 18
        : 16;
    applyScheduleChange({
      ...state.schedule,
      planId,
      endTime: addHoursToClock(state.schedule.startTime, hours),
    });
  };

  const resolvePendingSchedule = (mode: "next" | "current") => {
    if (!pendingSchedule) return;
    if (mode === "next") {
      setState((prev) => ({ ...prev, schedule: pendingSchedule }));
    } else {
      const nextPlan = getEffectivePlan(pendingSchedule);
      setState((prev) => {
        if (!prev.activeSession) return { ...prev, schedule: pendingSchedule };
        const nextPlannedMs = nextPlan.fastHours * 3600000;
        return {
          ...prev,
          schedule: pendingSchedule,
          activeSession: {
            ...prev.activeSession,
            planId: nextPlan.id,
            planRatio: nextPlan.ratio,
            planNameFa: nextPlan.nameFa,
            plannedDurationMs: nextPlannedMs,
            expectedEndAt:
              prev.activeSession.startedAt +
              nextPlannedMs +
              prev.activeSession.accumulatedPausedMs,
          },
        };
      });
    }
    setPendingSchedule(null);
  };

  // ── Compact Wellbeing Check-In Handlers ────────────────────────────────────
  const hasConcerningSymptom =
    ciSymptoms.includes("dizziness") ||
    ciSymptoms.includes("weakness") ||
    ciSymptoms.includes("nausea");

  const toggleSymptom = (sym: SymptomOption) => {
    setCiSymptoms((prev) => {
      if (sym === "none") return ["none"];
      const filtered = prev.filter((s) => s !== "none");
      if (filtered.includes(sym)) {
        const next = filtered.filter((s) => s !== sym);
        return next.length === 0 ? ["none"] : next;
      }
      return [...filtered, sym];
    });
  };

  const handleOpenEditCheckIn = () => {
    if (latestCheckIn) {
      setEditingCheckInId(latestCheckIn.id);
      setCiTiming(latestCheckIn.timing);
      setCiHunger(latestCheckIn.hunger);
      setCiEnergy(latestCheckIn.energy);
      setCiMood(latestCheckIn.mood);
      setCiSymptoms(latestCheckIn.symptoms);
      setCiNote(latestCheckIn.note);
    }
    setCheckInOpen(true);
  };

  const handleSaveCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    const existing = editingCheckInId
      ? state.checkIns.find((c) => c.id === editingCheckInId)
      : undefined;

    const nextEntry: WellbeingCheckIn = {
      id: existing?.id ?? `ci-${now}`,
      sessionId: existing?.sessionId ?? state.activeSession?.id,
      timestamp: existing?.timestamp ?? now,
      jalaliDateStr: existing?.jalaliDateStr ?? formatJalaliFromTimestamp(now),
      timeClock: existing?.timeClock ?? formatClockFromTimestamp(now),
      timing: ciTiming,
      hunger: ciHunger,
      energy: ciEnergy,
      focus: 4,
      mood: ciMood,
      symptoms: ciSymptoms,
      note: ciNote.trim(),
    };

    setState((prev) => ({
      ...prev,
      checkIns: existing
        ? prev.checkIns.map((c) => (c.id === existing.id ? nextEntry : c))
        : [nextEntry, ...prev.checkIns],
    }));
    setEditingCheckInId(null);
    setCheckInOpen(false);
  };

  return (
    <div
      className="flex h-full flex-col gap-4 rounded-[1.75rem] border p-5 sm:p-6"
      style={{
        background: "var(--surface-card-solid)",
        borderColor: "var(--hairline-strong)",
      }}
    >
      {/* ── 1. MAIN FASTING DASHBOARD & LIVE CIRCULAR TIMER (AT THE TOP) ──── */}
      <div data-fasting-dashboard-section="true" className="space-y-3.5">
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
          style={{ borderColor: "var(--hairline)" }}
        >
          <div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-teal-brand" />
              <h3 className="font-persian text-base font-black text-ink-1">
                فستینگ متناوب
              </h3>
              <span
                data-fasting-status-badge={displayStatus}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${badge.cls}`}
              >
                {badge.label}
              </span>
            </div>
            <p className="mt-0.5 text-[11.5px] text-ink-3">
              برنامه‌ی فستینگ خود را مدیریت کنید
            </p>
          </div>

          {/* 4 Compact Plan Pills + Custom Settings Gear */}
          <div className="flex flex-wrap items-center gap-1">
            {FOUR_QUICK_PLANS.map((p) => {
              const active = state.schedule.planId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  data-fasting-plan={p.id}
                  onClick={() => handleSelectQuickPlan(p.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-black transition ${
                    active
                      ? "bg-[#0D424D] text-white shadow-sm"
                      : "bg-ink-1/[0.05] text-ink-3 hover:text-ink-1"
                  }`}
                >
                  {p.ratio}
                </button>
              );
            })}
            <button
              type="button"
              data-fasting-settings-btn
              onClick={() => setShowCustomModal(true)}
              aria-label="تنظیمات برنامه‌ی سفارشی فستینگ"
              title="تنظیمات برنامه‌ی سفارشی"
              className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition ${
                state.schedule.planId === "custom"
                  ? "border-[#FE8B03] bg-[#FE8B03]/12 text-[#FE8B03]"
                  : "border-ink-1/10 bg-ink-1/[0.04] text-ink-2 hover:border-[#0D424D]/35 hover:text-[#0D424D]"
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Active-Session Schedule Change Protection Prompt (compact inline) */}
        {pendingSchedule && (
          <div
            role="alert"
            data-pending-schedule-dialog="true"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FE8B03]/45 bg-[#FFF4E9] px-3 py-2 text-[11px]"
          >
            <span className="font-bold text-ink-1">
              جلسه فعال است؛ تغییر روی جلسه‌ی بعدی اعمال شود؟
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => resolvePendingSchedule("next")}
                className="rounded-lg bg-[#0D424D] px-2.5 py-1 font-black text-white"
              >
                جلسه‌ی بعدی
              </button>
              <button
                type="button"
                onClick={() => resolvePendingSchedule("current")}
                className="rounded-lg border border-[#FE8B03] px-2 py-1 font-bold text-[#B45309]"
              >
                جلسه‌ی فعلی
              </button>
              <button
                type="button"
                onClick={() => setPendingSchedule(null)}
                className="px-1.5 text-ink-3"
              >
                لغو
              </button>
            </div>
          </div>
        )}

        {/* Prominent Top Timer + Exact Start/End Clocks + State-Aware Controls */}
        <FadeContent blur={2} duration={420}>
          <div className="flex flex-col items-center gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <FastingCircularTimer
              compact
              elapsedMs={timing.elapsedMs}
              remainingMs={timing.remainingMs}
              plannedDurationMs={
                state.activeSession
                  ? state.activeSession.plannedDurationMs
                  : effectivePlan.fastHours * 3600000
              }
              percent={timing.percent}
              status={displayStatus}
              planRatio={
                state.activeSession
                  ? state.activeSession.planRatio
                  : effectivePlan.ratio
              }
            />

            <div className="w-full flex-1 space-y-3">
              {/* Compact Timing Metadata: Selected Plan + Start/End Clock */}
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div
                  className="rounded-xl border px-3 py-2"
                  style={{
                    background: "var(--surface-page)",
                    borderColor: "var(--hairline)",
                  }}
                >
                  <div className="flex items-center justify-between gap-1 text-ink-3">
                    <span>برنامه‌ی انتخابی</span>
                    <span className="rounded-full bg-[#0D424D]/10 px-1.5 py-0.5 text-[9.5px] font-black text-[#0D424D]">
                      {FOUR_QUICK_PLANS.find((p) => p.id === effectivePlan.id)?.levelFa ??
                        "سفارشی"}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-black text-ink-1">
                    <span className="text-[#0D424D]">
                      {faNum(effectivePlan.fastHours)} ناشتا
                    </span>
                    <span className="text-ink-4">•</span>
                    <span className="text-[#5E7C4C]">
                      {faNum(effectivePlan.eatHours)} پنجره غذا
                    </span>
                  </div>
                </div>

                <div
                  className="rounded-xl border px-3 py-2"
                  style={{
                    background: "var(--surface-page)",
                    borderColor: "var(--hairline)",
                  }}
                >
                  <div className="text-ink-3">
                    {state.activeSession ? "شروع ← پایان تخمینی" : "ساعت شروع ← پایان"}
                  </div>
                  <div className="mt-0.5 font-black tabular-nums text-teal-brand">
                    {state.activeSession
                      ? `${state.activeSession.startClock} ← ${formatClockFromTimestamp(
                          timing.effectiveEndAt
                        )}`
                      : `${formatClockFa(state.schedule.startTime)} ← ${formatClockFa(
                          state.schedule.endTime
                        )}`}
                  </div>
                </div>
              </div>

              {/* State-Aware Controls */}
              <div className="flex flex-wrap items-center gap-2">
                {!state.activeSession ? (
                  <StarBorder
                    as="button"
                    type="button"
                    data-fasting-start-btn
                    onClick={handleStartFast}
                    color="#FE8B03"
                    trailColor="#FF8F00"
                    backgroundColor="#0D424D"
                    textColor="#FFFFFF"
                    borderColor="rgba(254,139,3,0.4)"
                    radius={12}
                    duration={3.5}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-black"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>شروع فستینگ</span>
                  </StarBorder>
                ) : (
                  <>
                    <button
                      type="button"
                      data-fasting-pause-btn
                      onClick={handleTogglePause}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-black transition ${
                        timing.status === "paused"
                          ? "border-[#FE8B03] bg-[#FE8B03] text-white"
                          : "border-[#0D424D]/30 bg-[#FFF4E9] text-[#0D424D] hover:bg-[#0D424D]/10"
                      }`}
                    >
                      {timing.status === "paused" ? (
                        <>
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>ادامه فستینگ</span>
                        </>
                      ) : (
                        <>
                          <Pause className="h-3.5 w-3.5" />
                          <span>توقف موقت</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      data-fasting-end-btn
                      onClick={() => setShowEndConfirm(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/35 bg-red-500/8 px-3.5 py-2 text-xs font-black text-red-700 transition hover:bg-red-500/15"
                    >
                      <Square className="h-3 w-3 fill-current" />
                      <span>پایان فستینگ</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </FadeContent>
      </div>

      {/* ── 2. WELLBEING CHECK-IN (DIRECTLY BELOW FASTING DASHBOARD) ─────── */}
      <div
        data-fasting-checkin-section="true"
        className="space-y-3 border-t pt-3.5"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            data-fasting-checkin-toggle
            onClick={() => {
              setEditingCheckInId(null);
              setCheckInOpen((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-black text-teal-brand hover:underline"
          >
            <HeartPulse className="h-3.5 w-3.5 text-[#FE8B03]" />
            <span>امروز چه احساسی دارید؟</span>
          </button>

          <div className="flex items-center gap-2 text-[11px]">
            {latestCheckIn && !checkInOpen && (
              <span className="text-ink-2">
                {CHECKIN_TIMING_LABELS[latestCheckIn.timing]} •{" "}
                {
                  COMPACT_MOODS.find((m) => m.id === latestCheckIn.mood)
                    ?.labelFa
                }{" "}
                • انرژی {faNum(latestCheckIn.energy)}/۵
              </span>
            )}
            {latestCheckIn && !checkInOpen && (
              <button
                type="button"
                data-fasting-checkin-edit
                onClick={handleOpenEditCheckIn}
                aria-label="ویرایش آخرین ثبت احساس"
                className="inline-flex items-center gap-1 rounded-lg border border-ink-1/15 px-2 py-0.5 font-bold text-ink-2 hover:text-ink-1"
              >
                <Edit3 className="h-3 w-3" />
                <span>ویرایش</span>
              </button>
            )}
          </div>
        </div>

        {/* Compact Expandable Check-In Panel (6 Essential Fields Only) */}
        {checkInOpen && (
          <form
            onSubmit={handleSaveCheckIn}
            data-fasting-checkin-panel="true"
            className="space-y-3 rounded-2xl border p-3.5 text-[11px]"
            style={{
              background: "var(--surface-page)",
              borderColor: "var(--hairline-strong)",
            }}
          >
            {/* 1. Timing */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-extrabold text-ink-2">زمان:</span>
              {(["before", "during", "after"] as CheckInTiming[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCiTiming(t)}
                  className={`rounded-lg px-2.5 py-1 font-bold transition ${
                    ciTiming === t
                      ? "bg-[#0D424D] text-white"
                      : "bg-white text-ink-2"
                  }`}
                >
                  {CHECKIN_TIMING_LABELS[t]}
                </button>
              ))}
            </div>

            {/* 2 & 3. Hunger (1-5) + Energy (1-5) */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-2.5 py-1.5">
                <span className="font-extrabold text-ink-2">گرسنگی:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setCiHunger(n)}
                      aria-label={`گرسنگی ${faNum(n)}`}
                      className={`h-6 w-6 rounded-md font-black transition ${
                        ciHunger === n
                          ? "bg-[#FE8B03] text-white"
                          : "bg-ink-1/[0.06] text-ink-2"
                      }`}
                    >
                      {faNum(n)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-2.5 py-1.5">
                <span className="font-extrabold text-ink-2">انرژی:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setCiEnergy(n)}
                      aria-label={`انرژی ${faNum(n)}`}
                      className={`h-6 w-6 rounded-md font-black transition ${
                        ciEnergy === n
                          ? "bg-[#0D424D] text-white"
                          : "bg-ink-1/[0.06] text-ink-2"
                      }`}
                    >
                      {faNum(n)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. Mood */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-extrabold text-ink-2">حال عمومی:</span>
              {COMPACT_MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setCiMood(m.id)}
                  className={`rounded-lg px-2.5 py-1 font-bold transition ${
                    ciMood === m.id
                      ? "bg-[#0D424D] text-white"
                      : "bg-white text-ink-2"
                  }`}
                >
                  {m.labelFa}
                </button>
              ))}
            </div>

            {/* 5. Physical Symptoms */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-extrabold text-ink-2">علائم:</span>
              {COMPACT_SYMPTOMS.map((s) => {
                const active = ciSymptoms.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleSymptom(s.id)}
                    className={`rounded-full px-2.5 py-1 font-bold transition ${
                      active
                        ? s.concerning
                          ? "bg-red-600 text-white"
                          : "bg-[#FE8B03]/20 text-[#B45309]"
                        : "bg-white text-ink-2"
                    }`}
                  >
                    {s.labelFa}
                  </button>
                );
              })}
            </div>

            {/* Safety Alert on Concerning Symptoms */}
            {hasConcerningSymptom && (
              <div
                role="alert"
                data-fasting-symptom-safety="true"
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-500/35 bg-red-500/10 p-2.5 text-red-800"
              >
                <span className="inline-flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  سرگیجه، ضعف یا تهوع عادی نیست؛ در صورت احساس ناخوشی فستینگ را
                  متوقف کنید.
                </span>
                {state.activeSession && (
                  <button
                    type="button"
                    onClick={() => setShowEndConfirm(true)}
                    className="rounded-lg bg-red-600 px-2.5 py-1 font-black text-white"
                  >
                    توقف فستینگ
                  </button>
                )}
              </div>
            )}

            {/* 6. Optional Note + Save */}
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={ciNote}
                onChange={(e) => setCiNote(e.target.value)}
                placeholder="یادداشت کوتاه اختیاری..."
                className="min-w-[160px] flex-1 rounded-xl border bg-white px-3 py-1.5 text-xs text-ink-1 focus:border-[#0D424D] focus:outline-none"
                style={{ borderColor: "var(--hairline-strong)" }}
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-[#FE8B03] px-3.5 py-1.5 font-black text-white hover:bg-[#E07A00]"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{editingCheckInId ? "ذخیره" : "ثبت"}</span>
              </button>
            </div>
          </form>
        )}

      </div>

      {/* ── 3. FASTING PROGRESS REPORT («روند فستینگ شما») ───────────────── */}
      <FastingProgressChart
        history={state.history}
        selectedPlanHours={effectivePlan.fastHours}
        selectedPlanRatio={effectivePlan.ratio}
        onOpenHistory={() => setShowHistoryModal(true)}
      />

      {/* ── MODAL 1: COMPACT CUSTOM PLAN SETTINGS ─────────────────────────── */}
      {showCustomModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="تنظیمات برنامه‌ی سفارشی فستینگ"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={() => setShowCustomModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-[1.75rem] border p-5 shadow-2xl sm:p-6"
            style={{
              background: "var(--surface-card-solid)",
              borderColor: "var(--hairline-strong)",
            }}
          >
            <div className="flex items-center justify-between">
              <h4 className="font-persian text-base font-black text-ink-1">
                تنظیمات برنامه‌ی سفارشی
              </h4>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                aria-label="بستن تنظیمات"
                className="text-ink-3 hover:text-ink-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <label className="block space-y-1 font-bold text-ink-2">
                <div className="flex justify-between">
                  <span>مدت ناشتا: {faNum(state.schedule.customFastHours)} ساعت</span>
                  <span className="text-teal-brand">
                    پنجره غذا: {faNum(state.schedule.customEatHours)} ساعت
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={20}
                  value={state.schedule.customFastHours}
                  onChange={(e) => {
                    const fh = Number(e.target.value);
                    const eh = 24 - fh;
                    applyScheduleChange({
                      ...state.schedule,
                      planId: "custom",
                      customFastHours: fh,
                      customEatHours: eh,
                      endTime: addHoursToClock(state.schedule.startTime, fh),
                    });
                  }}
                  className="w-full accent-[#0D424D]"
                />
              </label>

              <label className="block space-y-1 font-bold text-ink-2">
                <span>ساعت شروع</span>
                <input
                  type="time"
                  value={state.schedule.startTime}
                  onChange={(e) =>
                    applyScheduleChange({
                      ...state.schedule,
                      startTime: e.target.value,
                      endTime: addHoursToClock(
                        e.target.value,
                        effectivePlan.fastHours
                      ),
                    })
                  }
                  className="w-full rounded-xl border px-3 py-2 font-black text-ink-1"
                  style={{
                    background: "var(--surface-page)",
                    borderColor: "var(--hairline-strong)",
                  }}
                />
              </label>

              <div>
                <div className="mb-1.5 font-bold text-ink-2">روزهای فعال هفته</div>
                <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
                  {PERSIAN_WEEKDAYS.map((day, idx) => {
                    const active = state.schedule.activeWeekdays.includes(idx);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => {
                          const nextDays = active
                            ? state.schedule.activeWeekdays.filter(
                                (d) => d !== idx
                              )
                            : [...state.schedule.activeWeekdays, idx].sort(
                                (a, b) => a - b
                              );
                          applyScheduleChange({
                            ...state.schedule,
                            activeWeekdays: nextDays,
                          });
                        }}
                        className={`rounded-lg py-1.5 text-[10px] font-extrabold transition ${
                          active
                            ? "bg-[#0D424D] text-white"
                            : "bg-ink-1/[0.05] text-ink-3"
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className="flex items-center justify-between rounded-xl border px-3 py-2.5"
                style={{ borderColor: "var(--hairline)" }}
              >
                <span className="font-bold text-ink-2">یادآور شروع و پایان فستینگ</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={reminderEnabled}
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      reminders: prev.reminders.map((r) => ({
                        ...r,
                        enabled: !reminderEnabled,
                      })),
                    }))
                  }
                  className={`rounded-full px-3 py-1 text-[11px] font-black transition ${
                    reminderEnabled
                      ? "bg-[#FE8B03] text-white"
                      : "bg-ink-1/[0.08] text-ink-3"
                  }`}
                >
                  {reminderEnabled ? "روشن" : "خاموش"}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowCustomModal(false)}
              className="w-full rounded-xl bg-[#0D424D] py-2.5 text-xs font-black text-white"
            >
              تأیید و بستن
            </button>
          </div>
        </div>
      )}

      {/* ── MODAL 2: COMPACT HISTORY LIST (LAST RECORDS) ──────────────────── */}
      {showHistoryModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="تاریخچه‌ی جلسات فستینگ"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={() => setShowHistoryModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-[1.75rem] border p-5 shadow-2xl sm:p-6"
            style={{
              background: "var(--surface-card-solid)",
              borderColor: "var(--hairline-strong)",
            }}
          >
            <div className="flex items-center justify-between">
              <h4 className="font-persian text-base font-black text-ink-1">
                تاریخچه‌ی فستینگ
              </h4>
              <div className="flex items-center gap-2">
                {state.history.length > 0 && (
                  <button
                    type="button"
                    data-clear-fasting-history
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        history: [],
                      }))
                    }
                    className="rounded-lg border border-ink-1/12 px-2 py-0.5 text-[10.5px] font-bold text-ink-3 hover:text-red-600"
                  >
                    پاک‌سازی سابقه
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowHistoryModal(false)}
                  aria-label="بستن تاریخچه"
                  className="text-ink-3 hover:text-ink-1"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {state.history.length === 0 ? (
              <p className="rounded-xl border border-dashed p-4 text-center text-xs text-ink-3" style={{ borderColor: "var(--hairline)" }}>
                تاریخچه‌ای ثبت نشده است. با شروع اولین جلسه، سوابق اینجا نمایش داده می‌شود.
              </p>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto text-xs">
                {state.history.slice(0, 8).map((rec) => (
                  <div
                    key={rec.id}
                    data-history-item={rec.id}
                    className="flex items-center justify-between rounded-xl border p-3"
                    style={{ borderColor: "var(--hairline)" }}
                  >
                    <div>
                      <div className="font-black text-ink-1">
                        الگوی {rec.planRatio} •{" "}
                        {formatHoursMinutesFa(rec.actualDurationMs)}
                      </div>
                      <div className="mt-0.5 text-[11px] text-ink-3">
                        {rec.jalaliDateStr} ({rec.startClock} تا {rec.endClock})
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                        rec.status === "completed"
                          ? "bg-[#0D424D]/12 text-[#0D424D]"
                          : "bg-[#FE8B03]/15 text-[#B45309]"
                      }`}
                    >
                      {rec.status === "completed" ? "تکمیل‌شده" : "پایان زودتر"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── MODAL 3: COMPACT END FAST CONFIRMATION ────────────────────────── */}
      {showEndConfirm && state.activeSession && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="تأیید پایان فستینگ"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={() => setShowEndConfirm(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-4 rounded-[1.75rem] border p-5 shadow-2xl"
            style={{
              background: "var(--surface-card-solid)",
              borderColor: "var(--hairline-strong)",
            }}
          >
            <h4 className="font-persian text-base font-black text-ink-1">
              آیا فستینگ فعلی را پایان می‌دهید؟
            </h4>
            <p className="text-xs leading-6 text-ink-2">
              مدت سپری‌شده ({formatHoursMinutesFa(timing.elapsedMs)}) در تاریخچه
              ثبت می‌شود.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowEndConfirm(false)}
                className="rounded-xl border px-3.5 py-2 text-xs font-bold text-ink-2"
                style={{ borderColor: "var(--hairline-strong)" }}
              >
                انصراف
              </button>
              <button
                type="button"
                data-confirm-end-fast
                onClick={handleConfirmEndFast}
                className="rounded-xl bg-[#0D424D] px-4 py-2 text-xs font-black text-white"
              >
                پایان و ثبت
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
