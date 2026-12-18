"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Droplets, RotateCcw } from "lucide-react";
import { faNum } from "../../../lib/format";
import { JALALI_MONTHS, faPlainDigits, gregorianToJalali } from "../cycle/cycleCalculation";
import { DailyWaterPitcher } from "./DailyWaterPitcher";
import { DropletBurst } from "./WaterDropletAnimation";
import { WaterGlass } from "./WaterGlass";
import {
  INITIAL_WATER_GLASSES,
  WATER_DAILY_GOAL_ML,
  WATER_GLASS_CAPACITY_ML,
  WATER_GLASS_COUNT,
  WATER_STEP_ML,
  WaterHistoryEntry,
  clampGlassMl,
  loadPersistedWaterState,
  savePersistedWaterState,
} from "./waterState";

/**
 * Phase 1 Refined Water Tracking Board:
 * - 8 delicate, realistic transparent drinking glasses (250 ml each, independent state)
 * - Realistic top-down pouring animation + surface ripples on `+`, smooth reverse level on `−`
 * - Realistic transparent glass water pitcher below reflecting cumulative daily intake
 * - Expressive cascading overflow animation at 2,000 ml flowing downward IN FRONT OF lower content
 */
export const WaterTrackerBoard: React.FC = () => {
  const [glasses, setGlasses] = useState<number[]>(INITIAL_WATER_GLASSES);
  const [celebratedThisCycle, setCelebratedThisCycle] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [showCompletionBanner, setShowCompletionBanner] = useState(false);
  const [bursts, setBursts] = useState<DropletBurst[]>([]);
  const [pitcherRippling, setPitcherRippling] = useState(false);
  const [history, setHistory] = useState<WaterHistoryEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const burstIdRef = useRef(1);
  const prevAllFullRef = useRef(false);
  const celebratedRef = useRef(false);
  const overflowStartTimerRef = useRef<number | null>(null);
  const overflowEndTimerRef = useRef<number | null>(null);

  // Hydrate persisted daily state on client mount (resets cleanly on new day)
  useEffect(() => {
    const saved = loadPersistedWaterState();
    const savedAllFull = saved.glasses.every(
      (ml) => ml >= WATER_GLASS_CAPACITY_ML
    );
    setGlasses(saved.glasses);
    setCelebratedThisCycle(saved.celebratedToday);
    setHistory(saved.history);
    celebratedRef.current = saved.celebratedToday;
    prevAllFullRef.current = savedAllFull;
    if (savedAllFull) {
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

  const totalMl = useMemo(
    () => glasses.reduce((sum, ml) => sum + ml, 0),
    [glasses]
  );

  const allGlassesFull = useMemo(
    () => glasses.every((ml) => ml >= WATER_GLASS_CAPACITY_ML),
    [glasses]
  );

  // Persist daily water state + recorded history
  useEffect(() => {
    if (!hydrated) return;
    const nextHistory = savePersistedWaterState(glasses, celebratedThisCycle);
    setHistory(nextHistory);
  }, [celebratedThisCycle, glasses, hydrated]);

  // Trigger Pitcher Overflow Celebration ONLY on transition into 2,000 ml (all 8 full)
  useEffect(() => {
    if (!hydrated) return;

    if (allGlassesFull && !prevAllFullRef.current && !celebratedRef.current) {
      prevAllFullRef.current = true;
      celebratedRef.current = true;
      setCelebratedThisCycle(true);

      if (overflowStartTimerRef.current) {
        window.clearTimeout(overflowStartTimerRef.current);
      }
      if (overflowEndTimerRef.current) {
        window.clearTimeout(overflowEndTimerRef.current);
      }

      // Brief settle while pitcher reaches top rim, then cascade downward over lower text
      overflowStartTimerRef.current = window.setTimeout(() => {
        setIsOverflowing(true);
        setShowCompletionBanner(true);
        overflowEndTimerRef.current = window.setTimeout(() => {
          setIsOverflowing(false);
        }, 4400);
      }, 280);
    } else if (!allGlassesFull && prevAllFullRef.current) {
      prevAllFullRef.current = false;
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
  }, [allGlassesFull, hydrated]);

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
    // Check synchronously before React batches state update
    if (glasses[index] >= WATER_GLASS_CAPACITY_ML) return;
    setGlasses((prev) =>
      prev.map((ml, i) =>
        i === index ? clampGlassMl(ml + WATER_STEP_ML) : ml
      )
    );
    spawnPitcherDroplet(index);
  };

  const handleRemoveGlass = (index: number) => {
    if (glasses[index] <= 0) return;
    setGlasses((prev) =>
      prev.map((ml, i) =>
        i === index ? clampGlassMl(ml - WATER_STEP_ML) : ml
      )
    );
    setPitcherRippling(true);
    window.setTimeout(() => setPitcherRippling(false), 620);
  };

  const handleResetToday = () => {
    setGlasses(Array(WATER_GLASS_COUNT).fill(0));
    setCelebratedThisCycle(false);
    celebratedRef.current = false;
    prevAllFullRef.current = false;
    setIsOverflowing(false);
    setShowCompletionBanner(false);
    if (overflowStartTimerRef.current) {
      window.clearTimeout(overflowStartTimerRef.current);
    }
    if (overflowEndTimerRef.current) {
      window.clearTimeout(overflowEndTimerRef.current);
    }
  };

  const pointsLabel =
    totalMl >= WATER_DAILY_GOAL_ML
      ? "+۲۰ امتیاز کامل"
      : totalMl >= WATER_DAILY_GOAL_ML / 2
      ? "+۱۰ امتیاز نصف هدف"
      : "واحد لیوان یا ml";

  return (
    <div
      className="relative flex h-full flex-col justify-between overflow-visible rounded-[1.75rem] border p-5 sm:p-6"
      style={{
        background: "rgba(27, 127, 168, 0.055)",
        borderColor: "rgba(27, 127, 168, 0.24)",
      }}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-macro-fat">
          <Droplets className="h-4 w-4" />
          ردیاب آب روزانه (لیوان‌های ۲۵۰ میلی‌لیتری)
        </span>
        <div className="flex items-center gap-2">
          <span className="text-xs font-black tabular-nums text-ink-1">
            {faNum(totalMl)} از {faNum(WATER_DAILY_GOAL_ML)} میلی‌لیتر
          </span>
          <button
            type="button"
            onClick={handleResetToday}
            aria-label="بازنشانی آب امروز"
            className="inline-flex items-center gap-1 rounded-lg border border-[#1B7FA8]/25 bg-white/80 px-2 py-1 text-[10px] font-bold text-[#0D424D] transition hover:bg-white"
          >
            <RotateCcw className="h-3 w-3" />
            <span>بازنشانی</span>
          </button>
        </div>
      </div>

      {/* 8 Delicate, Realistic Transparent Drinking Glasses */}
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

      {/* Realistic Transparent Water Pitcher Below the 8 Glasses */}
      <div className="relative mt-4 overflow-visible">
        <DailyWaterPitcher
          totalMl={totalMl}
          bursts={bursts}
          rippling={pitcherRippling}
          overflowing={isOverflowing}
        />
      </div>

      {/* Inline Completion Message (Visible Underneath Cascade & Settling Cleanly) */}
      {showCompletionBanner && (
        <div
          role="status"
          data-water-completion="true"
          className="relative z-10 mt-3 rounded-xl border border-[#1B7FA8]/30 bg-white/85 px-3.5 py-2.5 text-center"
        >
          <div className="font-persian text-xs font-black text-[#0D424D] sm:text-sm">
            آفرین! هدف آب امروز شما تکمیل شد.
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-ink-2">
            امروز به اندازه کافی برای آبرسانی بدن خود وقت گذاشتید.
          </div>
        </div>
      )}

      {/* Real Recorded Daily Water History Strip */}
      {history.length > 0 && (
        <div
          data-water-history-strip="true"
          className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1B7FA8]/20 bg-white/75 px-3 py-2 text-[10.5px]"
        >
          <span className="font-black text-[#0D424D]">سابقه روزهای ثبت‌شده:</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {history.slice(0, 4).map((entry) => {
              const [y, m, d] = entry.dayKey.split("-").map(Number);
              const j = gregorianToJalali(new Date(y, (m || 1) - 1, d || 1, 12, 0, 0));
              return (
                <span
                  key={entry.dayKey}
                  className="rounded-full bg-[#1B7FA8]/10 px-2.5 py-0.5 font-extrabold text-[#0D424D] tabular-nums"
                >
                  {faPlainDigits(j.day)} {JALALI_MONTHS[j.month - 1]}: {faNum(entry.totalMl)} ml
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Lower Text Content (Intentionally Overlapped Briefly by Pitcher Overflow Cascade) */}
      <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-macro-fat">
        <span>هدف علمی: ۳۵ میلی‌لیتر به ازای هر کیلوگرم</span>
        <span
          className={
            totalMl >= WATER_DAILY_GOAL_ML ? "font-black text-[#FE8B03]" : ""
          }
        >
          {pointsLabel}
        </span>
      </div>
    </div>
  );
};
