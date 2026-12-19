"use client";

import React, { useMemo, useState } from "react";
import { Check, Moon, Sun, Trash2, X } from "lucide-react";
import { faNum } from "../../../lib/format";
import { JalaliKeySelect } from "../cycle/CycleEditors";
import { formatJalaliFull, localDateKey } from "../wellness/jalaliCalendar";
import {
  QUALITY_LABELS,
  SLEEP_TAGS,
  SLEEP_TAG_ORDER,
  SleepAnnotation,
  SleepRecord,
  SleepRecordKind,
  SleepTagId,
  buildRecordTimestamps,
  formatSleepDurationFa,
} from "./sleepStore";

function clockFromDate(dt: Date): string {
  const hh = String(dt.getHours()).padStart(2, "0");
  const mm = String(dt.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function clockFromMinutes(totalMin: number): string {
  const m = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(m / 60)).padStart(2, "0");
  const mm = String(m % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

interface SleepRecordModalProps {
  initialDateKey: string;
  initialKind: SleepRecordKind;
  editingRecord: SleepRecord | null;
  defaultBedMin: number;
  defaultWakeMin: number;
  onClose: () => void;
  onSave: (record: SleepRecord, replacesId: string | null) => string | null;
  onDelete?: (id: string) => void;
}

/**
 * Full manual Sleep & Nap editor faithfully matching `SleepRecordEditor`
 * in `NouraFlutterApp/lib/screens/sleep/sleep_reference_page.dart`.
 */
export const SleepRecordModal: React.FC<SleepRecordModalProps> = ({
  initialDateKey,
  initialKind,
  editingRecord,
  defaultBedMin,
  defaultWakeMin,
  onClose,
  onSave,
  onDelete,
}) => {
  const [kind, setKind] = useState<SleepRecordKind>(editingRecord?.kind ?? initialKind);
  const [wakeDateKey, setWakeDateKey] = useState<string>(() =>
    editingRecord ? localDateKey(new Date(editingRecord.endIso)) : initialDateKey
  );
  const [bedClock, setBedClock] = useState<string>(() => {
    if (editingRecord) return clockFromDate(new Date(editingRecord.startIso));
    return initialKind === "nap" ? "14:00" : clockFromMinutes(defaultBedMin);
  });
  const [wakeClock, setWakeClock] = useState<string>(() => {
    if (editingRecord) return clockFromDate(new Date(editingRecord.endIso));
    return initialKind === "nap" ? "14:30" : clockFromMinutes(defaultWakeMin);
  });
  const [startedPreviousDay, setStartedPreviousDay] = useState<boolean>(() => {
    if (editingRecord) {
      return (
        localDateKey(new Date(editingRecord.startIso)) !==
        localDateKey(new Date(editingRecord.endIso))
      );
    }
    if (initialKind === "nap") return false;
    return defaultBedMin >= defaultWakeMin;
  });

  const [quality, setQuality] = useState<number | undefined>(editingRecord?.quality);
  const [tags, setTags] = useState<SleepTagId[]>(editingRecord?.tags ?? []);
  const [note, setNote] = useState<string>(editingRecord?.note ?? "");
  const [error, setError] = useState<string | null>(null);

  const previewSpan = useMemo(() => {
    const res = buildRecordTimestamps({
      wakeDateKey,
      bedClock,
      wakeClock,
      startedPreviousDay,
    });
    if (!res) return null;
    const diffMin = Math.round((res.end.getTime() - res.start.getTime()) / 60000);
    return {
      start: res.start,
      end: res.end,
      diffMin,
    };
  }, [bedClock, startedPreviousDay, wakeClock, wakeDateKey]);

  const handleKindSwitch = (nextKind: SleepRecordKind) => {
    if (editingRecord) return;
    setKind(nextKind);
    setError(null);
    if (nextKind === "nap") {
      setBedClock("14:00");
      setWakeClock("14:30");
      setStartedPreviousDay(false);
    } else {
      const b = clockFromMinutes(defaultBedMin);
      const w = clockFromMinutes(defaultWakeMin);
      setBedClock(b);
      setWakeClock(w);
      setStartedPreviousDay(b >= w);
    }
  };

  const toggleTag = (t: SleepTagId) => {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = buildRecordTimestamps({
      wakeDateKey,
      bedClock,
      wakeClock,
      startedPreviousDay,
    });
    if (!res) {
      setError("تاریخ یا ساعت واردشده معتبر نیست.");
      return;
    }
    const id =
      editingRecord?.id ?? `${kind}-${wakeDateKey}-${Date.now()}`;
    const err = onSave(
      {
        id,
        startIso: res.start.toISOString(),
        endIso: res.end.toISOString(),
        kind,
        quality,
        tags,
        note,
      },
      editingRecord?.id ?? null
    );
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
      aria-label={editingRecord ? "ویرایش خواب" : "ثبت خواب یا چرت"}
      data-sleep-record-modal="true"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-[1.75rem] border"
        style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4 sm:px-6"
          style={{ borderColor: "var(--hairline)" }}
        >
          <h4 className="font-persian text-base font-black text-ink-1">
            {editingRecord
              ? `ویرایش ${kind === "nap" ? "چرت روزانه" : "خواب شب"}`
              : kind === "nap"
                ? "ثبت چرت روزانه"
                : "ثبت دستی خواب شب"}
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

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          <p className="font-persian text-xs font-medium leading-relaxed text-ink-3">
            این ثبت دستی است؛ مراحل خواب (عمیق، سبک، REM) و بیداری میانی برای ثبت دستی ساخته نمی‌شوند.
          </p>

          {/* Night vs Nap Switcher when creating new */}
          {!editingRecord && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-sleep-kind="night"
                onClick={() => handleKindSwitch("night")}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border py-2 font-persian text-xs font-black transition-colors"
                style={{
                  background: kind === "night" ? "#0D424D" : "var(--surface-card, #FFF8F0)",
                  borderColor: kind === "night" ? "#0D424D" : "var(--hairline-strong)",
                  color: kind === "night" ? "#FFFFFF" : "var(--ink-1)",
                }}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>خواب شب</span>
              </button>
              <button
                type="button"
                data-sleep-kind="nap"
                onClick={() => handleKindSwitch("nap")}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border py-2 font-persian text-xs font-black transition-colors"
                style={{
                  background: kind === "nap" ? "#FE8B03" : "var(--surface-card, #FFF8F0)",
                  borderColor: kind === "nap" ? "#FE8B03" : "var(--hairline-strong)",
                  color: kind === "nap" ? "#FFFFFF" : "var(--ink-1)",
                }}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>چرت روزانه</span>
              </button>
            </div>
          )}

          {/* Wake Date Picker */}
          <JalaliKeySelect
            label={kind === "nap" ? "تاریخ چرت" : "تاریخ بیداری (صبح)"}
            valueKey={wakeDateKey}
            onChangeKey={(k) => {
              setWakeDateKey(k);
              setError(null);
            }}
            testIdPrefix="sleep-wake-date"
          />

          {/* Time Controls */}
          <div
            className="space-y-3 rounded-2xl border p-4"
            style={{ background: "var(--surface-card, #FFF8F0)", borderColor: "var(--hairline)" }}
          >
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="block font-persian text-xs font-extrabold text-ink-2">
                  ساعت شروع خواب
                </span>
                <input
                  type="time"
                  value={bedClock}
                  data-sleep-input="bed"
                  onChange={(e) => {
                    const v = e.target.value;
                    setBedClock(v);
                    if (kind === "night") {
                      setStartedPreviousDay(v >= wakeClock);
                    }
                    setError(null);
                  }}
                  className="w-full rounded-xl border px-3 py-2 font-mono text-sm font-bold text-ink-1 focus:border-[#0D424D] focus:outline-none"
                  style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
                />
              </label>

              <label className="space-y-1">
                <span className="block font-persian text-xs font-extrabold text-ink-2">
                  ساعت بیداری
                </span>
                <input
                  type="time"
                  value={wakeClock}
                  data-sleep-input="wake"
                  onChange={(e) => {
                    const v = e.target.value;
                    setWakeClock(v);
                    if (kind === "night") {
                      setStartedPreviousDay(bedClock >= v);
                    }
                    setError(null);
                  }}
                  className="w-full rounded-xl border px-3 py-2 font-mono text-sm font-bold text-ink-1 focus:border-[#0D424D] focus:outline-none"
                  style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
                />
              </label>
            </div>

            <label className="flex cursor-pointer items-center justify-between pt-1">
              <span className="font-persian text-xs font-bold text-ink-2">
                شروع خواب در روز قبل بوده است (عبور از نیمه‌شب)
              </span>
              <input
                type="checkbox"
                checked={startedPreviousDay}
                data-sleep-input="prev-day"
                onChange={(e) => {
                  setStartedPreviousDay(e.target.checked);
                  setError(null);
                }}
                className="h-4 w-4 accent-[#0D424D]"
              />
            </label>

            <div className="flex items-center justify-between border-t pt-2.5" style={{ borderColor: "var(--hairline)" }}>
              <span className="font-persian text-xs font-bold text-ink-3">مدت محاسبه‌شده:</span>
              <span
                className="font-persian text-sm font-black text-[#0D424D]"
                data-sleep-calculated-duration="true"
              >
                {previewSpan && previewSpan.diffMin > 0
                  ? formatSleepDurationFa(previewSpan.diffMin)
                  : "زمان پایان را بررسی کنید"}
              </span>
            </div>
          </div>

          {/* Subjective Sleep Satisfaction (1-5) */}
          <div className="space-y-2">
            <span className="block font-persian text-xs font-black text-ink-1">
              رضایت از خواب (اختیاری)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUALITY_LABELS.map((label, idx) => {
                const score = idx + 1;
                const active = quality === score;
                return (
                  <button
                    key={label}
                    type="button"
                    data-sleep-quality-opt={score}
                    onClick={() => setQuality(active ? undefined : score)}
                    className="rounded-full border px-3.5 py-1.5 font-persian text-xs font-bold transition-colors"
                    style={{
                      background: active ? "#0D424D" : "var(--surface-card, #FFF8F0)",
                      borderColor: active ? "#0D424D" : "var(--hairline-strong)",
                      color: active ? "#FFFFFF" : "var(--ink-2)",
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 8 Influencing Factors (`SLEEP_TAGS`) */}
          <div className="space-y-2">
            <span className="block font-persian text-xs font-black text-ink-1">
              عوامل مؤثر و همراه (اختیاری)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SLEEP_TAG_ORDER.map((tagId) => {
                const active = tags.includes(tagId);
                return (
                  <button
                    key={tagId}
                    type="button"
                    data-sleep-tag-opt={tagId}
                    onClick={() => toggleTag(tagId)}
                    className="rounded-full border px-3 py-1.5 font-persian text-xs font-bold transition-colors"
                    style={{
                      background: active ? "rgba(254, 139, 3, 0.14)" : "var(--surface-card, #FFF8F0)",
                      borderColor: active ? "#FE8B03" : "var(--hairline-strong)",
                      color: active ? "#9A4E0B" : "var(--ink-2)",
                    }}
                  >
                    {SLEEP_TAGS[tagId]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Note */}
          <div className="space-y-1.5">
            <label
              htmlFor="sleep-record-note"
              className="block font-persian text-xs font-black text-ink-1"
            >
              یادداشت اختیاری
            </label>
            <textarea
              id="sleep-record-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثال: دمای اتاق خنک بود یا پیش از خواب کتاب خواندم..."
              className="w-full rounded-xl border px-3 py-2 font-persian text-xs font-medium text-ink-1 focus:border-[#0D424D] focus:outline-none"
              style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
            />
          </div>

          {error && (
            <p className="rounded-xl bg-[#B9382C]/10 px-3 py-2 font-persian text-xs font-bold text-[#B9382C]">
              {error}
            </p>
          )}

          {/* Footer Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4" style={{ borderColor: "var(--hairline)" }}>
            {editingRecord && onDelete ? (
              <button
                type="button"
                data-sleep-delete-record="true"
                onClick={() => {
                  onDelete(editingRecord.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#B9382C]/35 px-3.5 py-2 font-persian text-xs font-extrabold text-[#B9382C] hover:bg-[#B9382C]/5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>حذف این ثبت</span>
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
                data-sleep-save-record="true"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0D424D] px-5 py-2 font-persian text-xs font-black text-white"
              >
                <Check className="h-3.5 w-3.5" />
                <span>ذخیره‌ی {kind === "nap" ? "چرت" : "خواب"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Nightly Notes & Factors Modal (`SleepNoteEditor`) ───────────────────────

interface SleepNoteModalProps {
  dateKey: string;
  initial: SleepAnnotation;
  onClose: () => void;
  onSave: (dateKey: string, annotation: SleepAnnotation) => void;
}

export const SleepNoteModal: React.FC<SleepNoteModalProps> = ({
  dateKey,
  initial,
  onClose,
  onSave,
}) => {
  const [quality, setQuality] = useState<number | undefined>(initial.quality);
  const [tags, setTags] = useState<SleepTagId[]>(initial.tags);
  const [note, setNote] = useState(initial.note);

  const toggleTag = (t: SleepTagId) => {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="یادداشت و عوامل مؤثر خواب"
      data-sleep-note-modal="true"
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[1.75rem] border p-5 sm:p-6"
        style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
      >
        <div className="mb-4 flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--hairline)" }}>
          <div>
            <h4 className="font-persian text-base font-black text-ink-1">
              یادداشت و عوامل مؤثر
            </h4>
            <span className="font-persian text-xs font-bold text-ink-3">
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

        <div className="space-y-4">
          <div className="space-y-2">
            <span className="block font-persian text-xs font-black text-ink-1">
              رضایت شخصی (۱ تا ۵)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setQuality(quality === n ? undefined : n)}
                  className="rounded-full border px-3 py-1 font-persian text-xs font-extrabold"
                  style={{
                    background: quality === n ? "#0D424D" : "var(--surface-card, #FFF8F0)",
                    borderColor: quality === n ? "#0D424D" : "var(--hairline-strong)",
                    color: quality === n ? "#FFFFFF" : "var(--ink-2)",
                  }}
                >
                  {faNum(n)} از ۵
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block font-persian text-xs font-black text-ink-1">
              عوامل همراه
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SLEEP_TAG_ORDER.map((id) => {
                const active = tags.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    data-sleep-note-tag={id}
                    onClick={() => toggleTag(id)}
                    className="rounded-full border px-3 py-1.5 font-persian text-xs font-bold"
                    style={{
                      background: active ? "rgba(254, 139, 3, 0.14)" : "var(--surface-card, #FFF8F0)",
                      borderColor: active ? "#FE8B03" : "var(--hairline-strong)",
                      color: active ? "#9A4E0B" : "var(--ink-2)",
                    }}
                  >
                    {SLEEP_TAGS[id]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sleep-daily-note-text"
              className="block font-persian text-xs font-black text-ink-1"
            >
              یادداشت
            </label>
            <textarea
              id="sleep-daily-note-text"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 font-persian text-xs text-ink-1 focus:border-[#0D424D] focus:outline-none"
              style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-4 py-2 font-persian text-xs font-bold text-ink-3"
            >
              انصراف
            </button>
            <button
              type="button"
              data-sleep-note-save="true"
              onClick={() => {
                onSave(dateKey, { tags, note, quality });
                onClose();
              }}
              className="rounded-full bg-[#0D424D] px-5 py-2 font-persian text-xs font-black text-white"
            >
              ذخیره‌ی یادداشت
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
