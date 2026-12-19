"use client";

import React, { useMemo, useState } from "react";
import { Check, Minus, Plus, ShieldCheck, Trash2, X } from "lucide-react";
import { faNum } from "../../../lib/format";
import {
  JALALI_MONTHS,
  addDaysToKey,
  formatJalaliFull,
  fromJalali,
  jalaliMonthLength,
  localDateKey,
  parseDateKey,
  toJalali,
} from "../wellness/jalaliCalendar";
import {
  CYCLE_CATEGORIES,
  CYCLE_CATEGORY_MAP,
  CycleCategoryId,
  CycleDocument,
  CycleJournalEntry,
  EMPTY_ENTRY,
  FLOW_NAMES,
  FLOW_ORDER,
  FlowLevel,
  JournalPeriod,
  LHResult,
} from "./cycleStore";

/** Compact Persian Jalali date selector bounded at `maxDateKey`. */
export const JalaliKeySelect: React.FC<{
  label: string;
  valueKey: string;
  onChangeKey: (key: string) => void;
  testIdPrefix?: string;
}> = ({ label, valueKey, onChangeKey, testIdPrefix }) => {
  const jalali = useMemo(() => {
    const dt = parseDateKey(valueKey) ?? new Date();
    return toJalali(dt);
  }, [valueKey]);

  const maxDay = jalaliMonthLength(jalali.year, jalali.month);
  const update = (y: number, m: number, d: number) => {
    const clampedDay = Math.min(d, jalaliMonthLength(y, m));
    onChangeKey(localDateKey(fromJalali(y, m, clampedDay)));
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs font-extrabold text-ink-2">
        <span>{label}</span>
        <span className="font-persian text-[11px] font-bold text-[#9C3058]">
          {formatJalaliFull(valueKey)}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <select
          aria-label={`${label} - روز`}
          data-testid={testIdPrefix ? `${testIdPrefix}-day` : undefined}
          value={jalali.day}
          onChange={(e) => update(jalali.year, jalali.month, Number(e.target.value))}
          className="rounded-xl border px-2.5 py-2 font-persian text-xs font-bold text-ink-1 focus:border-[#B83B68] focus:outline-none"
          style={{
            background: "var(--surface-page)",
            borderColor: "var(--hairline-strong)",
          }}
        >
          {Array.from({ length: maxDay }, (_, i) => i + 1).map((d) => (
            <option key={d} value={d}>
              {faNum(d)}
            </option>
          ))}
        </select>

        <select
          aria-label={`${label} - ماه`}
          data-testid={testIdPrefix ? `${testIdPrefix}-month` : undefined}
          value={jalali.month}
          onChange={(e) => update(jalali.year, Number(e.target.value), jalali.day)}
          className="rounded-xl border px-2.5 py-2 font-persian text-xs font-bold text-ink-1 focus:border-[#B83B68] focus:outline-none"
          style={{
            background: "var(--surface-page)",
            borderColor: "var(--hairline-strong)",
          }}
        >
          {JALALI_MONTHS.map((name, idx) => (
            <option key={name} value={idx + 1}>
              {name}
            </option>
          ))}
        </select>

        <select
          aria-label={`${label} - سال`}
          data-testid={testIdPrefix ? `${testIdPrefix}-year` : undefined}
          value={jalali.year}
          onChange={(e) => update(Number(e.target.value), jalali.month, jalali.day)}
          className="rounded-xl border px-2.5 py-2 font-persian text-xs font-bold text-ink-1 focus:border-[#B83B68] focus:outline-none"
          style={{
            background: "var(--surface-page)",
            borderColor: "var(--hairline-strong)",
          }}
        >
          {[1403, 1404, 1405, 1406].map((y) => (
            <option key={y} value={y}>
              {faNum(y)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

// ── Period Start/End Modal ───────────────────────────────────────────────────

interface CyclePeriodModalProps {
  initialKey: string;
  editingPeriod: JournalPeriod | null;
  initiallyExcluded: boolean;
  onClose: () => void;
  onSave: (params: {
    start: string;
    end: string | null;
    replaces: string | null;
    excluded: boolean;
  }) => string | null;
  onDelete?: (start: string) => void;
}

export const CyclePeriodModal: React.FC<CyclePeriodModalProps> = ({
  initialKey,
  editingPeriod,
  initiallyExcluded,
  onClose,
  onSave,
  onDelete,
}) => {
  const [startKey, setStartKey] = useState(editingPeriod?.start ?? initialKey);
  const [ongoing, setOngoing] = useState(editingPeriod ? editingPeriod.end === null : true);
  const [endKey, setEndKey] = useState(
    editingPeriod?.end ?? editingPeriod?.start ?? initialKey
  );
  const [endTouched, setEndTouched] = useState(Boolean(editingPeriod?.end));
  const [excluded, setExcluded] = useState(initiallyExcluded);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onSave({
      start: startKey,
      end: ongoing ? null : endKey,
      replaces: editingPeriod?.start ?? null,
      excluded,
    });
    if (err) {
      setError(err);
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={editingPeriod ? "ویرایش قاعدگی" : "ثبت قاعدگی"}
      data-cycle-period-modal="true"
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[1.75rem] border p-5 sm:p-6"
        style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
      >
        <div className="mb-4 flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--hairline)" }}>
          <h4 className="font-persian text-base font-black text-ink-1">
            {editingPeriod ? "ویرایش بازه‌ی قاعدگی" : "ثبت یا افزودن قاعدگی"}
          </h4>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border text-ink-2 hover:bg-black/[0.04]"
            style={{ borderColor: "var(--hairline-strong)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <JalaliKeySelect
            label="روز شروع قاعدگی"
            valueKey={startKey}
            onChangeKey={(k) => {
              setStartKey(k);
              if (!endTouched || endKey < k) {
                const candidate = addDaysToKey(k, 4);
                setEndKey(candidate <= initialKey ? candidate : k);
              }
              setError(null);
            }}
            testIdPrefix="period-start"
          />

          <label className="flex cursor-pointer items-center justify-between rounded-2xl border px-3.5 py-2.5" style={{ borderColor: "var(--hairline-strong)" }}>
            <span className="font-persian text-xs font-extrabold text-ink-1">
              پایان قاعدگی هنوز ثبت نشده است (جاری)
            </span>
            <input
              type="checkbox"
              checked={ongoing}
              onChange={(e) => {
                setOngoing(e.target.checked);
                setError(null);
              }}
              className="h-4 w-4 accent-[#B83B68]"
            />
          </label>

          {!ongoing && (
            <JalaliKeySelect
              label="آخرین روز قاعدگی"
              valueKey={endKey}
              onChangeKey={(k) => {
                setEndKey(k);
                setEndTouched(true);
                setError(null);
              }}
              testIdPrefix="period-end"
            />
          )}

          <label className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border px-3.5 py-2.5" style={{ borderColor: "var(--hairline-strong)" }}>
            <div>
              <span className="block font-persian text-xs font-extrabold text-ink-1">
                کنار گذاشتن از محاسبه‌ی میانگین
              </span>
              <span className="font-persian text-[11px] text-ink-3">
                ثبت‌ها حفظ می‌شوند؛ این دوره روی پیش‌بینی و میانگین چرخه اثر نمی‌گذارد.
              </span>
            </div>
            <input
              type="checkbox"
              checked={excluded}
              onChange={(e) => setExcluded(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#B83B68]"
            />
          </label>

          {error && (
            <p className="rounded-xl bg-[#B83B68]/10 px-3 py-2 font-persian text-xs font-bold text-[#9C3058]">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            {editingPeriod && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(editingPeriod.start);
                  onClose();
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#B9382C]/35 px-3.5 py-2 font-persian text-xs font-extrabold text-[#B9382C] hover:bg-[#B9382C]/5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>حذف بازه</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-4 py-2 font-persian text-xs font-bold text-ink-3 hover:text-ink-1"
              >
                انصراف
              </button>
              <button
                type="submit"
                data-cycle-period-save="true"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#B83B68] px-5 py-2 font-persian text-xs font-black text-white"
              >
                <Check className="h-3.5 w-3.5" />
                <span>ذخیره‌ی بازه</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Daily Journal & All 10 Symptom Categories Editor Modal ──────────────────

function parsePersianFloat(raw: string): number | null {
  let s = raw.trim().replace(/٫/g, ".").replace(/,/g, ".");
  const fa = "۰۱۲۳۴۵۶۷۸۹";
  const ar = "٠١٢٣٤٥٦٧٨٩";
  for (let i = 0; i < 10; i++) {
    s = s.replaceAll(fa[i], String(i)).replaceAll(ar[i], String(i));
  }
  const n = Number(s);
  return s.length > 0 && Number.isFinite(n) ? n : null;
}

interface CycleEntryModalProps {
  dateKey: string;
  initialEntry: CycleJournalEntry;
  activeCategories: CycleCategoryId[];
  onClose: () => void;
  onSave: (dateKey: string, entry: CycleJournalEntry) => string | null;
}

export const CycleEntryModal: React.FC<CycleEntryModalProps> = ({
  dateKey,
  initialEntry,
  activeCategories,
  onClose,
  onSave,
}) => {
  const [flow, setFlow] = useState<FlowLevel | undefined>(initialEntry.flow);
  const [categories, setCategories] = useState<
    Partial<Record<CycleCategoryId, string[]>>
  >(() => {
    const clone: Partial<Record<CycleCategoryId, string[]>> = {};
    for (const [k, v] of Object.entries(initialEntry.categories)) {
      if (v) clone[k as CycleCategoryId] = [...v];
    }
    return clone;
  });
  const [tempInput, setTempInput] = useState(
    initialEntry.temperature != null ? String(initialEntry.temperature) : ""
  );
  const [lh, setLh] = useState<LHResult | undefined>(initialEntry.lh);
  const [note, setNote] = useState(initialEntry.note);
  const [clearedNote, setClearedNote] = useState<{ cat: CycleCategoryId; msg: string } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const toggleOption = (catId: CycleCategoryId, optKey: string) => {
    const def = CYCLE_CATEGORY_MAP[catId];
    setCategories((prev) => {
      const current = [...(prev[catId] ?? [])];
      setClearedNote(null);
      if (current.includes(optKey)) {
        const nextList = current.filter((x) => x !== optKey);
        return { ...prev, [catId]: nextList };
      }
      if (optKey === "none") {
        if (current.length > 0) {
          setClearedNote({
            cat: catId,
            msg: `«${def.options.none}» انتخاب شد؛ سایر گزینه‌های «${def.label}» برداشته شدند.`,
          });
        }
        return { ...prev, [catId]: ["none"] };
      }
      const withoutNone = current.filter((x) => x !== "none");
      if (withoutNone.length !== current.length && def.options.none) {
        setClearedNote({
          cat: catId,
          msg: `«${def.options.none}» برداشته شد چون «${def.options[optKey]}» را انتخاب کردید.`,
        });
      }
      return { ...prev, [catId]: [...withoutNone, optKey] };
    });
  };

  const handleClearDay = () => {
    setFlow(undefined);
    setCategories({});
    setTempInput("");
    setLh(undefined);
    setNote("");
    setClearedNote(null);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let parsedTemp: number | undefined;
    if (tempInput.trim()) {
      const n = parsePersianFloat(tempInput);
      if (n === null) {
        setError("دمای پایه را به‌صورت عدد معتبر (مثلاً ۳۶.۵) وارد کنید.");
        return;
      }
      parsedTemp = n;
    }

    const cleanedCats: Partial<Record<CycleCategoryId, string[]>> = {};
    for (const [k, v] of Object.entries(categories)) {
      if (v && v.length > 0) cleanedCats[k as CycleCategoryId] = v;
    }

    const err = onSave(dateKey, {
      flow,
      categories: cleanedCats,
      note,
      temperature: parsedTemp,
      lh,
    });
    if (err) {
      setError(err);
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="ثبت تجربه‌های روزانه"
      data-cycle-entry-modal="true"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[1.75rem] border"
        style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-4 sm:px-6"
          style={{ borderColor: "var(--hairline)" }}
        >
          <div>
            <h4 className="font-persian text-base font-black text-ink-1">
              ثبت تجربه‌ها و علائم روزانه
            </h4>
            <span className="font-persian text-xs font-bold text-[#9C3058]">
              {formatJalaliFull(dateKey)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border text-ink-2 hover:bg-black/[0.04]"
            style={{ borderColor: "var(--hairline-strong)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* Flow Intensity */}
          <div className="space-y-2">
            <span className="block font-persian text-xs font-black text-ink-1">خون‌ریزی</span>
            <div className="flex flex-wrap gap-2">
              {FLOW_ORDER.map((fl) => {
                const active = flow === fl;
                return (
                  <button
                    key={fl}
                    type="button"
                    data-cycle-flow-opt={fl}
                    onClick={() => setFlow(active ? undefined : fl)}
                    className="rounded-full border px-3.5 py-1.5 font-persian text-xs font-extrabold transition-colors"
                    style={{
                      background: active ? "#B83B68" : "var(--surface-card, #FFF8F0)",
                      borderColor: active ? "#B83B68" : "var(--hairline-strong)",
                      color: active ? "#FFFFFF" : "var(--ink-1)",
                    }}
                  >
                    {FLOW_NAMES[fl]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* All Enabled Symptom Categories from cycle_journal.dart */}
          {activeCategories.map((catId) => {
            const def = CYCLE_CATEGORY_MAP[catId];
            if (!def) return null;
            const chosen = categories[catId] ?? [];
            return (
              <div key={catId} className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-persian text-xs font-black text-ink-1">
                    {def.label}
                  </span>
                  {clearedNote?.cat === catId && (
                    <span className="font-persian text-[11px] font-bold text-[#9C3058]">
                      {clearedNote.msg}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(def.options).map(([optKey, label]) => {
                    const active = chosen.includes(optKey);
                    return (
                      <button
                        key={optKey}
                        type="button"
                        data-cycle-symptom-opt={`${catId}:${optKey}`}
                        onClick={() => toggleOption(catId, optKey)}
                        className="rounded-full border px-3 py-1.5 font-persian text-xs font-bold transition-colors"
                        style={{
                          background: active ? "#B83B68" : "var(--surface-card, #FFF8F0)",
                          borderColor: active ? "#B83B68" : "var(--hairline-strong)",
                          color: active ? "#FFFFFF" : "var(--ink-2)",
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Optional BBT & LH Measurements */}
          <div
            className="grid grid-cols-1 gap-4 rounded-2xl border p-4 sm:grid-cols-2"
            style={{ background: "var(--surface-card, #FFF8F0)", borderColor: "var(--hairline)" }}
          >
            <div className="space-y-1.5">
              <label
                htmlFor="cycle-bbt-input"
                className="block font-persian text-xs font-black text-ink-1"
              >
                دمای پایه بدن (°C، اختیاری)
              </label>
              <input
                id="cycle-bbt-input"
                type="text"
                inputMode="decimal"
                placeholder="مثلاً ۳۶.۶"
                value={tempInput}
                onChange={(e) => {
                  setTempInput(e.target.value);
                  setError(null);
                }}
                className="w-full rounded-xl border px-3 py-2 font-persian text-xs font-bold text-ink-1 focus:border-[#B83B68] focus:outline-none"
                style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
              />
            </div>

            <div className="space-y-1.5">
              <span className="block font-persian text-xs font-black text-ink-1">
                نتیجه‌ی آزمون LH (اختیاری)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["positive", "مثبت"],
                    ["negative", "منفی"],
                    ["unknown", "نامشخص"],
                  ] as [LHResult, string][]
                ).map(([val, lbl]) => {
                  const active = lh === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setLh(active ? undefined : val)}
                      className="rounded-full border px-3 py-1.5 font-persian text-xs font-bold"
                      style={{
                        background: active ? "#0D424D" : "var(--surface-page)",
                        borderColor: active ? "#0D424D" : "var(--hairline-strong)",
                        color: active ? "#FFFFFF" : "var(--ink-2)",
                      }}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Personal Note */}
          <div className="space-y-1.5">
            <label
              htmlFor="cycle-day-note"
              className="block font-persian text-xs font-black text-ink-1"
            >
              یادداشت شخصی (اختیاری)
            </label>
            <textarea
              id="cycle-day-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="توضیح یا نکته‌ی مرتبط با امروز..."
              className="w-full rounded-xl border px-3 py-2 font-persian text-xs font-medium text-ink-1 focus:border-[#B83B68] focus:outline-none"
              style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
            />
          </div>

          {error && (
            <p className="rounded-xl bg-[#B83B68]/10 px-3 py-2 font-persian text-xs font-bold text-[#9C3058]">
              {error}
            </p>
          )}

          {/* Footer Buttons */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-t pt-4"
            style={{ borderColor: "var(--hairline)" }}
          >
            <button
              type="button"
              onClick={handleClearDay}
              className="rounded-full px-3 py-1.5 font-persian text-xs font-bold text-ink-3 hover:text-[#B9382C]"
            >
              پاک کردن ثبت‌های این روز
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-4 py-2 font-persian text-xs font-bold text-ink-3 hover:text-ink-1"
              >
                انصراف
              </button>
              <button
                type="submit"
                data-cycle-entry-save="true"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#B83B68] px-5 py-2 font-persian text-xs font-black text-white"
              >
                <Check className="h-3.5 w-3.5" />
                <span>ذخیره‌ی تجربه‌ها</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Cycle Settings Panel (Mirroring `_more()` in `cycle_reference_page.dart`) ──

interface CycleSettingsPanelProps {
  doc: CycleDocument;
  onUpdateDoc: (next: CycleDocument) => void;
  onDeactivateAll: () => void;
}

export const CycleSettingsPanel: React.FC<CycleSettingsPanelProps> = ({
  doc,
  onUpdateDoc,
  onDeactivateAll,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);
  const p = doc.preferences;

  const updatePrefs = (patch: Partial<typeof p>) => {
    onUpdateDoc({
      ...doc,
      preferences: { ...p, ...patch },
    });
  };

  const toggleCategory = (id: CycleCategoryId) => {
    const exists = p.categories.includes(id);
    const next = exists
      ? p.categories.filter((c) => c !== id)
      : [...p.categories, id];
    if (next.length === 0) return; // keep at least one category visible
    updatePrefs({ categories: next });
  };

  return (
    <div className="space-y-5" data-cycle-tab-view="settings">
      {/* Predictions & Mode */}
      <div
        className="space-y-3 rounded-[1.75rem] border p-5 sm:p-6"
        style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
      >
        <h4 className="font-persian text-sm font-black text-ink-1 sm:text-base">
          شخصی‌سازی چرخه و پیش‌بینی‌ها
        </h4>

        <label className="flex cursor-pointer items-center justify-between gap-3 border-b pb-3" style={{ borderColor: "var(--hairline)" }}>
          <div>
            <span className="block font-persian text-xs font-extrabold text-ink-1">
              پیش‌بینی قاعدگی
            </span>
            <span className="font-persian text-[11px] text-ink-3">
              خاموش: فقط دفتر روزانه و تاریخچه نمایش داده می‌شود
            </span>
          </div>
          <input
            type="checkbox"
            checked={p.predictions}
            onChange={(e) => updatePrefs({ predictions: e.target.checked })}
            className="h-4 w-4 accent-[#B83B68]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-3 border-b pb-3" style={{ borderColor: "var(--hairline)" }}>
          <div>
            <span className="block font-persian text-xs font-extrabold text-ink-1">
              نمایش برآورد باروری
            </span>
            <span className="font-persian text-[11px] text-ink-3">
              فقط تخمین تقویمی است و برای پیشگیری از بارداری قابل اتکا نیست
            </span>
          </div>
          <input
            type="checkbox"
            checked={p.fertility}
            onChange={(e) => updatePrefs({ fertility: e.target.checked })}
            className="h-4 w-4 accent-[#B83B68]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-3">
          <div>
            <span className="block font-persian text-xs font-extrabold text-ink-1">
              استفاده از روش هورمونی
            </span>
            <span className="font-persian text-[11px] text-ink-3">
              در این حالت پیش‌بینی فاز و باروری نمایش داده نمی‌شود
            </span>
          </div>
          <input
            type="checkbox"
            checked={p.hormonal}
            onChange={(e) => updatePrefs({ hormonal: e.target.checked })}
            className="h-4 w-4 accent-[#B83B68]"
          />
        </label>
      </div>

      {/* Lengths & Manual Overrides */}
      <div
        className="space-y-4 rounded-[1.75rem] border p-5 sm:p-6"
        style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
      >
        <h4 className="font-persian text-sm font-black text-ink-1 sm:text-base">
          طول چرخه و قاعدگی
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-2xl border p-4" style={{ borderColor: "var(--hairline)" }}>
            <label className="flex cursor-pointer items-center justify-between gap-2">
              <span className="font-persian text-xs font-extrabold text-ink-1">
                طول چرخه به‌صورت دستی
              </span>
              <input
                type="checkbox"
                checked={p.manualCycle}
                onChange={(e) => updatePrefs({ manualCycle: e.target.checked })}
                className="h-4 w-4 accent-[#B83B68]"
              />
            </label>
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                aria-label="کاهش طول چرخه"
                onClick={() =>
                  onUpdateDoc({
                    ...doc,
                    cycleLen: Math.max(15, doc.cycleLen - 1),
                    preferences: { ...p, manualCycle: true },
                  })
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
                style={{ borderColor: "var(--hairline-strong)" }}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="font-persian text-sm font-black text-ink-1">
                {faNum(doc.cycleLen)} روز
              </span>
              <button
                type="button"
                aria-label="افزایش طول چرخه"
                onClick={() =>
                  onUpdateDoc({
                    ...doc,
                    cycleLen: Math.min(90, doc.cycleLen + 1),
                    preferences: { ...p, manualCycle: true },
                  })
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
                style={{ borderColor: "var(--hairline-strong)" }}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border p-4" style={{ borderColor: "var(--hairline)" }}>
            <label className="flex cursor-pointer items-center justify-between gap-2">
              <span className="font-persian text-xs font-extrabold text-ink-1">
                طول قاعدگی به‌صورت دستی
              </span>
              <input
                type="checkbox"
                checked={p.manualPeriod}
                onChange={(e) => updatePrefs({ manualPeriod: e.target.checked })}
                className="h-4 w-4 accent-[#B83B68]"
              />
            </label>
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                aria-label="کاهش طول قاعدگی"
                onClick={() =>
                  onUpdateDoc({
                    ...doc,
                    periodLen: Math.max(1, doc.periodLen - 1),
                    preferences: { ...p, manualPeriod: true },
                  })
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
                style={{ borderColor: "var(--hairline-strong)" }}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="font-persian text-sm font-black text-ink-1">
                {faNum(doc.periodLen)} روز
              </span>
              <button
                type="button"
                aria-label="افزایش طول قاعدگی"
                onClick={() =>
                  onUpdateDoc({
                    ...doc,
                    periodLen: Math.min(15, doc.periodLen + 1),
                    preferences: { ...p, manualPeriod: true },
                  })
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
                style={{ borderColor: "var(--hairline-strong)" }}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Active Daily Journal Categories */}
      <div
        className="space-y-3 rounded-[1.75rem] border p-5 sm:p-6"
        style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
      >
        <div>
          <h4 className="font-persian text-sm font-black text-ink-1 sm:text-base">
            دسته‌های فعال در دفتر روزانه
          </h4>
          <p className="font-persian text-[11px] text-ink-3">
            خاموش کردن یک دسته، ثبت‌های قبلی آن را حذف نمی‌کند.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {CYCLE_CATEGORIES.map((cat) => {
            const active = p.categories.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCategory(cat.id)}
                className="rounded-full border px-3.5 py-1.5 font-persian text-xs font-extrabold transition-colors"
                style={{
                  background: active ? "#0D424D" : "var(--surface-card, #FFF8F0)",
                  borderColor: active ? "#0D424D" : "var(--hairline-strong)",
                  color: active ? "#FFFFFF" : "var(--ink-2)",
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pause, Local Privacy & Clear All Data */}
      <div
        className="space-y-4 rounded-[1.75rem] border p-5 sm:p-6"
        style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
      >
        <label className="flex cursor-pointer items-center justify-between gap-3">
          <div>
            <span className="block font-persian text-xs font-extrabold text-ink-1">
              توقف موقت پیگیری
            </span>
            <span className="font-persian text-[11px] text-ink-3">
              ثبت‌های قبلی نگه داشته می‌شوند؛ پیش‌بینی و یادآوری موقتاً متوقف می‌شود.
            </span>
          </div>
          <input
            type="checkbox"
            checked={p.paused}
            onChange={(e) => updatePrefs({ paused: e.target.checked })}
            data-cycle-pause-toggle="true"
            className="h-4 w-4 accent-[#B83B68]"
          />
        </label>

        <div
          className="flex items-start gap-2.5 rounded-2xl p-3.5 font-persian text-xs font-semibold leading-relaxed text-ink-2"
          style={{ background: "rgba(13, 66, 77, 0.06)" }}
        >
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D424D]" />
          <span>
            همه‌ی داده‌های چرخه فقط روی مرورگر و دستگاه خودتان نگه‌داری می‌شوند، همگام‌سازی ابری نمی‌شوند و هرگز برای سرویس‌های هوش مصنوعی ارسال نمی‌گردند.
          </span>
        </div>

        {!confirmClear ? (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            data-cycle-clear-btn="true"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#B9382C]/35 px-4 py-2 font-persian text-xs font-extrabold text-[#B9382C] hover:bg-[#B9382C]/5"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>توقف پیگیری و حذف همه‌ی داده‌های چرخه</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B9382C]/35 bg-[#B9382C]/5 p-3.5">
            <span className="font-persian text-xs font-bold text-ink-1">
              همه‌ی تاریخ‌ها، تجربه‌ها و تنظیمات چرخه پاک شوند؟
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-full px-3 py-1.5 font-persian text-xs font-bold text-ink-2"
              >
                انصراف
              </button>
              <button
                type="button"
                data-cycle-confirm-clear="true"
                onClick={() => {
                  setConfirmClear(false);
                  onDeactivateAll();
                }}
                className="rounded-full bg-[#B9382C] px-4 py-1.5 font-persian text-xs font-black text-white"
              >
                بله، پاک شوند
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
