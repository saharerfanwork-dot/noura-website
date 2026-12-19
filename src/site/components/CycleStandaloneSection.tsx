"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Heart,
  Info,
  Lock,
  Minus,
  Pencil,
  Plus,
  Power,
  Settings,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AnimatedContent } from "../../components/reactbits/AnimatedContent";
import { FadeContent } from "../../components/reactbits/FadeContent";
import { GlareHover } from "../../components/reactbits/GlareHover";
import { faNum } from "../../lib/format";
import { CycleCalendarTab } from "./cycle/CycleCalendarTab";
import {
  CycleEntryModal,
  CyclePeriodModal,
  CycleSettingsPanel,
  JalaliKeySelect,
} from "./cycle/CycleEditors";
import { CycleReferenceWheel } from "./cycle/CycleReferenceWheel";
import { CycleReportsTab } from "./cycle/CycleReportsTab";
import { CYCLE_PHASE_GUIDES, CyclePhaseId } from "./cycle/cycleCalculation";
import {
  CYCLE_CATEGORY_MAP,
  CycleCategoryId,
  CycleDocument,
  CycleJournalEntry,
  EMPTY_ENTRY,
  FLOW_NAMES,
  FlowLevel,
  JournalPeriod,
  clearCycleDoc,
  defaultCycleDoc,
  deleteJournalPeriod,
  getJournalForecast,
  getJournalPeriods,
  getObservedBleedingDays,
  isCycleEntryEmpty,
  readCycleDoc,
  saveFlowBatch,
  saveJournalEntry,
  saveJournalPeriod,
  writeCycleDoc,
} from "./cycle/cycleStore";
import {
  SSR_TODAY_KEY,
  addDaysToKey,
  formatJalaliFull,
  formatJalaliShort,
  localDateKey,
} from "./wellness/jalaliCalendar";

type CycleTabId = "overview" | "calendar" | "reports" | "settings";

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
 * Complete Menstrual Cycle («چرخه قاعدگی») section faithfully mirroring
 * `NouraFlutterApp` (`lib/data/cycle.dart`, `lib/data/cycle_journal.dart`, `lib/screens/cycle/cycle_reference_page.dart`).
 */
export const CycleStandaloneSection: React.FC<{ embedded?: boolean }> = ({
  embedded = false,
}) => {
  const [todayKey, setTodayKey] = useState(SSR_TODAY_KEY);
  const [selectedKey, setSelectedKey] = useState(SSR_TODAY_KEY);
  const [doc, setDoc] = useState<CycleDocument>(() => defaultCycleDoc());
  const [hydrated, setHydrated] = useState(false);

  const [tab, setTab] = useState<CycleTabId>("overview");
  const [selectedPhase, setSelectedPhase] = useState<CyclePhaseId>("menstrual");
  const [basisOpen, setBasisOpen] = useState(false);

  // Onboarding state matching `CycleSetup` in `cycle_reference_page.dart`
  const [setupStep, setSetupStep] = useState<0 | 1 | 2>(0);
  const [setupPredict, setSetupPredict] = useState(true);
  const [setupHasLastStart, setSetupHasLastStart] = useState(true);
  const [setupLastStartKey, setSetupLastStartKey] = useState(() =>
    addDaysToKey(SSR_TODAY_KEY, -12)
  );
  const [setupCycleLen, setSetupCycleLen] = useState(28);
  const [setupPeriodLen, setSetupPeriodLen] = useState(5);
  const [setupError, setSetupError] = useState<string | null>(null);

  // Active modals
  const [periodModal, setPeriodModal] = useState<{
    open: boolean;
    editing: JournalPeriod | null;
  }>({ open: false, editing: null });
  const [entryModalDateKey, setEntryModalDateKey] = useState<string | null>(null);

  // Hydrate client date and device-local storage safely after mount (prevents SSR #423)
  useEffect(() => {
    const liveToday = localDateKey(new Date());
    setTodayKey(liveToday);
    setSelectedKey(liveToday);
    setSetupLastStartKey(addDaysToKey(liveToday, -12));
    setDoc(readCycleDoc());
    setHydrated(true);
  }, []);

  const updateDoc = (next: CycleDocument) => {
    setDoc(next);
    if (hydrated) {
      writeCycleDoc(next);
    }
  };

  const forecast = useMemo(
    () => getJournalForecast(doc, selectedKey, todayKey),
    [doc, selectedKey, todayKey]
  );

  // Keep inspected 4-phase guide aligned when forecast updates
  useEffect(() => {
    if (forecast?.highlightPhase) {
      setSelectedPhase(forecast.highlightPhase);
    }
  }, [forecast?.highlightPhase]);

  const observedDays = useMemo(() => getObservedBleedingDays(doc), [doc]);
  const pastAnchors = useMemo(
    () => doc.starts.filter((s) => s <= selectedKey),
    [doc.starts, selectedKey]
  );
  const currentAnchorKey =
    forecast?.anchorKey ??
    (pastAnchors.length > 0 ? pastAnchors[pastAnchors.length - 1] : null);

  const selectedEntry = doc.days[selectedKey] ?? EMPTY_ENTRY;
  const isToday = selectedKey === todayKey;
  const isFuture = selectedKey > todayKey;

  // Onboarding finish handler
  const handleCompleteSetup = () => {
    setSetupError(null);
    let next = defaultCycleDoc();
    next = {
      ...next,
      cycleLen: setupCycleLen,
      periodLen: setupPeriodLen,
      preferences: {
        ...next.preferences,
        started: true,
        predictions: setupPredict && setupHasLastStart,
      },
    };

    if (setupPredict && setupHasLastStart) {
      const res = saveJournalPeriod({
        doc: next,
        start: setupLastStartKey,
        end: null,
        todayKey,
      });
      if (res.error) {
        setSetupError(res.error);
        return;
      }
      next = res.doc;
    }

    updateDoc(next);
    setSetupStep(0);
    setTab("overview");
  };

  const handleSavePeriod = (params: {
    start: string;
    end: string | null;
    replaces: string | null;
    excluded: boolean;
  }): string | null => {
    const res = saveJournalPeriod({
      doc,
      start: params.start,
      end: params.end,
      replaces: params.replaces,
      excluded: params.excluded,
      todayKey,
    });
    if (res.error) return res.error;
    updateDoc(res.doc);
    return null;
  };

  const handleDeletePeriod = (start: string) => {
    updateDoc(deleteJournalPeriod(doc, start));
  };

  const handleSaveEntry = (dateKey: string, entry: CycleJournalEntry): string | null => {
    const res = saveJournalEntry({ doc, dateKey, entry, todayKey });
    if (res.error) return res.error;
    updateDoc(res.doc);
    return null;
  };

  const handleSaveFlowBatch = (changes: Record<string, FlowLevel | null>): string | null => {
    const res = saveFlowBatch({ doc, changes, todayKey });
    if (res.error) return res.error;
    updateDoc(res.doc);
    return null;
  };

  const handleDeactivateAll = () => {
    const cleared = clearCycleDoc();
    setDoc(cleared);
    setTab("overview");
    setSetupStep(0);
  };

  // Current period editing helper for the main CTA
  const latestPeriod = useMemo(() => {
    const periods = getJournalPeriods(doc).filter((p) => p.start <= selectedKey);
    return periods.length > 0 ? periods[periods.length - 1] : null;
  }, [doc, selectedKey]);

  const surenessText = useMemo(() => {
    if (!forecast) return "";
    if (forecast.variable) {
      return "طول چرخه‌های ثبت‌شده‌ی شما بیش از ۷ روز با هم فرق دارد؛ تاریخ‌ها ممکن است چند روز جابه‌جا شوند.";
    }
    if (forecast.samples >= 2) {
      return `برآورد بر پایه‌ی میانگین ${faNum(forecast.samples)} چرخه‌ی ثبت‌شده‌ی شما (${faNum(forecast.length)} روز) است.`;
    }
    return "برآورد بر پایه‌ی طول چرخه‌ای است که وارد کرده‌اید؛ با ثبت قاعدگی‌های بعدی دقیق‌تر می‌شود.";
  }, [forecast]);

  const content = (
    <AnimatedContent distance={24} duration={560}>
      <GlareHover glareColor="rgba(219, 39, 119, 0.1)" className="rounded-[2.25rem]">
        <div
          data-cycle-pink-card="true"
          className="overflow-hidden rounded-[2.25rem] border p-5 sm:p-8 lg:p-10"
          style={{
            background:
              "linear-gradient(155deg, rgba(255, 251, 253, 0.97) 0%, rgba(252, 228, 238, 0.72) 55%, rgba(246, 206, 223, 0.52) 100%)",
            borderColor: "rgba(184, 59, 104, 0.3)",
          }}
        >
          {/* ── Top Header Row ── */}
          <div
            className="flex flex-wrap items-center justify-between gap-4 border-b pb-6"
            style={{ borderColor: "var(--hairline)" }}
          >
            <div className="flex items-center gap-3.5">
              <CycleOrbitalMark />
              <div>
                <div className="text-xs font-extrabold text-[#9C3058]">
                  پایش چرخه (اختیاری و محرمانه)
                </div>
                <h3 className="font-persian text-2xl font-black text-ink-1 sm:text-3xl">
                  پایش چرخه‌ی قاعدگی
                </h3>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-persian text-xs font-extrabold"
                style={{
                  background: "var(--surface-page)",
                  borderColor: "rgba(184, 59, 104, 0.28)",
                  color: "#9C3058",
                }}
              >
                <Lock className="h-3.5 w-3.5" />
                <span>فقط روی دستگاه شما</span>
              </span>

              {doc.preferences.started && (
                <button
                  type="button"
                  onClick={() =>
                    setTab((prev) => (prev === "settings" ? "overview" : "settings"))
                  }
                  aria-label="تنظیمات چرخه"
                  data-cycle-tab="settings"
                  className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-persian text-xs font-extrabold transition-colors"
                  style={{
                    background: tab === "settings" ? "#B83B68" : "var(--surface-page)",
                    borderColor:
                      tab === "settings" ? "#B83B68" : "var(--hairline-strong)",
                    color: tab === "settings" ? "#FFFFFF" : "var(--ink-1)",
                  }}
                >
                  <Settings className="h-3.5 w-3.5" />
                  <span>تنظیمات</span>
                </button>
              )}
            </div>
          </div>

          {/* ── NOT ACTIVATED: FAITHFUL 3-STEP OPT-IN ONBOARDING (`CycleSetup`) ── */}
          {!doc.preferences.started ? (
            <div className="mt-8 space-y-6" data-cycle-setup="true">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#B83B68]/10 px-3 py-1 font-persian text-xs font-black text-[#9C3058]">
                  گام {faNum(setupStep + 1)} از ۳
                </span>
                <div className="flex items-center gap-1.5">
                  {[0, 1, 2].map((s) => (
                    <span
                      key={s}
                      className="h-1.5 w-7 rounded-full transition-colors"
                      style={{
                        background:
                          s <= setupStep ? "#B83B68" : "rgba(184, 59, 104, 0.18)",
                      }}
                    />
                  ))}
                </div>
              </div>

              {setupStep === 0 && (
                <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-7">
                    <h4 className="font-persian text-2xl font-black text-ink-1 sm:text-3xl">
                      چرخه‌ی خود را بهتر بشناسید
                    </h4>
                    <p className="font-persian text-sm font-medium leading-relaxed text-ink-2 sm:text-base">
                      روزهای قاعدگی و تجربه‌های روزانه را ثبت کنید، تقویم فارسی را مرور کنید و روند طول چرخه‌ها را ببینید. هیچ داده‌ای پیش‌فرض فرض نمی‌شود؛ تنها در صورت انتخاب شما فعال می‌شود.
                    </p>
                    <div
                      className="flex items-start gap-3 rounded-2xl border p-4"
                      style={{
                        background: "var(--surface-page)",
                        borderColor: "var(--hairline-strong)",
                      }}
                    >
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0D424D]" />
                      <p className="font-persian text-xs font-semibold leading-relaxed text-ink-2">
                        ثبت‌ها فقط در حافظه‌ی همین دستگاه می‌مانند و به سرویس‌های هوش مصنوعی فرستاده نمی‌شوند. هر زمان می‌توانید موقتاً متوقف یا کاملاً حذف کنید.
                      </p>
                    </div>
                  </div>

                  <div
                    className="flex flex-col items-stretch justify-center gap-3 rounded-[1.75rem] border p-6 lg:col-span-5"
                    style={{
                      background: "var(--surface-page)",
                      borderColor: "var(--hairline-strong)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setSetupStep(1)}
                      data-cycle-activate-btn="true"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#B83B68] px-6 py-3.5 font-persian text-sm font-black text-white shadow-sm hover:opacity-95"
                    >
                      <Power className="h-4 w-4" />
                      <span>شروع تنظیمات و فعال‌سازی</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSetupPredict(true);
                        setSetupHasLastStart(true);
                        setSetupLastStartKey(addDaysToKey(todayKey, -12));
                        setSetupCycleLen(28);
                        setSetupPeriodLen(5);
                        // Immediately activate with last period 12 days ago
                        const next = saveJournalPeriod({
                          doc: {
                            ...defaultCycleDoc(),
                            cycleLen: 28,
                            periodLen: 5,
                            preferences: {
                              ...defaultCycleDoc().preferences,
                              started: true,
                              predictions: true,
                            },
                          },
                          start: addDaysToKey(todayKey, -12),
                          end: addDaysToKey(todayKey, -8),
                          todayKey,
                        });
                        updateDoc(next.doc);
                      }}
                      data-cycle-quick-start="true"
                      className="rounded-full border px-5 py-2.5 font-persian text-xs font-extrabold text-[#9C3058] hover:bg-[#B83B68]/5"
                      style={{ borderColor: "rgba(184, 59, 104, 0.35)" }}
                    >
                      شروع سریع با اطلاعات چرخه‌ی فعلی
                    </button>
                  </div>
                </div>
              )}

              {setupStep === 1 && (
                <div className="space-y-5">
                  <h4 className="font-persian text-xl font-black text-ink-1">
                    می‌خواهید چطور پیگیری کنید؟
                  </h4>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setSetupPredict(true)}
                      data-cycle-mode="predict"
                      className="rounded-2xl border p-5 text-right transition-all"
                      style={{
                        background: setupPredict
                          ? "rgba(184, 59, 104, 0.1)"
                          : "var(--surface-page)",
                        borderColor: setupPredict ? "#B83B68" : "var(--hairline-strong)",
                      }}
                    >
                      <span className="block font-persian text-sm font-black text-ink-1">
                        قاعدگی همراه با پیش‌بینی
                      </span>
                      <span className="mt-1.5 block font-persian text-xs font-medium leading-relaxed text-ink-2">
                        برآورد تاریخ قاعدگی بعدی و مراحل چرخه روی دایره و تقویم نمایش داده می‌شود.
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSetupPredict(false)}
                      data-cycle-mode="journal-only"
                      className="rounded-2xl border p-5 text-right transition-all"
                      style={{
                        background: !setupPredict
                          ? "rgba(184, 59, 104, 0.1)"
                          : "var(--surface-page)",
                        borderColor: !setupPredict ? "#B83B68" : "var(--hairline-strong)",
                      }}
                    >
                      <span className="block font-persian text-sm font-black text-ink-1">
                        فقط دفتر روزانه؛ بدون پیش‌بینی
                      </span>
                      <span className="mt-1.5 block font-persian text-xs font-medium leading-relaxed text-ink-2">
                        اگر تاریخ شروع را نمی‌دانید یا فقط ثبت تجربه‌ها و علائم روزانه را می‌خواهید.
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setSetupStep(0)}
                      className="rounded-full px-4 py-2 font-persian text-xs font-bold text-ink-3"
                    >
                      مرحله‌ی قبل
                    </button>
                    <button
                      type="button"
                      onClick={() => setSetupStep(2)}
                      className="rounded-full bg-[#B83B68] px-6 py-2.5 font-persian text-xs font-black text-white"
                    >
                      ادامه
                    </button>
                  </div>
                </div>
              )}

              {setupStep === 2 && (
                <div className="space-y-5">
                  <h4 className="font-persian text-xl font-black text-ink-1">
                    از اطلاعاتی که می‌دانید شروع کنیم
                  </h4>

                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    <div
                      className="space-y-4 rounded-2xl border p-5"
                      style={{
                        background: "var(--surface-page)",
                        borderColor: "var(--hairline-strong)",
                      }}
                    >
                      <label className="flex cursor-pointer items-center justify-between gap-2">
                        <span className="font-persian text-xs font-black text-ink-1">
                          تاریخ شروع آخرین قاعدگی را می‌دانم
                        </span>
                        <input
                          type="checkbox"
                          checked={setupHasLastStart}
                          onChange={(e) => setSetupHasLastStart(e.target.checked)}
                          className="h-4 w-4 accent-[#B83B68]"
                        />
                      </label>

                      {setupHasLastStart && (
                        <JalaliKeySelect
                          label="شروع آخرین قاعدگی"
                          valueKey={setupLastStartKey}
                          onChangeKey={(k) => {
                            setSetupLastStartKey(k);
                            setSetupError(null);
                          }}
                          testIdPrefix="setup-start"
                        />
                      )}
                    </div>

                    <div
                      className="space-y-4 rounded-2xl border p-5"
                      style={{
                        background: "var(--surface-page)",
                        borderColor: "var(--hairline-strong)",
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-persian text-xs font-black text-ink-1">
                          طول معمول چرخه
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setSetupCycleLen((v) => Math.max(15, v - 1))
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
                            style={{ borderColor: "var(--hairline-strong)" }}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-16 text-center font-persian text-xs font-black">
                            {faNum(setupCycleLen)} روز
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setSetupCycleLen((v) => Math.min(90, v + 1))
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
                            style={{ borderColor: "var(--hairline-strong)" }}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="font-persian text-xs font-black text-ink-1">
                          طول معمول قاعدگی
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setSetupPeriodLen((v) => Math.max(1, v - 1))
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
                            style={{ borderColor: "var(--hairline-strong)" }}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-16 text-center font-persian text-xs font-black">
                            {faNum(setupPeriodLen)} روز
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setSetupPeriodLen((v) => Math.min(15, v + 1))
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

                  {setupError && (
                    <p className="rounded-xl bg-[#B83B68]/10 px-3 py-2 font-persian text-xs font-bold text-[#9C3058]">
                      {setupError}
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setSetupStep(1)}
                      className="rounded-full px-4 py-2 font-persian text-xs font-bold text-ink-3"
                    >
                      مرحله‌ی قبل
                    </button>
                    <button
                      type="button"
                      onClick={handleCompleteSetup}
                      data-cycle-finish-setup="true"
                      className="inline-flex items-center gap-2 rounded-full bg-[#B83B68] px-6 py-2.5 font-persian text-xs font-black text-white"
                    >
                      <Check className="h-4 w-4" />
                      <span>شروع پیگیری</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* ── ACTIVE TRACKER VIEW (exact 3 tabs + Settings mirroring Android app) ── */
            <div className="mt-6 space-y-6" data-cycle-active="true">
              {/* Paused Banner */}
              {doc.preferences.paused && (
                <div
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4"
                  style={{
                    background: "rgba(184, 59, 104, 0.08)",
                    borderColor: "rgba(184, 59, 104, 0.25)",
                  }}
                >
                  <div>
                    <span className="block font-persian text-xs font-black text-[#9C3058]">
                      پیگیری موقتاً متوقف است
                    </span>
                    <span className="font-persian text-[11px] font-medium text-ink-2">
                      ثبت‌های قبلی شما محفوظ‌اند؛ پیش‌بینی‌ها غیرفعال شده‌اند.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateDoc({
                        ...doc,
                        preferences: { ...doc.preferences, paused: false },
                      })
                    }
                    className="rounded-full bg-[#B83B68] px-4 py-1.5 font-persian text-xs font-black text-white"
                  >
                    ادامه‌ی پیگیری
                  </button>
                </div>
              )}

              {/* Primary 3-Tab Segmented Navigation (چرخه / تقویم / گزارش) */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  className="inline-flex rounded-full border p-1"
                  style={{
                    background: "var(--surface-page)",
                    borderColor: "var(--hairline-strong)",
                  }}
                  role="tablist"
                  aria-label="بخش‌های پایش چرخه"
                >
                  {(
                    [
                      ["overview", "چرخه"],
                      ["calendar", "تقویم"],
                      ["reports", "گزارش"],
                    ] as [CycleTabId, string][]
                  ).map(([id, label]) => {
                    const active = tab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        data-cycle-tab={id}
                        onClick={() => setTab(id)}
                        className="rounded-full px-5 py-2 font-persian text-xs font-black transition-colors sm:text-sm"
                        style={{
                          background: active ? "rgba(184, 59, 104, 0.14)" : "transparent",
                          color: active ? "#9C3058" : "var(--ink-2)",
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Date Navigator */}
                {tab !== "reports" && tab !== "settings" && (
                  <div
                    className="flex items-center gap-1.5 rounded-full border px-2 py-1"
                    style={{
                      background: "var(--surface-page)",
                      borderColor: "var(--hairline-strong)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedKey((k) => addDaysToKey(k, -1))}
                      aria-label="روز قبل"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ink-2 hover:bg-black/[0.04]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <span className="px-2 font-persian text-xs font-extrabold text-ink-1">
                      {formatJalaliFull(selectedKey)}
                    </span>
                    {!isToday && (
                      <button
                        type="button"
                        onClick={() => setSelectedKey(todayKey)}
                        className="rounded-full bg-[#B83B68]/10 px-2.5 py-0.5 font-persian text-[11px] font-black text-[#B83B68]"
                      >
                        امروز
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedKey((k) => addDaysToKey(k, 1))}
                      aria-label="روز بعد"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ink-2 hover:bg-black/[0.04]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* ── TAB 1: چرخه (OVERVIEW) ── */}
              <FadeContent key={tab} duration={360}>
              {tab === "overview" && (
                <div className="space-y-6" data-cycle-tab-view="overview">
                  {/* Top Summary Strip + Segmented Wheel */}
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Left KPI Overview & Next Period Forecast */}
                    <div
                      className="flex flex-col justify-between space-y-5 rounded-[1.75rem] border p-5 sm:p-6 lg:col-span-5"
                      style={{
                        background: "var(--surface-page)",
                        borderColor: "var(--hairline-strong)",
                      }}
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-persian text-sm font-black text-ink-1">
                            وضعیت چرخه‌ی شما
                          </span>
                          {forecast ? (
                            <span className="rounded-full bg-[#B83B68]/10 px-2.5 py-1 font-persian text-[11px] font-extrabold text-[#9C3058]">
                              {forecast.until < 0 ? "برآورد گذشته" : "برآورد فعال"}
                            </span>
                          ) : (
                            <span className="rounded-full bg-black/[0.05] px-2.5 py-1 font-persian text-[11px] font-bold text-ink-3">
                              دفتر روزانه
                            </span>
                          )}
                        </div>

                        {/* Metrics Grid */}
                        <div className="grid grid-cols-2 gap-3">
                          <div
                            className="rounded-2xl border p-3.5"
                            style={{ borderColor: "var(--hairline)" }}
                          >
                            <span className="block font-persian text-[11px] font-bold text-ink-3">
                              روز و وضعیت فعلی
                            </span>
                            <span className="mt-1 block font-persian text-base font-black text-ink-1">
                              {forecast
                                ? `روز ${faNum(forecast.day)}`
                                : currentAnchorKey
                                  ? "چرخه ثبت‌شده"
                                  : "ثبت نشده"}
                            </span>
                            <span className="mt-0.5 block font-persian text-[11px] font-bold text-[#B83B68]">
                              {observedDays.has(selectedKey)
                                ? "خونریزی ثبت‌شده"
                                : forecast
                                  ? forecast.phase === "late"
                                    ? `${faNum(forecast.lateDays)} روز تأخیر`
                                    : CYCLE_PHASE_GUIDES[forecast.highlightPhase].label
                                  : "بدون پیش‌بینی"}
                            </span>
                          </div>

                          <div
                            className="rounded-2xl border p-3.5"
                            style={{ borderColor: "var(--hairline)" }}
                          >
                            <span className="block font-persian text-[11px] font-bold text-ink-3">
                              قاعدگی بعدی (تخمینی)
                            </span>
                            <span className="mt-1 block font-persian text-sm font-black text-ink-1">
                              {forecast
                                ? forecast.until < 0
                                  ? "تأخیر در ثبت"
                                  : formatJalaliShort(forecast.nextKey)
                                : "غیرفعال"}
                            </span>
                            <span className="mt-0.5 block font-persian text-[11px] font-bold text-[#0D424D]">
                              {forecast
                                ? forecast.until < 0
                                  ? `${faNum(-forecast.until)} روز پس از برآورد`
                                  : forecast.until === 0
                                    ? "امروز (برآورد)"
                                    : `${faNum(forecast.until)} روز مانده`
                                : "فقط ثبت دستی"}
                            </span>
                          </div>

                          <div
                            className="rounded-2xl border p-3.5"
                            style={{ borderColor: "var(--hairline)" }}
                          >
                            <span className="block font-persian text-[11px] font-bold text-ink-3">
                              طول چرخه
                            </span>
                            <span className="mt-1 block font-persian text-sm font-black text-ink-1">
                              {faNum(forecast?.length ?? doc.cycleLen)} روز
                            </span>
                            <span className="mt-0.5 block font-persian text-[10.5px] font-medium text-ink-3">
                              {forecast && forecast.samples >= 2 && !forecast.manualCycle
                                ? "میانگین چرخه‌های ثبت‌شده"
                                : "مقدار واردشده"}
                            </span>
                          </div>

                          <div
                            className="rounded-2xl border p-3.5"
                            style={{ borderColor: "var(--hairline)" }}
                          >
                            <span className="block font-persian text-[11px] font-bold text-ink-3">
                              مدت قاعدگی
                            </span>
                            <span className="mt-1 block font-persian text-sm font-black text-ink-1">
                              {faNum(forecast?.periodLength ?? doc.periodLen)} روز
                            </span>
                            <span className="mt-0.5 block font-persian text-[10.5px] font-medium text-ink-3">
                              {forecast && forecast.periodSamples >= 2 && !forecast.manualPeriod
                                ? "میانگین دوره‌های ثبت‌شده"
                                : "مقدار معمول"}
                            </span>
                          </div>
                        </div>

                        {surenessText && (
                          <p className="font-persian text-xs font-medium leading-relaxed text-ink-3">
                            {surenessText}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2.5 pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            setPeriodModal({
                              open: true,
                              editing: null,
                            })
                          }
                          data-cycle-log-period-btn="true"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FE8B03] px-5 py-3 font-persian text-xs font-black text-white hover:opacity-95 sm:text-sm"
                        >
                          <Droplets className="h-4 w-4" />
                          <span>ثبت قاعدگی جدید</span>
                        </button>

                        {latestPeriod && (
                          <button
                            type="button"
                            onClick={() =>
                              setPeriodModal({
                                open: true,
                                editing: latestPeriod,
                              })
                            }
                            data-cycle-edit-latest-period-btn="true"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2 font-persian text-xs font-extrabold text-[#9C3058] hover:bg-[#B83B68]/5"
                            style={{ borderColor: "rgba(184, 59, 104, 0.3)" }}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>
                              ویرایش قاعدگی {formatJalaliShort(latestPeriod.start)}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Right Wheel & 4-Phase Interactive Guide */}
                    <div
                      className="rounded-[1.75rem] border p-5 sm:p-6 lg:col-span-7"
                      style={{
                        background: "var(--surface-page)",
                        borderColor: "var(--hairline-strong)",
                      }}
                    >
                      {!currentAnchorKey ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                          <Calendar className="mb-3 h-9 w-9 text-[#B83B68]" />
                          <h4 className="font-persian text-base font-black text-ink-1">
                            تاریخ شروع قاعدگی ثبت نشده است
                          </h4>
                          <p className="mt-1.5 max-w-md font-persian text-xs leading-relaxed text-ink-3">
                            ثبت تجربه‌های روزانه و علائم همچنان فعال است؛ برای مشاهده‌ی نمودار دایره‌ای و برآورد فازها، تاریخ شروع قاعدگی را ثبت کنید.
                          </p>
                        </div>
                      ) : (
                        <CycleReferenceWheel
                          doc={doc}
                          forecast={forecast}
                          anchorKey={currentAnchorKey}
                          selectedKey={selectedKey}
                          todayKey={todayKey}
                          onSelectDate={setSelectedKey}
                          selectedPhase={selectedPhase}
                          onSelectPhase={setSelectedPhase}
                        />
                      )}
                    </div>
                  </div>

                  {/* Selected Day Symptom & Experience Card */}
                  <div
                    className="flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] border p-5 sm:p-6"
                    style={{
                      background: "var(--surface-page)",
                      borderColor: "var(--hairline-strong)",
                    }}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Heart className="h-4 w-4 text-[#B83B68]" />
                        <h4 className="font-persian text-sm font-black text-ink-1 sm:text-base">
                          {isToday
                            ? "ثبت علائم و حال‌وهوای امروز"
                            : `ثبت علائم برای ${formatJalaliShort(selectedKey)}`}
                        </h4>
                      </div>

                      {isCycleEntryEmpty(selectedEntry) ? (
                        <p className="font-persian text-xs font-medium text-ink-3">
                          {isFuture
                            ? "ثبت تجربه برای تاریخ آینده امکان‌پذیر نیست."
                            : "هنوز موردی ثبت نشده است. درد، حال‌وهوا، انرژی، خواب، گوارش، اشتها و یادداشت را ثبت کنید."}
                        </p>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {selectedEntry.flow && (
                            <span className="rounded-full bg-[#B83B68] px-2.5 py-0.5 font-persian text-[11px] font-extrabold text-white">
                              خونریزی: {FLOW_NAMES[selectedEntry.flow]}
                            </span>
                          )}
                          {Object.entries(selectedEntry.categories).map(([catId, vals]) =>
                            (vals ?? []).map((optKey) => (
                              <span
                                key={`${catId}:${optKey}`}
                                className="rounded-full border px-2.5 py-0.5 font-persian text-[11px] font-bold text-ink-1"
                                style={{
                                  background: "var(--surface-card, #FFF8F0)",
                                  borderColor: "var(--hairline)",
                                }}
                              >
                                {CYCLE_CATEGORY_MAP[catId as CycleCategoryId]?.options[optKey] ??
                                  optKey}
                              </span>
                            ))
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isFuture}
                      onClick={() => setEntryModalDateKey(selectedKey)}
                      data-cycle-open-entry-modal="true"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#B83B68] px-5 py-2.5 font-persian text-xs font-black text-white disabled:opacity-45"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>
                        {isCycleEntryEmpty(selectedEntry)
                          ? "ثبت علائم این روز"
                          : "ویرایش علائم"}
                      </span>
                    </button>
                  </div>

                  {/* Prediction Basis & Non-contraception Warning Disclosure */}
                  <div
                    className="rounded-2xl border p-4"
                    style={{
                      background: "var(--surface-page)",
                      borderColor: "var(--hairline)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setBasisOpen((v) => !v)}
                      className="flex w-full items-center justify-between font-persian text-xs font-black text-ink-2"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Info className="h-4 w-4 text-[#B83B68]" />
                        <span>اطلاعات و مبنای پیش‌بینی</span>
                      </span>
                      <span>{basisOpen ? "بستن" : "مشاهده"}</span>
                    </button>

                    {basisOpen && (
                      <div className="mt-3 space-y-1.5 border-t pt-3 font-persian text-xs font-medium leading-relaxed text-ink-3" style={{ borderColor: "var(--hairline)" }}>
                        {forecast ? (
                          <>
                            <p>
                              • طول برآوردشده‌ی چرخه: {faNum(forecast.length)} روز —{" "}
                              {forecast.manualCycle
                                ? "بر پایه‌ی عدد دستی واردشده"
                                : forecast.samples === 0
                                  ? "بر پایه‌ی تنظیمات اولیه"
                                  : `میانگین ${faNum(forecast.samples)} چرخه‌ی ثبت‌شده`}
                            </p>
                            {doc.preferences.fertility && (
                              <p>
                                • پنجره‌ی باروری احتمالی: {formatJalaliShort(forecast.fertileStartKey)} تا{" "}
                                {formatJalaliShort(forecast.fertileEndKey)} (تخمک‌گذاری تخمینی:{" "}
                                {formatJalaliShort(forecast.ovulationKey)})
                              </p>
                            )}
                          </>
                        ) : (
                          <p>• در حالت دفتر روزانه یا توقف موقت، پیش‌بینی چرخه و باروری نمایش داده نمی‌شود.</p>
                        )}
                        <p className="font-bold text-[#9C3058]">
                          <AlertCircle className="ml-1 inline h-3.5 w-3.5" />
                          تاریخ‌های پیش‌بینی‌شده تقریبی‌اند، تایید علمی تخمک‌گذاری محسوب نمی‌شوند و برای پیشگیری از بارداری قابل استفاده نیستند.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── TAB 2: تقویم (CALENDAR) ── */}
              {tab === "calendar" && (
                <CycleCalendarTab
                  doc={doc}
                  selectedKey={selectedKey}
                  todayKey={todayKey}
                  onSelectDate={setSelectedKey}
                  onOpenDayEditor={(k) => setEntryModalDateKey(k)}
                  onSaveFlowBatch={handleSaveFlowBatch}
                />
              )}

              {/* ── TAB 3: گزارش (REPORTS & CHARTS) ── */}
              {tab === "reports" && (
                <CycleReportsTab
                  doc={doc}
                  forecast={forecast}
                  todayKey={todayKey}
                  onAddPeriod={() => setPeriodModal({ open: true, editing: null })}
                  onEditPeriod={(p) => setPeriodModal({ open: true, editing: p })}
                  onDeletePeriod={handleDeletePeriod}
                />
              )}

              {/* ── TAB 4: تنظیمات (SETTINGS) ── */}
              {tab === "settings" && (
                <CycleSettingsPanel
                  doc={doc}
                  onUpdateDoc={updateDoc}
                  onDeactivateAll={handleDeactivateAll}
                />
              )}
              </FadeContent>
            </div>
          )}

          {/* Modals */}
          {periodModal.open && (
            <CyclePeriodModal
              initialKey={selectedKey > todayKey ? todayKey : selectedKey}
              editingPeriod={periodModal.editing}
              initiallyExcluded={
                periodModal.editing
                  ? doc.excluded.includes(periodModal.editing.start)
                  : false
              }
              onClose={() => setPeriodModal({ open: false, editing: null })}
              onSave={handleSavePeriod}
              onDelete={handleDeletePeriod}
            />
          )}

          {entryModalDateKey && (
            <CycleEntryModal
              dateKey={entryModalDateKey}
              initialEntry={doc.days[entryModalDateKey] ?? EMPTY_ENTRY}
              activeCategories={doc.preferences.categories}
              onClose={() => setEntryModalDateKey(null)}
              onSave={handleSaveEntry}
            />
          )}
        </div>
      </GlareHover>
    </AnimatedContent>
  );

  if (embedded) return content;

  return (
    <section
      id="spread-cycle"
      aria-label="پایش چرخه‌ی قاعدگی"
      className="scroll-mt-20 border-b py-14 sm:py-20 lg:py-24"
      style={{ borderColor: "var(--hairline)" }}
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">{content}</div>
    </section>
  );
};
