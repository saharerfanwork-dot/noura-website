"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";
import { faNum } from "../../../lib/format";
import { FoodCatalogItem } from "./foodData";

interface UnitQuantityPickerProps {
  food: FoodCatalogItem;
  selectedUnitFa: string;
  count: number;
  manualGrams: number | null;
  onSelectUnit: (unitFa: string, defaultCount: number, grams: number) => void;
  onChangeCount: (nextCount: number, grams: number) => void;
  onChangeManualGrams: (grams: number) => void;
}

/**
 * Dynamic food-specific household unit & quantity selector.
 * Completely replaces the generic horizontal slider and removes all `×1.5` / `×2`
 * multiplication notation in favor of natural Persian unit descriptions.
 */
export const UnitQuantityPicker: React.FC<UnitQuantityPickerProps> = ({
  food,
  selectedUnitFa,
  count,
  manualGrams,
  onSelectUnit,
  onChangeCount,
  onChangeManualGrams,
}) => {
  const isGramMode = selectedUnitFa === "گرم";
  const activeUnit =
    food.units.find((u) => u.unitFa === selectedUnitFa) ?? food.units[0];

  const currentGrams = isGramMode
    ? manualGrams ?? 100
    : Math.round(count * activeUnit.gramsPerUnit);

  const step = activeUnit.gramsPerUnit >= 80 ? 0.5 : 1;
  const minCount = activeUnit.gramsPerUnit >= 80 ? 0.5 : 1;

  return (
    <div className="space-y-3">
      {/* 1. Food-specific Unit Chips */}
      <div>
        <div className="mb-1.5 text-[11px] font-extrabold text-ink-3">
          واحد اندازه‌گیری مناسب برای «{food.nameFa}»:
        </div>
        <div className="flex flex-wrap gap-1.5">
          {food.units.map((u) => {
            const active = selectedUnitFa === u.unitFa;
            const defaultCount = u.quickCounts[0] ?? 1;
            return (
              <button
                key={u.unitFa}
                type="button"
                onClick={() =>
                  onSelectUnit(
                    u.unitFa,
                    defaultCount,
                    Math.round(defaultCount * u.gramsPerUnit)
                  )
                }
                className={`rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition ${
                  active
                    ? "border-[#0D424D] bg-[#0D424D] text-white"
                    : "border-transparent bg-ink-1/[0.06] text-ink-2 hover:bg-ink-1/[0.1]"
                }`}
              >
                {u.unitFa}
              </button>
            );
          })}

          {food.supportsManualGrams && (
            <button
              type="button"
              onClick={() => onSelectUnit("گرم", 1, currentGrams)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition ${
                isGramMode
                  ? "border-[#0D424D] bg-[#0D424D] text-white"
                  : "border-transparent bg-ink-1/[0.06] text-ink-2 hover:bg-ink-1/[0.1]"
              }`}
            >
              گرم (دستی)
            </button>
          )}
        </div>
      </div>

      {/* 2. Quick Natural Persian Quantities OR Manual Gram Input */}
      {isGramMode ? (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5"
          style={{
            background: "var(--surface-inset)",
            borderColor: "var(--hairline)",
          }}
        >
          <span className="text-xs font-bold text-ink-2">مقدار دقیق به گرم:</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeManualGrams(Math.max(10, currentGrams - 25))}
              aria-label="کاهش ۲۵ گرم"
              className="flex h-8 w-8 items-center justify-center rounded-full border bg-white/80 text-ink-1 dark:bg-black/30"
              style={{ borderColor: "var(--hairline-strong)" }}
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <input
              type="number"
              min={1}
              max={2000}
              value={currentGrams}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (Number.isFinite(v) && v > 0) onChangeManualGrams(Math.min(2000, v));
              }}
              aria-label="مقدار به گرم"
              className="w-20 rounded-xl border bg-white/90 px-2.5 py-1.5 text-center text-xs font-black tabular-nums text-ink-1 outline-none focus:border-[#FE8B03] dark:bg-black/40"
              style={{ borderColor: "var(--hairline-strong)" }}
            />
            <span className="text-xs font-bold text-ink-3">گرم</span>
            <button
              type="button"
              onClick={() => onChangeManualGrams(Math.min(2000, currentGrams + 25))}
              aria-label="افزایش ۲۵ گرم"
              className="flex h-8 w-8 items-center justify-center rounded-full border bg-white/80 text-ink-1 dark:bg-black/30"
              style={{ borderColor: "var(--hairline-strong)" }}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5"
          style={{
            background: "var(--surface-inset)",
            borderColor: "var(--hairline)",
          }}
        >
          {/* Quick Persian Unit Chips (e.g. ۱ کفگیر، ۲ کفگیر) */}
          <div className="flex flex-wrap gap-1.5">
            {activeUnit.quickCounts.map((q) => {
              const selected = count === q;
              return (
                <button
                  key={q}
                  type="button"
                  onClick={() =>
                    onChangeCount(q, Math.round(q * activeUnit.gramsPerUnit))
                  }
                  className={`rounded-full px-3 py-1.5 text-xs font-extrabold transition ${
                    selected
                      ? "bg-[#FE8B03] text-[#1D1A18] shadow-sm"
                      : "bg-white/75 text-ink-2 hover:bg-white dark:bg-black/25 dark:hover:bg-black/40"
                  }`}
                >
                  {faNum(q)} {activeUnit.unitFa}
                </button>
              );
            })}
          </div>

          {/* Fine Stepper in the Selected Unit */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = Math.max(minCount, Number((count - step).toFixed(1)));
                onChangeCount(next, Math.round(next * activeUnit.gramsPerUnit));
              }}
              aria-label={`کاهش ${activeUnit.unitFa}`}
              className="flex h-8 w-8 items-center justify-center rounded-full border bg-white/85 text-ink-1 transition hover:border-[#FE8B03] dark:bg-black/30"
              style={{ borderColor: "var(--hairline-strong)" }}
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[5.5rem] text-center text-xs font-black text-ink-1">
              {faNum(count)} {activeUnit.unitFa}
            </span>
            <button
              type="button"
              onClick={() => {
                const next = Math.min(20, Number((count + step).toFixed(1)));
                onChangeCount(next, Math.round(next * activeUnit.gramsPerUnit));
              }}
              aria-label={`افزایش ${activeUnit.unitFa}`}
              className="flex h-8 w-8 items-center justify-center rounded-full border bg-white/85 text-ink-1 transition hover:border-[#FE8B03] dark:bg-black/30"
              style={{ borderColor: "var(--hairline-strong)" }}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="text-[11px] font-bold text-ink-3">
        وزن محاسبه‌شده از جدول نورا: {faNum(currentGrams)} گرم
      </div>
    </div>
  );
};
