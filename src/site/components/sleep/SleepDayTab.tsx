"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  Moon,
  Pencil,
  Plus,
  Sun,
} from "lucide-react";
import { faNum } from "../../../lib/format";
import { addDaysToKey, formatJalaliFull } from "../wellness/jalaliCalendar";
import {
  QUALITY_LABELS,
  SLEEP_TAGS,
  SleepDocument,
  SleepNightView,
  SleepRecord,
  formatClockFa,
  formatClockOfDate,
  formatSleepDurationFa,
  getNapsForDate,
} from "./sleepStore";

interface SleepDayTabProps {
  doc: SleepDocument;
  selectedKey: string;
  todayKey: string;
  night: SleepNightView | null;
  consistencyLabel: string;
  onSelectDate: (key: string) => void;
  onOpenAddNight: () => void;
  onOpenEditNight: (record: SleepRecord) => void;
  onOpenAddNap: () => void;
  onOpenEditNap: (record: SleepRecord) => void;
  onOpenNoteModal: () => void;
}

/**
 * Complete Daily Sleep Tab (`روز`) ported from `sleep_reference_page.dart`:
 * - Date navigator (شب قبل / تاریخ / امروز / شب بعد)
 * - Prominent sleep duration vs goal & difference
 * - Start & wake clocks compared against target schedule
 * - Honest bedtime->wake timeline bar (never fabricates REM/Deep/Light/WASO for manual entries)
 * - Influencing factors & notes
 * - Expandable nightly details
 * - Daily naps section
 */
export const SleepDayTab: React.FC<SleepDayTabProps> = ({
  doc,
  selectedKey,
  todayKey,
  night,
  consistencyLabel,
  onSelectDate,
  onOpenAddNight,
  onOpenEditNight,
  onOpenAddNap,
  onOpenEditNap,
  onOpenNoteModal,
}) => {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [scrubFraction, setScrubFraction] = useState<number | null>(null);

  const isToday = selectedKey === todayKey;
  const isFuture = selectedKey > todayKey;

  const manualRecord = useMemo(
    () => (night ? doc.manual.find((r) => r.id === night.id) ?? null : null),
    [doc.manual, night]
  );
  const naps = useMemo(
    () => getNapsForDate(doc, selectedKey),
    [doc, selectedKey]
  );

  const annotation = doc.annotations[selectedKey];
  const mergedTags =
    annotation?.tags && annotation.tags.length > 0
      ? annotation.tags
      : manualRecord?.tags ?? [];
  const mergedNote =
    annotation?.note && annotation.note.trim().length > 0
      ? annotation.note
      : manualRecord?.note ?? "";
  const mergedQuality = annotation?.quality ?? manualRecord?.quality;

  const goalPct = night
    ? Math.min(100, Math.round((night.asleepMin / Math.max(1, doc.goalMin)) * 100))
    : 0;
  const diffMin = night ? night.asleepMin - doc.goalMin : 0;

  // Interactive scrub readout along RTL timeline bar (bedtime on right, wake on left)
  const scrubTimeLabel = useMemo(() => {
    if (!night || scrubFraction === null) return null;
    const ms =
      night.start.getTime() +
      (night.end.getTime() - night.start.getTime()) * scrubFraction;
    return formatClockOfDate(new Date(ms));
  }, [night, scrubFraction]);

  return (
    <div className="space-y-5" data-sleep-tab-view="day">
      {/* ── Date Navigator ── */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3 py-2"
        style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
      >
        <button
          type="button"
          onClick={() => onSelectDate(addDaysToKey(selectedKey, -1))}
          aria-label="شب قبل"
          data-sleep-prev-day="true"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-2 hover:bg-black/[0.05]"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          <span
            className="font-persian text-sm font-black text-ink-1"
            data-sleep-selected-date-label="true"
          >
            {formatJalaliFull(selectedKey)}
          </span>
          {!isToday && (
            <button
              type="button"
              onClick={() => onSelectDate(todayKey)}
              className="rounded-full bg-[#0D424D]/10 px-2.5 py-0.5 font-persian text-[11px] font-black text-[#0D424D]"
            >
              امروز
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelectDate(addDaysToKey(selectedKey, 1))}
          aria-label="شب بعد"
          data-sleep-next-day="true"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-2 hover:bg-black/[0.05]"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {/* ── Future Date Card ── */}
      {isFuture && !night ? (
        <div
          className="rounded-[1.75rem] border p-6"
          style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
        >
          <div className="flex items-center gap-2 font-persian text-sm font-black text-ink-1">
            <Moon className="h-4 w-4 text-[#0D424D]" />
            <span>برنامه‌ی این شب</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <span className="block font-persian text-xs text-ink-3">زمان خواب هدف</span>
              <span className="font-mono text-lg font-black text-ink-1">
                {formatClockFa(doc.bed)}
              </span>
            </div>
            <div>
              <span className="block font-persian text-xs text-ink-3">زمان بیداری هدف</span>
              <span className="font-mono text-lg font-black text-ink-1">
                {formatClockFa(doc.wake)}
              </span>
            </div>
          </div>
          <p className="mt-3 font-persian text-xs text-ink-3">
            این برنامه‌ی تنظیم‌شده‌ی شماست و هنوز خواب واقعی ثبت نشده است. ثبت خواب پس از بیداری امکان‌پذیر است.
          </p>
        </div>
      ) : !night ? (
        /* ── Empty State Card (No Fabricated Sample Data) ── */
        <div
          className="flex flex-col items-center justify-center rounded-[1.75rem] border border-dashed p-8 text-center"
          style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
          data-sleep-empty-day="true"
        >
          <Moon className="mb-3 h-9 w-9 text-[#0D424D]" />
          <h4 className="font-persian text-base font-black text-ink-1 sm:text-lg">
            برای این تاریخ، خوابی ثبت نشده است
          </h4>
          <p className="mt-1.5 max-w-md font-persian text-xs font-medium leading-relaxed text-ink-3">
            ساعت رفتن به بستر و بیداری خود را ثبت کنید تا مدت خواب، اختلاف با هدف ({formatSleepDurationFa(doc.goalMin)}) و روند هفتگی شما محاسبه شود.
          </p>
          <button
            type="button"
            onClick={onOpenAddNight}
            data-sleep-add-empty-btn="true"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0D424D] px-6 py-3 font-persian text-xs font-black text-white hover:opacity-95 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>ثبت دستی خواب</span>
          </button>
        </div>
      ) : (
        /* ── Active Recorded Night Overview ── */
        <div className="space-y-5" data-sleep-recorded-night={night.id}>
          {/* Main Hero Card */}
          <div
            className="rounded-[1.75rem] border p-5 sm:p-7"
            style={{
              background:
                "linear-gradient(145deg, var(--surface-page) 0%, rgba(13, 66, 77, 0.05) 100%)",
              borderColor: "rgba(13, 66, 77, 0.24)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-persian text-sm font-black text-ink-1">خواب شب</span>
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex items-center gap-1 rounded-full border px-3 py-1 font-persian text-[11px] font-extrabold text-[#0D424D]"
                  style={{
                    background: "rgba(13, 66, 77, 0.08)",
                    borderColor: "rgba(13, 66, 77, 0.2)",
                  }}
                >
                  <Pencil className="h-3 w-3" />
                  <span>ثبت دستی در نورا</span>
                </span>
                {manualRecord && (
                  <button
                    type="button"
                    onClick={() => onOpenEditNight(manualRecord)}
                    data-sleep-edit-night-btn="true"
                    className="inline-flex items-center gap-1 rounded-full bg-[#0D424D] px-3.5 py-1 font-persian text-[11px] font-black text-white"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>ویرایش</span>
                  </button>
                )}
              </div>
            </div>

            {/* Primary Sleep Metric */}
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <div
                  className="font-persian text-3xl font-black text-[#0D424D] sm:text-4xl"
                  data-sleep-hero-duration="true"
                >
                  {formatSleepDurationFa(night.asleepMin)}
                </div>
                <p className="mt-1 font-persian text-xs font-bold text-ink-2">
                  {faNum(Math.round((night.asleepMin / Math.max(1, doc.goalMin)) * 100))}٪ از هدف{" "}
                  {formatSleepDurationFa(doc.goalMin)} (
                  {diffMin === 0
                    ? "دقیقاً مطابق هدف"
                    : diffMin > 0
                      ? `${formatSleepDurationFa(diffMin)} بیشتر از هدف`
                      : `${formatSleepDurationFa(-diffMin)} کمتر از هدف`}
                  )
                </p>
              </div>

              <div className="rounded-xl border px-3 py-1.5 font-persian text-xs font-extrabold text-ink-2" style={{ borderColor: "var(--hairline)" }}>
                نظم برنامه: <span className="text-[#0D424D]">{consistencyLabel}</span>
              </div>
            </div>

            {/* Goal Progress Bar */}
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-black/[0.08]">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${goalPct}%`,
                  background: diffMin >= 0 ? "#0D424D" : "#FE8B03",
                }}
              />
            </div>

            {/* Bedtime vs Wake-up & Schedule Comparison */}
            <div
              className="mt-5 grid grid-cols-2 gap-4 border-t pt-4"
              style={{ borderColor: "var(--hairline)" }}
            >
              <div>
                <div className="flex items-center gap-1.5 font-persian text-xs font-bold text-ink-3">
                  <Moon className="h-3.5 w-3.5 text-[#0D424D]" />
                  <span>شروع خواب</span>
                </div>
                <div
                  className="mt-0.5 font-persian text-xl font-black tabular-nums text-ink-1"
                  data-sleep-hero-bed="true"
                >
                  {formatClockOfDate(night.start)}
                </div>
                <span className="font-persian text-[11px] text-ink-3">
                  برنامه: {formatClockFa(doc.bed)}
                </span>
              </div>

              <div>
                <div className="flex items-center gap-1.5 font-persian text-xs font-bold text-ink-3">
                  <Sun className="h-3.5 w-3.5 text-[#FE8B03]" />
                  <span>بیداری</span>
                </div>
                <div
                  className="mt-0.5 font-persian text-xl font-black tabular-nums text-ink-1"
                  data-sleep-hero-wake="true"
                >
                  {formatClockOfDate(night.end)}
                </div>
                <span className="font-persian text-[11px] text-ink-3">
                  برنامه: {formatClockFa(doc.wake)}
                </span>
              </div>
            </div>
          </div>

          {/* Honest Sleep Window Bar (No Fake Stages for Manual Entry!) */}
          <div
            className="rounded-[1.75rem] border p-5 sm:p-6"
            style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
            data-sleep-timeline-card="true"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-persian text-sm font-black text-ink-1 sm:text-base">
                بازه‌ی خواب ثبت‌شده
              </h4>
              {scrubTimeLabel && (
                <span className="rounded-full bg-[#0D424D]/10 px-3 py-0.5 font-persian text-xs font-black text-[#0D424D]">
                  ساعت روی خط: {scrubTimeLabel}
                </span>
              )}
            </div>

            {/* Interactive RTL Window Bar (Bedtime on right -> Wake on left) */}
            <div
              className="relative h-9 w-full cursor-pointer overflow-hidden rounded-xl bg-black/[0.06]"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const frac = Math.min(
                  1,
                  Math.max(0, 1 - (e.clientX - rect.left) / Math.max(1, rect.width))
                );
                setScrubFraction(frac);
              }}
              onMouseLeave={() => setScrubFraction(null)}
            >
              <div
                className="h-full w-full rounded-xl"
                style={{
                  background: "linear-gradient(90deg, #0D424D 0%, #1F6E7D 100%)",
                }}
              />
              {scrubFraction !== null && (
                <div
                  className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#FE8B03]"
                  style={{ right: `${scrubFraction * 100}%` }}
                />
              )}
            </div>

            <div className="mt-2 flex items-center justify-between font-persian text-xs font-bold text-ink-3">
              <span>شروع خواب: {formatClockOfDate(night.start)}</span>
              <span>بیداری: {formatClockOfDate(night.end)}</span>
            </div>

            <div
              className="mt-3 flex items-start gap-2 rounded-xl p-3 font-persian text-[11.5px] font-medium leading-relaxed text-ink-3"
              style={{ background: "rgba(29, 26, 24, 0.04)" }}
              data-sleep-no-fake-stages="true"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0D424D]" />
              <span>
                برای شب‌هایی که دستی ثبت می‌شوند، مراحل خواب (عمیق، سبک، REM و بیداری میانی) ساخته نمی‌شوند؛ مراحل فقط در صورت ثبت توسط ساعت یا حسگر دستگاه نمایش داده می‌شوند.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ── Primary Add Sleep / Nap Action Row ── */}
      {!isFuture && (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onOpenAddNight}
            data-sleep-add-btn="true"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#FE8B03] px-5 py-3 font-persian text-xs font-black text-white hover:opacity-95 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>ثبت خواب یا چرت</span>
          </button>
        </div>
      )}

      {/* ── Influencing Factors & Notes Card ── */}
      <div
        className="rounded-[1.75rem] border p-5 sm:p-6"
        style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
        data-sleep-notes-card="true"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="font-persian text-sm font-black text-ink-1 sm:text-base">
              یادداشت و عوامل مؤثر
            </h4>
            <p className="font-persian text-[11px] font-medium text-ink-3">
              ارزیابی شخصی شما از عواملی مانند کافئین، صفحه‌نمایش، ورزش یا استرس
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenNoteModal}
            data-sleep-open-note-btn="true"
            className="rounded-full bg-[#0D424D]/10 px-3.5 py-1.5 font-persian text-xs font-black text-[#0D424D]"
          >
            {mergedTags.length === 0 && !mergedNote ? "افزودن" : "ویرایش"}
          </button>
        </div>

        <div className="mt-3">
          {mergedTags.length === 0 && !mergedNote ? (
            <p className="font-persian text-xs text-ink-3">
              یادداشتی برای این شب ثبت نشده است.
            </p>
          ) : (
            <div className="space-y-2.5">
              {mergedTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {mergedTags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-[#FE8B03]/35 bg-[#FE8B03]/10 px-3 py-1 font-persian text-xs font-bold text-[#9A4E0B]"
                    >
                      {SLEEP_TAGS[t] ?? t}
                    </span>
                  ))}
                </div>
              )}
              {mergedNote && (
                <p className="rounded-xl bg-black/[0.035] p-3 font-persian text-xs font-medium leading-relaxed text-ink-2">
                  {mergedNote}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Expandable Night Details (Honest Metrics Only) ── */}
      {night && (
        <div
          className="rounded-2xl border p-4 sm:px-6"
          style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
        >
          <button
            type="button"
            onClick={() => setDetailsOpen((v) => !v)}
            className="flex w-full items-center justify-between font-persian text-xs font-black text-ink-1 sm:text-sm"
          >
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#0D424D]" />
              <span>جزئیات این شب</span>
            </span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${detailsOpen ? "rotate-180" : ""}`}
            />
          </button>

          {detailsOpen && (
            <div
              className="mt-3 grid grid-cols-1 gap-2.5 border-t pt-3 font-persian text-xs sm:grid-cols-2"
              style={{ borderColor: "var(--hairline)" }}
            >
              <div className="flex justify-between rounded-xl bg-black/[0.03] px-3 py-2">
                <span className="font-bold text-ink-3">زمان کل ثبت‌شده در بستر</span>
                <span className="font-black text-ink-1">
                  {formatSleepDurationFa(night.inBedMin)}
                </span>
              </div>
              <div className="flex justify-between rounded-xl bg-black/[0.03] px-3 py-2">
                <span className="font-bold text-ink-3">بیداری حسگر (WASO)</span>
                <span className="font-bold text-ink-3">در ثبت دستی در دسترس نیست</span>
              </div>
              <div className="flex justify-between rounded-xl bg-black/[0.03] px-3 py-2">
                <span className="font-bold text-ink-3">بازده خواب حسگر</span>
                <span className="font-bold text-ink-3">در ثبت دستی در دسترس نیست</span>
              </div>
              <div className="flex justify-between rounded-xl bg-black/[0.03] px-3 py-2">
                <span className="font-bold text-ink-3">رضایت از خواب (ارزیابی شما)</span>
                <span className="font-black text-ink-1">
                  {mergedQuality
                    ? `${faNum(mergedQuality)} از ۵ (${QUALITY_LABELS[mergedQuality - 1]})`
                    : "ثبت نشده"}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Daily Naps Card (`چرت روزانه`) ── */}
      {!isFuture && (
        <div
          className="rounded-[1.75rem] border p-5 sm:p-6"
          style={{ background: "var(--surface-page)", borderColor: "var(--hairline-strong)" }}
          data-sleep-naps-card="true"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-[#FE8B03]" />
              <h4 className="font-persian text-sm font-black text-ink-1 sm:text-base">
                چرت روزانه
              </h4>
            </div>
            <button
              type="button"
              onClick={onOpenAddNap}
              data-sleep-add-nap-btn="true"
              className="rounded-full bg-[#FE8B03]/12 px-3.5 py-1.5 font-persian text-xs font-black text-[#9A4E0B]"
            >
              افزودن چرت
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {naps.length === 0 ? (
              <p className="font-persian text-xs text-ink-3">
                چرتی برای این تاریخ ثبت نشده است.
              </p>
            ) : (
              naps.map((nap) => {
                const start = new Date(nap.startIso);
                const end = new Date(nap.endIso);
                const mins = Math.round((end.getTime() - start.getTime()) / 60000);
                return (
                  <button
                    key={nap.id}
                    type="button"
                    data-sleep-nap-item={nap.id}
                    onClick={() => onOpenEditNap(nap)}
                    className="flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-right transition-colors hover:border-[#FE8B03]/45"
                    style={{
                      background: "var(--surface-card, #FFF8F0)",
                      borderColor: "var(--hairline)",
                    }}
                  >
                    <span className="font-persian text-xs font-extrabold text-ink-1">
                      {formatClockOfDate(start)} تا {formatClockOfDate(end)}
                    </span>
                    <span className="font-persian text-xs font-black text-[#FE8B03]">
                      {formatSleepDurationFa(mins)}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
