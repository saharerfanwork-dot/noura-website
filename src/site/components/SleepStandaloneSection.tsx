"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Calendar, Lock, SlidersHorizontal } from "lucide-react";
import { AnimatedContent } from "../../components/reactbits/AnimatedContent";
import { FadeContent } from "../../components/reactbits/FadeContent";
import { GlareHover } from "../../components/reactbits/GlareHover";
import { faNum } from "../../lib/format";
import { SleepDayTab } from "./sleep/SleepDayTab";
import { SleepNoteModal, SleepRecordModal } from "./sleep/SleepEditors";
import { SleepProgramTab } from "./sleep/SleepProgramTab";
import { SleepTrendsTab } from "./sleep/SleepTrendsTab";
import {
  SleepAnnotation,
  SleepDocument,
  SleepRecord,
  SleepRecordKind,
  defaultSleepDoc,
  deleteSleepRecord,
  getSleepNights,
  readSleepDoc,
  regularityLabel,
  saveSleepAnnotation,
  saveSleepRecord,
  summariseSleep,
  writeSleepDoc,
} from "./sleep/sleepStore";
import {
  SSR_TODAY_KEY,
  addDaysToKey,
  localDateKey,
} from "./wellness/jalaliCalendar";

type SleepTabId = "day" | "trends" | "program";

/**
 * Custom animated falling-asleep eye SVG (line art):
 * Open -> slow blink -> eyelid gradually closes -> rests closed -> repeats.
 */
const AnimatedSleepEye: React.FC<{ nightMode?: boolean }> = ({
  nightMode = false,
}) => (
  <div
    aria-hidden="true"
    className={`noura-sleep-glow inline-flex h-12 w-16 items-center justify-center rounded-2xl border backdrop-blur-sm transition-colors duration-300 ${
      nightMode
        ? "border-sky-200/35 bg-sky-950/60"
        : "border-[#1D4ED8]/20 bg-white/80"
    }`}
  >
    <svg
      viewBox="0 0 64 40"
      fill="none"
      className="h-9 w-12"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className="noura-sleep-eye-open">
        <path
          d="M8 20C14 10.5 22.5 6.5 32 6.5C41.5 6.5 50 10.5 56 20C50 29.5 41.5 33.5 32 33.5C22.5 33.5 14 29.5 8 20Z"
          stroke={nightMode ? "#E0F2FE" : "#1E3A8A"}
          strokeWidth="2.1"
        />
        <circle
          cx="32"
          cy="20"
          r="6"
          stroke={nightMode ? "#E0F2FE" : "#1E3A8A"}
          strokeWidth="2"
        />
        <circle cx="34" cy="18" r="1.6" fill="#FE8B03" />
      </g>

      <g className="noura-sleep-eye-closed">
        <path
          d="M9 21C16 28.5 23.5 31.5 32 31.5C40.5 31.5 48 28.5 55 21"
          stroke={nightMode ? "#E0F2FE" : "#1E3A8A"}
          strokeWidth="2.2"
        />
        <path d="M18 28.5L15.5 32.5" stroke={nightMode ? "#E0F2FE" : "#1E3A8A"} strokeWidth="1.8" />
        <path d="M26 31.2L25 35.5" stroke={nightMode ? "#E0F2FE" : "#1E3A8A"} strokeWidth="1.8" />
        <path d="M32 31.8L32 36.2" stroke={nightMode ? "#E0F2FE" : "#1E3A8A"} strokeWidth="1.8" />
        <path d="M38 31.2L39 35.5" stroke={nightMode ? "#E0F2FE" : "#1E3A8A"} strokeWidth="1.8" />
        <path d="M46 28.5L48.5 32.5" stroke={nightMode ? "#E0F2FE" : "#1E3A8A"} strokeWidth="1.8" />
      </g>
    </svg>
  </div>
);

/**
 * Complete Sleep Tracker («پایش خواب») section faithfully mirroring
 * `NouraFlutterApp` (`lib/data/sleep.dart`, `lib/data/sleep_journal.dart`, `lib/screens/sleep/sleep_reference_page.dart`)
 * with responsive scroll-driven light-blue -> deep-blue night palette + high contrast surfaces.
 */
export const SleepStandaloneSection: React.FC<{
  embedded?: boolean;
  scrollProgress?: number;
}> = ({ embedded = false, scrollProgress = 0 }) => {
  const [todayKey, setTodayKey] = useState(SSR_TODAY_KEY);
  const [selectedKey, setSelectedKey] = useState(SSR_TODAY_KEY);
  const [doc, setDoc] = useState<SleepDocument>(() => defaultSleepDoc());
  const [hydrated, setHydrated] = useState(false);

  const [tab, setTab] = useState<SleepTabId>("day");

  // Modal state
  const [recordModal, setRecordModal] = useState<{
    open: boolean;
    kind: SleepRecordKind;
    editing: SleepRecord | null;
  }>({ open: false, kind: "night", editing: null });
  const [noteModalOpen, setNoteModalOpen] = useState(false);

  useEffect(() => {
    const liveToday = localDateKey(new Date());
    setTodayKey(liveToday);
    const loaded = readSleepDoc();
    setDoc(loaded);

    // Match Flutter `_followLatest()`: follow latest recorded night or today
    const nights = getSleepNights(loaded);
    const hasToday = nights.some((n) => n.date === liveToday);
    if (hasToday) {
      setSelectedKey(liveToday);
    } else if (nights.length > 0) {
      const done = nights.filter((n) => n.date <= liveToday);
      setSelectedKey(done.length > 0 ? done[0].date : liveToday);
    } else {
      setSelectedKey(liveToday);
    }
    setHydrated(true);
  }, []);

  const updateDoc = (next: SleepDocument) => {
    setDoc(next);
    if (hydrated) {
      writeSleepDoc(next);
    }
  };

  const nights = useMemo(() => getSleepNights(doc), [doc]);
  const selectedNight = useMemo(
    () => nights.find((n) => n.date === selectedKey) ?? null,
    [nights, selectedKey]
  );

  const weekStartKey = addDaysToKey(todayKey, -6);
  const weekNights = useMemo(
    () => nights.filter((n) => n.date >= weekStartKey && n.date <= todayKey),
    [nights, todayKey, weekStartKey]
  );
  const weekSummary = useMemo(
    () => summariseSleep(weekNights, doc.goalMin, doc.annotations),
    [doc.annotations, doc.goalMin, weekNights]
  );

  const consistencyLabel =
    weekSummary && weekSummary.nights >= 3
      ? regularityLabel(weekSummary.spread)
      : weekSummary && weekSummary.nights > 0
        ? "نیاز به ۳ شب برای سنجش نظم"
        : "در انتظار ثبت خواب";

  const handleSaveRecord = (record: SleepRecord, replacesId: string | null): string | null => {
    const res = saveSleepRecord({ doc, record, replacesId, todayKey });
    if (res.error) return res.error;
    updateDoc(res.doc);
    setSelectedKey(localDateKey(new Date(record.endIso)));
    return null;
  };

  const handleDeleteRecord = (id: string) => {
    updateDoc(deleteSleepRecord(doc, id));
  };

  const handleSaveAnnotation = (dateKey: string, ann: SleepAnnotation) => {
    updateDoc(saveSleepAnnotation(doc, dateKey, ann));
  };

  const handleUpdateSettings = (patch: {
    goalMin?: number;
    bed?: number;
    wake?: number;
  }) => {
    updateDoc({
      ...doc,
      goalMin:
        patch.goalMin !== undefined
          ? Math.min(720, Math.max(240, patch.goalMin))
          : doc.goalMin,
      bed: patch.bed !== undefined ? ((patch.bed % 1440) + 1440) % 1440 : doc.bed,
      wake: patch.wake !== undefined ? ((patch.wake % 1440) + 1440) % 1440 : doc.wake,
    });
  };

  const isDeepNight = scrollProgress >= 0.48;
  const surfaceAlphaTop = (0.94 - scrollProgress * 0.62).toFixed(2);
  const surfaceAlphaBottom = (0.78 - scrollProgress * 0.48).toFixed(2);

  const content = (
    <AnimatedContent distance={24} duration={560}>
      <GlareHover glareColor="rgba(147, 197, 253, 0.2)" className="rounded-[2.25rem]">
        <div
          data-sleep-card="true"
          className="relative overflow-hidden rounded-[2.25rem] border p-5 transition-[border-color] duration-300 sm:p-8 lg:p-10"
          style={{
            background: `linear-gradient(155deg, rgba(240, 247, 255, ${surfaceAlphaTop}) 0%, rgba(30, 58, 138, ${
              (0.08 + scrollProgress * 0.72).toFixed(2)
            }) 55%, rgba(15, 23, 42, ${surfaceAlphaBottom === "0.30" ? "0.45" : (0.06 + scrollProgress * 0.68).toFixed(2)}) 100%)`,
            borderColor: isDeepNight
              ? "rgba(191, 219, 254, 0.34)"
              : "rgba(37, 99, 235, 0.22)",
          }}
        >
          {/* ── Top Header Row (Adaptive Contrast Over Light/Deep Blue) ── */}
          <div
            className="flex flex-wrap items-center justify-between gap-4 border-b pb-6"
            style={{
              borderColor: isDeepNight
                ? "rgba(191, 219, 254, 0.22)"
                : "rgba(37, 99, 235, 0.16)",
            }}
          >
            <div className="flex items-center gap-4">
              <AnimatedSleepEye nightMode={isDeepNight} />
              <div>
                <div
                  className={`text-xs font-extrabold transition-colors duration-300 ${
                    isDeepNight ? "text-sky-200" : "text-[#1E40AF]"
                  }`}
                >
                  پایش خواب (فقط روی دستگاه شما)
                </div>
                <h3
                  className={`font-persian text-2xl font-black transition-colors duration-300 sm:text-3xl ${
                    isDeepNight ? "text-white" : "text-[#0F2342]"
                  }`}
                >
                  پایش خواب و برنامه‌ی شبانه
                </h3>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-persian text-xs font-extrabold text-[#0F2342]"
                style={{
                  background: "rgba(255, 255, 255, 0.9)",
                  borderColor: "rgba(37, 99, 235, 0.24)",
                }}
              >
                <Calendar className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span>{faNum(nights.length)} شب ثبت‌شده</span>
              </span>

              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-persian text-xs font-extrabold text-[#0F2342]"
                style={{
                  background: "rgba(255, 255, 255, 0.9)",
                  borderColor: "rgba(37, 99, 235, 0.24)",
                }}
              >
                <Lock className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span>محرمانه روی دستگاه</span>
              </span>
            </div>
          </div>

          {/* ── Primary 3-Tab Navigation (روز / روند / برنامه matching Android App) ── */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div
              className="inline-flex rounded-full border p-1"
              style={{
                background: "rgba(255, 255, 255, 0.92)",
                borderColor: "rgba(37, 99, 235, 0.2)",
              }}
              role="tablist"
              aria-label="بخش‌های پایش خواب"
            >
              {(
                [
                  ["day", "روز"],
                  ["trends", "روند"],
                  ["program", "برنامه"],
                ] as [SleepTabId, string][]
              ).map(([id, label]) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-sleep-tab={id}
                    onClick={() => setTab(id)}
                    className="rounded-full px-5 py-2 font-persian text-xs font-black transition-colors sm:text-sm"
                    style={{
                      background: active ? "#1E3A8A" : "transparent",
                      color: active ? "#FFFFFF" : "#334155",
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setTab("program")}
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 font-persian text-xs font-extrabold text-[#0F2342] hover:text-[#1D4ED8]"
              style={{
                background: "rgba(255, 255, 255, 0.92)",
                borderColor: "rgba(37, 99, 235, 0.22)",
              }}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span>تنظیم هدف و ساعت خواب</span>
            </button>
          </div>

          {/* ── Active Tab Content inside Crisp Frosted Cloud Container ── */}
          <div
            className="mt-6 rounded-[1.75rem] border border-white/80 p-4 shadow-sm sm:p-6"
            style={{ background: "rgba(255, 255, 255, 0.94)" }}
          >
            <FadeContent key={tab} duration={360}>
              {tab === "day" && (
              <SleepDayTab
                doc={doc}
                selectedKey={selectedKey}
                todayKey={todayKey}
                night={selectedNight}
                consistencyLabel={consistencyLabel}
                onSelectDate={setSelectedKey}
                onOpenAddNight={() =>
                  setRecordModal({ open: true, kind: "night", editing: null })
                }
                onOpenEditNight={(rec) =>
                  setRecordModal({ open: true, kind: "night", editing: rec })
                }
                onOpenAddNap={() =>
                  setRecordModal({ open: true, kind: "nap", editing: null })
                }
                onOpenEditNap={(rec) =>
                  setRecordModal({ open: true, kind: "nap", editing: rec })
                }
                onOpenNoteModal={() => setNoteModalOpen(true)}
              />
            )}

            {tab === "trends" && (
              <SleepTrendsTab
                doc={doc}
                nights={nights}
                todayKey={todayKey}
                selectedKey={selectedKey}
                onSelectNightOnDayTab={(dateKey) => {
                  setSelectedKey(dateKey);
                  setTab("day");
                }}
                onEditRecord={(rec) =>
                  setRecordModal({ open: true, kind: rec.kind, editing: rec })
                }
                onDeleteRecord={handleDeleteRecord}
              />
            )}

            {tab === "program" && (
              <SleepProgramTab
                doc={doc}
                nights={nights}
                todayKey={todayKey}
                onUpdateSettings={handleUpdateSettings}
                onUpdateProgram={(nextProg) =>
                  updateDoc({ ...doc, program: nextProg })
                }
                onOpenAddNight={() =>
                  setRecordModal({ open: true, kind: "night", editing: null })
                }
              />
            )}
            </FadeContent>
          </div>

          {/* Modals */}
          {recordModal.open && (
            <SleepRecordModal
              initialDateKey={selectedKey > todayKey ? todayKey : selectedKey}
              initialKind={recordModal.kind}
              editingRecord={recordModal.editing}
              defaultBedMin={doc.bed}
              defaultWakeMin={doc.wake}
              onClose={() =>
                setRecordModal({ open: false, kind: "night", editing: null })
              }
              onSave={handleSaveRecord}
              onDelete={handleDeleteRecord}
            />
          )}

          {noteModalOpen && (
            <SleepNoteModal
              dateKey={selectedKey}
              initial={
                doc.annotations[selectedKey] ?? {
                  tags:
                    doc.manual.find(
                      (r) =>
                        r.kind === "night" &&
                        localDateKey(new Date(r.endIso)) === selectedKey
                    )?.tags ?? [],
                  note:
                    doc.manual.find(
                      (r) =>
                        r.kind === "night" &&
                        localDateKey(new Date(r.endIso)) === selectedKey
                    )?.note ?? "",
                  quality:
                    doc.manual.find(
                      (r) =>
                        r.kind === "night" &&
                        localDateKey(new Date(r.endIso)) === selectedKey
                    )?.quality,
                }
              }
              onClose={() => setNoteModalOpen(false)}
              onSave={handleSaveAnnotation}
            />
          )}
        </div>
      </GlareHover>
    </AnimatedContent>
  );

  if (embedded) return content;

  return (
    <section
      id="spread-sleep"
      aria-label="پایش خواب"
      className="scroll-mt-20 border-b py-14 sm:py-20 lg:py-24"
      style={{ borderColor: "var(--hairline)" }}
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">{content}</div>
    </section>
  );
};
