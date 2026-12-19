"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Droplets,
  Edit3,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { ClickSpark } from "../../../components/reactbits/ClickSpark";
import { CountUp } from "../../../components/reactbits/CountUp";
import { faNum } from "../../../lib/format";
import { DailyWaterPitcher } from "./DailyWaterPitcher";
import { DropletBurst } from "./WaterDropletAnimation";
import { WaterGlass } from "./WaterGlass";
import { WaterWeeklyChart } from "./WaterWeeklyChart";
import {
  INITIAL_WATER_GLASSES,
  WATER_CONTAINER_PRESETS,
  WATER_DAILY_GOAL_ML,
  WATER_GLASS_CAPACITY_ML,
  WATER_GLASS_COUNT,
  WATER_STEP_ML,
  WaterHistoryEntry,
  WaterIntakeLog,
  WaterUnit,
  clampGlassMl,
  clampWaterGoalMl,
  distributeMlToGlasses,
  formatCurrentClock24,
  loadPersistedWaterState,
  readStoredBodyWeightKg,
  savePersistedWaterState,
} from "./waterState";

const GOAL_PRESETS = [1500, 2000, 2500, 3000] as const;

/**
 * Complete Water Tracking Board (`#spread-water`):
 * - Preserves all 8 delicate transparent drinking glasses, top-down pour, surface ripples,
 *   pitcher droplets, and 100%-goal cascading overflow animation
 * - Adds editable daily goal (+ scientific 35 ml/kg button), unit toggle (لیوان / ml),
 *   quick container presets + custom ml entry, editable/deletable today logs, and real 7-day trend SVG chart
 */
export const WaterTrackerBoard: React.FC = () => {
  const [glasses, setGlasses] = useState<number[]>(INITIAL_WATER_GLASSES);
  const [extraMl, setExtraMl] = useState<number>(0);
  const [goalMl, setGoalMl] = useState<number>(WATER_DAILY_GOAL_ML);
  const [unit, setUnit] = useState<WaterUnit>("glass");
  const [logs, setLogs] = useState<WaterIntakeLog[]>([]);
  const [celebratedThisCycle, setCelebratedThisCycle] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [showCompletionBanner, setShowCompletionBanner] = useState(false);
  const [bursts, setBursts] = useState<DropletBurst[]>([]);
  const [pitcherRippling, setPitcherRippling] = useState(false);
  const [history, setHistory] = useState<WaterHistoryEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Interactive Controls UI State
  const [showGoalEditor, setShowGoalEditor] = useState(false);
  const [goalInput, setGoalInput] = useState<string>("2000");
  const [customMlInput, setCustomMlInput] = useState<string>("200");
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [editingLogAmount, setEditingLogAmount] = useState<string>("");

  const burstIdRef = useRef(1);
  const totalMlRef = useRef(
    INITIAL_WATER_GLASSES.reduce((a, b) => a + b, 0)
  );
  const prevGoalReachedRef = useRef(false);
  const celebratedRef = useRef(false);
  const overflowStartTimerRef = useRef<number | null>(null);
  const overflowEndTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const saved = loadPersistedWaterState();
    const savedTotal =
      saved.glasses.reduce((a, b) => a + b, 0) + saved.extraMl;
    const reachedGoal = savedTotal >= saved.goalMl;

    setGlasses(saved.glasses);
    setExtraMl(saved.extraMl);
    totalMlRef.current = savedTotal;
    setGoalMl(saved.goalMl);
    setGoalInput(String(saved.goalMl));
    setUnit(saved.unit);
    setLogs(saved.logs);
    setCelebratedThisCycle(saved.celebratedToday);
    setHistory(saved.history);
    celebratedRef.current = saved.celebratedToday;
    prevGoalReachedRef.current = reachedGoal;
    if (reachedGoal) {
      setShowCompletionBanner(true);
    }
    setHydrated(true);

    return () => {
      if (overflowStartTimerRef.current) {
        window.clearTimeout(overflowStartTimerRef.current);
      }
      if (overflowEndTimerRef.current) {
        window.clearTimeout(overflowEndTimerRef.current);
      }
    };
  }, []);

  const totalMl = useMemo(() => {
    const sum = glasses.reduce((s, ml) => s + ml, 0) + extraMl;
    totalMlRef.current = sum;
    return sum;
  }, [extraMl, glasses]);

  const remainingMl = Math.max(0, goalMl - totalMl);
  const progressPct = Math.min(100, Math.round((totalMl / Math.max(1, goalMl)) * 100));
  const goalReached = totalMl >= goalMl;

  // Persist daily water state + recorded history + dispatch live points update
  useEffect(() => {
    if (!hydrated) return;
    const nextHistory = savePersistedWaterState({
      glasses,
      extraMl,
      goalMl,
      unit,
      logs,
      celebratedToday: celebratedThisCycle,
    });
    setHistory(nextHistory);
  }, [celebratedThisCycle, extraMl, glasses, goalMl, hydrated, logs, unit]);

  // Trigger Pitcher Overflow Celebration ONLY on transition into goal completion
  useEffect(() => {
    if (!hydrated) return;

    if (goalReached && !prevGoalReachedRef.current && !celebratedRef.current) {
      prevGoalReachedRef.current = true;
      celebratedRef.current = true;
      setCelebratedThisCycle(true);

      if (overflowStartTimerRef.current) {
        window.clearTimeout(overflowStartTimerRef.current);
      }
      if (overflowEndTimerRef.current) {
        window.clearTimeout(overflowEndTimerRef.current);
      }

      overflowStartTimerRef.current = window.setTimeout(() => {
        setIsOverflowing(true);
        setShowCompletionBanner(true);
        overflowEndTimerRef.current = window.setTimeout(() => {
          setIsOverflowing(false);
        }, 4400);
      }, 280);
    } else if (!goalReached && prevGoalReachedRef.current) {
      prevGoalReachedRef.current = false;
      celebratedRef.current = false;
      setCelebratedThisCycle(false);
      setIsOverflowing(false);
      setShowCompletionBanner(false);
      if (overflowStartTimerRef.current) {
        window.clearTimeout(overflowStartTimerRef.current);
      }
      if (overflowEndTimerRef.current) {
        window.clearTimeout(overflowEndTimerRef.current);
      }
    }
  }, [goalReached, hydrated]);

  const spawnPitcherDroplet = (glassIndex: number) => {
    const colFromRight = glassIndex % 4;
    const xPercent = Math.round(80 - colFromRight * 20);
    const id = burstIdRef.current++;
    setBursts((prev) => [...prev.slice(-4), { id, xPercent }]);
    setPitcherRippling(true);

    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 680);
    window.setTimeout(() => {
      setPitcherRippling(false);
    }, 700);
  };

  const handleAddGlass = (index: number) => {
    if (glasses[index] >= WATER_GLASS_CAPACITY_ML) return;
    totalMlRef.current = Math.min(10000, totalMlRef.current + WATER_STEP_ML);
    setGlasses((prev) =>
      prev.map((ml, i) =>
        i === index ? clampGlassMl(ml + WATER_STEP_ML) : ml
      )
    );
    setLogs((prev) => [
      {
        id: `log-${Date.now()}-${index}`,
        time: formatCurrentClock24(),
        amountMl: WATER_STEP_ML,
        containerLabel: `لیوان ${faNum(index + 1)}`,
      },
      ...prev,
    ]);
    spawnPitcherDroplet(index);
  };

  const handleRemoveGlass = (index: number) => {
    if (glasses[index] <= 0) return;
    const nextTotal = Math.max(0, totalMlRef.current - WATER_STEP_ML);
    totalMlRef.current = nextTotal;
    setGlasses((prev) =>
      prev.map((ml, i) =>
        i === index ? clampGlassMl(ml - WATER_STEP_ML) : ml
      )
    );
    setLogs((prev) => {
      const updated = prev.slice();
      if (updated.length > 0 && updated[0].amountMl > WATER_STEP_ML) {
        updated[0] = {
          ...updated[0],
          amountMl: updated[0].amountMl - WATER_STEP_ML,
        };
        return updated;
      }
      return updated.slice(1);
    });
    if (nextTotal <= WATER_DAILY_GOAL_ML) {
      setExtraMl(0);
    }
    setPitcherRippling(true);
    window.setTimeout(() => setPitcherRippling(false), 620);
  };

  const handleQuickAddAmount = (amountMl: number, labelFa: string) => {
    const safeAmount = Math.max(25, Math.min(2000, Math.round(amountMl)));
    const prevTotal = totalMlRef.current;
    const nextTotal = Math.min(10000, prevTotal + safeAmount);
    totalMlRef.current = nextTotal;
    const distributed = distributeMlToGlasses(nextTotal);
    setGlasses(distributed.glasses);
    setExtraMl(distributed.extraMl);
    setLogs((prev) => [
      {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: formatCurrentClock24(),
        amountMl: safeAmount,
        containerLabel: labelFa,
      },
      ...prev,
    ]);
    spawnPitcherDroplet(Math.min(7, Math.floor(prevTotal / WATER_GLASS_CAPACITY_ML)));
  };

  const handleEditLogSave = (logId: string) => {
    const nextAmount = Math.max(25, Math.min(2000, Math.round(Number(editingLogAmount) || 0)));
    const nextLogs = logs.map((l) =>
      l.id === logId ? { ...l, amountMl: nextAmount } : l
    );
    const nextTotal = nextLogs.reduce((sum, l) => sum + l.amountMl, 0);
    totalMlRef.current = nextTotal;
    const distributed = distributeMlToGlasses(nextTotal);
    setLogs(nextLogs);
    setGlasses(distributed.glasses);
    setExtraMl(distributed.extraMl);
    setEditingLogId(null);
    setPitcherRippling(true);
    window.setTimeout(() => setPitcherRippling(false), 620);
  };

  const handleDeleteLog = (logId: string) => {
    const nextLogs = logs.filter((l) => l.id !== logId);
    const nextTotal = nextLogs.reduce((sum, l) => sum + l.amountMl, 0);
    totalMlRef.current = nextTotal;
    const distributed = distributeMlToGlasses(nextTotal);
    setLogs(nextLogs);
    setGlasses(distributed.glasses);
    setExtraMl(distributed.extraMl);
    setPitcherRippling(true);
    window.setTimeout(() => setPitcherRippling(false), 620);
  };

  const handleResetToday = () => {
    totalMlRef.current = 0;
    setGlasses(Array(WATER_GLASS_COUNT).fill(0));
    setExtraMl(0);
    setLogs([]);
    setCelebratedThisCycle(false);
    celebratedRef.current = false;
    prevGoalReachedRef.current = false;
    setIsOverflowing(false);
    setShowCompletionBanner(false);
    if (overflowStartTimerRef.current) {
      window.clearTimeout(overflowStartTimerRef.current);
    }
    if (overflowEndTimerRef.current) {
      window.clearTimeout(overflowEndTimerRef.current);
    }
  };

  const applyScientificGoal = () => {
    const weight = readStoredBodyWeightKg();
    const rec = clampWaterGoalMl(Math.round((weight * 35) / 50) * 50);
    setGoalMl(rec);
    setGoalInput(String(rec));
  };

  const pointsLabel =
    totalMl >= goalMl
      ? "+۲۰ امتیاز کامل"
      : totalMl >= goalMl / 2
      ? "+۱۰ امتیاز نصف هدف"
      : "در انتظار نصف هدف برای ۱۰ امتیاز";

  return (
    <div
      className="relative flex h-full flex-col justify-between overflow-visible rounded-[1.75rem] border p-5 sm:p-6"
      style={{
        background: "rgba(27, 127, 168, 0.055)",
        borderColor: "rgba(27, 127, 168, 0.24)",
      }}
    >
      {/* ── Header & Unit / Goal / Reset Actions ── */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-macro-fat sm:text-sm">
          <Droplets className="h-4 w-4" />
          ردیاب هوشمند آب روزانه
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Unit switcher (لیوان / ml) */}
          <div className="inline-flex rounded-lg border border-[#1B7FA8]/25 bg-white/85 p-0.5 text-[10.5px] font-extrabold">
            <button
              type="button"
              data-water-unit="glass"
              onClick={() => setUnit("glass")}
              className={`rounded-md px-2 py-1 transition ${
                unit === "glass"
                  ? "bg-[#0D424D] text-white"
                  : "text-ink-2 hover:text-ink-1"
              }`}
            >
              لیوان
            </button>
            <button
              type="button"
              data-water-unit="ml"
              onClick={() => setUnit("ml")}
              className={`rounded-md px-2 py-1 transition ${
                unit === "ml"
                  ? "bg-[#0D424D] text-white"
                  : "text-ink-2 hover:text-ink-1"
              }`}
            >
              میلی‌لیتر
            </button>
          </div>

          <button
            type="button"
            data-water-goal-toggle="true"
            onClick={() => setShowGoalEditor((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#1B7FA8]/25 bg-white/85 px-2.5 py-1.5 text-[10.5px] font-bold text-[#0D424D] transition hover:bg-white"
          >
            <SlidersHorizontal className="h-3 w-3" />
            <span>هدف: {faNum(goalMl)} ml</span>
          </button>

          <button
            type="button"
            onClick={handleResetToday}
            aria-label="بازنشانی آب امروز"
            className="inline-flex items-center gap-1 rounded-lg border border-[#1B7FA8]/25 bg-white/85 px-2.5 py-1.5 text-[10.5px] font-bold text-[#0D424D] transition hover:bg-white"
          >
            <RotateCcw className="h-3 w-3" />
            <span>بازنشانی</span>
          </button>
        </div>
      </div>

      {/* ── Live Summary KPI Strip (Total, Remaining, Progress) ── */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-[#1B7FA8]/20 bg-white/80 px-3 py-2 text-center">
          <div className="text-[10px] font-bold text-ink-3">دریافتی امروز</div>
          <div
            data-water-total-readout
            className="mt-0.5 font-persian text-sm font-black tabular-nums text-[#0D424D] sm:text-base"
          >
            <CountUp end={totalMl} /> ml
          </div>
        </div>
        <div className="rounded-xl border border-[#1B7FA8]/20 bg-white/80 px-3 py-2 text-center">
          <div className="text-[10px] font-bold text-ink-3">باقی‌مانده تا هدف</div>
          <div
            data-water-remaining-readout
            className="mt-0.5 font-persian text-sm font-black tabular-nums text-[#1D1A18] sm:text-base"
          >
            {faNum(remainingMl)} ml
          </div>
        </div>
        <div className="rounded-xl border border-[#1B7FA8]/20 bg-white/80 px-3 py-2 text-center">
          <div className="text-[10px] font-bold text-ink-3">پیشرفت هدف</div>
          <div className="mt-0.5 font-persian text-sm font-black tabular-nums text-[#1B7FA8] sm:text-base">
            {faNum(progressPct)}٪
          </div>
        </div>
      </div>

      {/* ── Collapsible Daily Target Editor ── */}
      {showGoalEditor && (
        <div
          data-water-goal-editor="true"
          className="mt-3 space-y-2.5 rounded-2xl border border-[#1B7FA8]/30 bg-white/90 p-3.5 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-black text-[#0D424D]">
              تنظیم هدف آب روزانه (۱٬۰۰۰ تا ۴٬۵۰۰ ml)
            </span>
            <button
              type="button"
              onClick={applyScientificGoal}
              className="rounded-full bg-[#FE8B03]/15 px-3 py-1 text-[10.5px] font-black text-[#B45309] transition hover:bg-[#FE8B03] hover:text-white"
            >
              محاسبه علمی بر اساس وزن (۳۵ ml/kg)
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {GOAL_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setGoalMl(preset);
                  setGoalInput(String(preset));
                }}
                className={`rounded-full px-3 py-1 text-[11px] font-black tabular-nums transition ${
                  goalMl === preset
                    ? "bg-[#0D424D] text-white"
                    : "bg-[#FFF4E9] text-ink-2 hover:bg-[#1B7FA8]/15"
                }`}
              >
                {faNum(preset)} ml
              </button>
            ))}
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={1000}
                max={4500}
                step={50}
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                aria-label="هدف دلخواه به میلی‌لیتر"
                className="w-20 rounded-lg border border-[#1B7FA8]/30 bg-white px-2 py-1 text-center font-black tabular-nums text-[#1D1A18]"
              />
              <button
                type="button"
                data-water-goal-apply="true"
                onClick={() => {
                  const clamped = clampWaterGoalMl(Number(goalInput));
                  setGoalMl(clamped);
                  setGoalInput(String(clamped));
                  setShowGoalEditor(false);
                }}
                className="rounded-lg bg-[#1B7FA8] px-2.5 py-1 text-[11px] font-black text-white"
              >
                اعمال
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 8 Delicate, Realistic Transparent Drinking Glasses (Preserved) ── */}
      <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-2.5">
        {glasses.map((amountMl, idx) => (
          <WaterGlass
            key={idx}
            index={idx}
            amountMl={amountMl}
            onAdd={handleAddGlass}
            onRemove={handleRemoveGlass}
          />
        ))}
      </div>

      {/* ── Quick Containers & Custom ml Entry ── */}
      <ClickSpark sparkColor="#1B7FA8" sparkCount={8}>
        <div className="mt-3.5 rounded-2xl border border-[#1B7FA8]/20 bg-white/80 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-black text-[#0D424D]">
              افزودن سریع با ظرف یا مقدار دلخواه:
            </span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={25}
                max={2000}
                step={25}
                value={customMlInput}
                onChange={(e) => setCustomMlInput(e.target.value)}
                aria-label="مقدار آب دلخواه به میلی‌لیتر"
                className="w-16 rounded-lg border border-[#1B7FA8]/25 bg-white px-2 py-1 text-center text-[11px] font-black tabular-nums text-[#1D1A18]"
              />
              <button
                type="button"
                data-water-custom-add="true"
                onClick={() =>
                  handleQuickAddAmount(
                    Number(customMlInput) || 200,
                    "مقدار دلخواه"
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[#0D424D] px-2.5 py-1 text-[11px] font-black text-white transition hover:bg-[#1B7FA8]"
              >
                <Plus className="h-3 w-3" />
                <span>افزودن ml</span>
              </button>
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {WATER_CONTAINER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                data-water-preset={preset.id}
                onClick={() =>
                  handleQuickAddAmount(preset.amountMl, preset.labelFa)
                }
                className="flex items-center justify-between rounded-xl border border-[#1B7FA8]/20 bg-[#FFF4E9]/55 px-2.5 py-2 text-right text-[11px] font-bold text-[#1D1A18] transition hover:border-[#1B7FA8] hover:bg-white"
              >
                <span>{preset.labelFa}</span>
                <span className="font-black tabular-nums text-[#1B7FA8]">
                  +{faNum(preset.amountMl)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </ClickSpark>

      {/* ── Realistic Transparent Water Pitcher Below the 8 Glasses (Preserved) ── */}
      <div className="relative mt-4 overflow-visible">
        <DailyWaterPitcher
          totalMl={totalMl}
          goalMl={goalMl}
          unit={unit}
          bursts={bursts}
          rippling={pitcherRippling}
          overflowing={isOverflowing}
        />
      </div>

      {/* ── Inline Completion Message ── */}
      {showCompletionBanner && (
        <div
          role="status"
          data-water-completion="true"
          className="relative z-10 mt-3 rounded-xl border border-[#1B7FA8]/30 bg-white/90 px-3.5 py-2.5 text-center"
        >
          <div className="font-persian text-xs font-black text-[#0D424D] sm:text-sm">
            آفرین! هدف آب امروز شما تکمیل شد.
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-ink-2">
            امروز به اندازه کافی برای آبرسانی بدن خود وقت گذاشتید.
          </div>
        </div>
      )}

      {/* ── Today's Intake Log Records (Editable & Deletable) ── */}
      <div
        data-water-logs="true"
        className="relative z-10 mt-3.5 rounded-2xl border border-[#1B7FA8]/20 bg-white/80 p-3.5"
      >
        <div className="flex items-center justify-between text-xs font-black text-[#0D424D]">
          <span>ثبت‌های آب امروز ({faNum(logs.length)})</span>
          <span className="text-[10.5px] font-bold text-ink-3">
            امکان ویرایش یا حذف هر ثبت
          </span>
        </div>
        {logs.length === 0 ? (
          <p className="mt-2 text-[11px] text-ink-3">
            هنوز ثبتی برای امروز باقی نمانده است؛ از لیوان‌ها یا ظرف‌های بالا ثبت
            جدید انجام دهید.
          </p>
        ) : (
          <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto pr-0.5">
            {logs.map((entry) => {
              const isEditing = editingLogId === entry.id;
              return (
                <div
                  key={entry.id}
                  data-water-log-row="true"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF4E9]/65 px-3 py-2 text-[11px]"
                >
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-white px-2 py-0.5 font-bold tabular-nums text-ink-3">
                      {entry.time}
                    </span>
                    <span className="font-black text-[#1D1A18]">
                      {entry.containerLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isEditing ? (
                      <>
                        <input
                          type="number"
                          min={25}
                          max={2000}
                          value={editingLogAmount}
                          onChange={(e) => setEditingLogAmount(e.target.value)}
                          className="w-16 rounded-lg border border-[#1B7FA8]/40 bg-white px-1.5 py-0.5 text-center font-black tabular-nums text-[#1D1A18]"
                        />
                        <button
                          type="button"
                          onClick={() => handleEditLogSave(entry.id)}
                          aria-label="ذخیره ویرایش ثبت آب"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#0D424D] text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingLogId(null)}
                          aria-label="لغو ویرایش"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white text-ink-3"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="font-black tabular-nums text-[#0D424D]">
                          {faNum(entry.amountMl)} ml
                        </span>
                        <button
                          type="button"
                          data-water-log-edit={entry.id}
                          onClick={() => {
                            setEditingLogId(entry.id);
                            setEditingLogAmount(String(entry.amountMl));
                          }}
                          aria-label={`ویرایش ${entry.containerLabel}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-ink-3 hover:bg-white hover:text-[#1B7FA8]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          data-water-log-delete={entry.id}
                          onClick={() => handleDeleteLog(entry.id)}
                          aria-label={`حذف ${entry.containerLabel}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-ink-3 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Real 7-Day Trend SVG Chart ── */}
      <WaterWeeklyChart history={history} goalMl={goalMl} unit={unit} />

      {/* ── Lower Text Content (Intentionally Overlapped Briefly by Pitcher Overflow Cascade) ── */}
      <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-macro-fat">
        <span>هدف علمی پایه: ۳۵ میلی‌لیتر به ازای هر کیلوگرم وزن</span>
        <span
          className={
            totalMl >= goalMl ? "font-black text-[#FE8B03]" : ""
          }
        >
          {pointsLabel}
        </span>
      </div>
    </div>
  );
};
