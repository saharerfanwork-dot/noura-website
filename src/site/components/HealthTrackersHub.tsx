"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  Calendar,
  Clock,
  CornerDownLeft,
  Droplets,
  Moon,
} from "lucide-react";
import { ActivityFitnessSection } from "./activity/ActivityFitnessSection";
import { CycleStandaloneSection } from "./CycleStandaloneSection";
import { CompactFastingSpread } from "./fasting/CompactFastingSpread";
import { SleepStandaloneSection } from "./SleepStandaloneSection";
import { WaterTrackerBoard } from "./water/WaterTrackerBoard";

export type HealthTrackerTabId =
  | "sleep"
  | "cycle"
  | "fasting"
  | "water"
  | "activity";

interface TrackerTabItem {
  id: HealthTrackerTabId;
  labelFa: string;
  anchorId: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const HEALTH_TRACKER_TABS: TrackerTabItem[] = [
  {
    id: "sleep",
    labelFa: "خواب",
    anchorId: "spread-sleep",
    icon: Moon,
  },
  {
    id: "cycle",
    labelFa: "چرخه قاعدگی",
    anchorId: "spread-cycle",
    icon: Calendar,
  },
  {
    id: "fasting",
    labelFa: "فستینگ",
    anchorId: "spread-fasting",
    icon: Clock,
  },
  {
    id: "water",
    labelFa: "آب",
    anchorId: "spread-water",
    icon: Droplets,
  },
  {
    id: "activity",
    labelFa: "ورزش و فعالیت بدنی",
    anchorId: "spread-activity",
    icon: Activity,
  },
];

export const TRACKER_ANCHOR_TO_TAB: Record<string, HealthTrackerTabId> = {
  "spread-sleep": "sleep",
  "spread-cycle": "cycle",
  "spread-fasting": "fasting",
  "spread-water": "water",
  "spread-activity": "activity",
  "spread-steps": "activity",
};

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

/**
 * Computes smooth 3-stop blue progression (Light Sky Blue -> Twilight Blue -> Deep Night Blue)
 * for the Sleep Tracker section based on scroll progress `0..1`.
 */
function interpolateSleepBlueBg(t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  // Top stop: #EDF5FF (237, 245, 255)
  // Mid stop: #B5D1F8 (181, 209, 248)
  // Deep bottom stop: #173463 (23, 52, 99)
  let r: number;
  let g: number;
  let b: number;
  if (clamped < 0.5) {
    const k = clamped * 2;
    r = lerp(237, 181, k);
    g = lerp(245, 209, k);
    b = lerp(255, 248, k);
  } else {
    const k = (clamped - 0.5) * 2;
    r = lerp(181, 23, k);
    g = lerp(209, 52, k);
    b = lerp(248, 99, k);
  }
  const topR = Math.min(255, r + 14);
  const topG = Math.min(255, g + 12);
  const topB = Math.min(255, b + 8);
  return `linear-gradient(180deg, rgb(${topR}, ${topG}, ${topB}) 0%, rgb(${r}, ${g}, ${b}) 100%)`;
}

/**
 * Clue-Inspired Central Health Tracker Navigation Hub (`#health-trackers`):
 * - Clean horizontal tab bar at the top without redundant standalone heading
 * - Applies smooth scroll-based light-blue -> deep-blue transition ONLY when Sleep is active
 * - Applies soft refined pink theme ONLY when Menstrual Cycle is active
 * - Keeps all 5 trackers mounted cleanly so user state never resets on tab switch
 */
export const HealthTrackersHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<HealthTrackerTabId>("sleep");
  const [sleepScrollProgress, setSleepScrollProgress] = useState<number>(0);

  const sectionRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<
    Partial<Record<HealthTrackerTabId, HTMLButtonElement | null>>
  >({});

  const activateTab = useCallback(
    (nextTab: HealthTrackerTabId, opts?: { forceScrollToSection?: boolean }) => {
      setActiveTab(nextTab);

      const btn = tabRefs.current[nextTab];
      if (btn) {
        btn.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest",
        });
      }

      const section = sectionRef.current;
      if (section) {
        const rect = section.getBoundingClientRect();
        if (
          opts?.forceScrollToSection ||
          rect.top < 72 ||
          rect.top > window.innerHeight * 0.7
        ) {
          section.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }

      window.requestAnimationFrame(() => {
        window.dispatchEvent(new Event("resize"));
      });
    },
    []
  );

  // Sync with Hero floating labels (`noura:select-tracker`) and direct hash links
  useEffect(() => {
    const syncFromHash = (scrollToHub: boolean) => {
      const hash = window.location.hash.replace(/^#/, "");
      const mapped = TRACKER_ANCHOR_TO_TAB[hash];
      if (mapped) {
        activateTab(mapped, { forceScrollToSection: scrollToHub });
      }
    };

    const onSelectEvent = (event: Event) => {
      const custom = event as CustomEvent<{ targetId?: string }>;
      const targetId = custom.detail?.targetId;
      if (!targetId) return;
      const mapped = TRACKER_ANCHOR_TO_TAB[targetId];
      if (mapped) {
        activateTab(mapped, { forceScrollToSection: true });
      }
    };

    syncFromHash(false);
    const onHashChange = () => syncFromHash(true);

    window.addEventListener("noura:select-tracker", onSelectEvent);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.removeEventListener("noura:select-tracker", onSelectEvent);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [activateTab]);

  // Smooth scroll-driven blue progression exclusively for active Sleep tab
  useEffect(() => {
    if (activeTab !== "sleep") {
      setSleepScrollProgress(0);
      return;
    }

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setSleepScrollProgress(0.18);
      return;
    }

    let rafId = 0;
    const measure = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const travel = Math.max(220, rect.height * 0.52);
      const raw = (window.innerHeight * 0.35 - rect.top) / travel;
      const clamped = Math.max(0, Math.min(1, raw));
      setSleepScrollProgress((prev) =>
        Math.abs(prev - clamped) > 0.008 ? clamped : prev
      );
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(measure);
      }
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [activeTab]);

  // RTL-aware Left/Right keyboard navigation across tabs
  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowLeft") {
      nextIdx = (idx + 1) % HEALTH_TRACKER_TABS.length;
    } else if (e.key === "ArrowRight") {
      nextIdx =
        (idx - 1 + HEALTH_TRACKER_TABS.length) % HEALTH_TRACKER_TABS.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = HEALTH_TRACKER_TABS.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      const target = HEALTH_TRACKER_TABS[nextIdx];
      activateTab(target.id);
      tabRefs.current[target.id]?.focus();
    }
  };

  const sectionBackground = useMemo(() => {
    if (activeTab === "sleep") {
      return interpolateSleepBlueBg(sleepScrollProgress);
    }
    if (activeTab === "cycle") {
      return "linear-gradient(180deg, #FFF3F6 0%, #FCE7EF 52%, #F8DCE8 100%)";
    }
    return "var(--surface-page)";
  }, [activeTab, sleepScrollProgress]);

  const activeAccentHex =
    activeTab === "cycle"
      ? "#B83B68"
      : activeTab === "sleep"
      ? "#2563EB"
      : "#FE8B03";

  return (
    <section
      ref={sectionRef}
      id="health-trackers"
      data-health-trackers-hub="true"
      data-tracker-theme={activeTab}
      data-sleep-scroll-progress={
        activeTab === "sleep" ? sleepScrollProgress.toFixed(3) : undefined
      }
      aria-label="پایشگرهای سلامت نورا"
      className="scroll-mt-20 border-b py-12 transition-[background] duration-300 sm:py-16 lg:py-20"
      style={{
        background: sectionBackground,
        borderColor: "var(--hairline)",
      }}
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* ── CLUE-INSPIRED HORIZONTAL TRACKER NAVIGATION ─────────────────── */}
        <div className="flex flex-col items-center">
          <nav
            aria-label="انتخاب پایشگر سلامت"
            className="noura-tabs-scroll w-full overflow-x-auto pb-2"
          >
            <div
              role="tablist"
              aria-label="دسته‌بندی پایشگرهای سلامت نورا"
              className="mx-auto flex w-max min-w-full items-center justify-start gap-1.5 rounded-full border border-white/60 bg-white/75 p-1.5 shadow-xs backdrop-blur-md sm:min-w-0 sm:justify-center sm:gap-2"
            >
              {HEALTH_TRACKER_TABS.map((tab, idx) => {
                const isActive = activeTab === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    id={`tracker-tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`tracker-panel-${tab.id}`}
                    tabIndex={isActive ? 0 : -1}
                    data-tracker-tab={tab.id}
                    onClick={() => activateTab(tab.id)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    className={`group relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 font-persian text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FE8B03]/60 sm:px-6 sm:py-3 sm:text-[15px] ${
                      isActive
                        ? "bg-white font-black text-[#1D1A18] shadow-[0_10px_28px_-14px_rgba(13,66,77,0.32)]"
                        : "bg-transparent font-bold text-[#3D3733] hover:bg-white/65 hover:text-[#1D1A18]"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        isActive
                          ? activeTab === "cycle"
                            ? "text-[#B83B68]"
                            : activeTab === "sleep"
                            ? "text-[#1D4ED8]"
                            : "text-[#FE8B03]"
                          : "text-[#5A5550] group-hover:text-[#0D424D]"
                      }`}
                    />
                    <span>{tab.labelFa}</span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-5 -bottom-0.5 h-[2.5px] rounded-full transition-all duration-200"
                      style={{
                        background: isActive ? activeAccentHex : "transparent",
                        opacity: isActive ? 1 : 0,
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

        {/* ── ACTIVE FULL TRACKER STAGE (ALL 5 MOUNTED FOR STATE PRESERVATION) */}
        <div className="mt-7 sm:mt-9 lg:mt-10">
          {/* 1. SLEEP TRACKER (SCROLL-BLUE THEME) */}
          <div
            id="tracker-panel-sleep"
            role="tabpanel"
            aria-labelledby="tracker-tab-sleep"
            aria-hidden={activeTab !== "sleep"}
            data-tracker-panel="sleep"
            className={
              activeTab === "sleep" ? "noura-tab-panel-enter block" : "hidden"
            }
          >
            <SleepStandaloneSection
              embedded
              scrollProgress={sleepScrollProgress}
            />
          </div>

          {/* 2. MENSTRUAL CYCLE TRACKER (PINK THEME) */}
          <div
            id="tracker-panel-cycle"
            role="tabpanel"
            aria-labelledby="tracker-tab-cycle"
            aria-hidden={activeTab !== "cycle"}
            data-tracker-panel="cycle"
            className={
              activeTab === "cycle" ? "noura-tab-panel-enter block" : "hidden"
            }
          >
            <CycleStandaloneSection embedded />
          </div>

          {/* 3. FASTING TRACKER */}
          <div
            id="tracker-panel-fasting"
            role="tabpanel"
            aria-labelledby="tracker-tab-fasting"
            aria-hidden={activeTab !== "fasting"}
            data-tracker-panel="fasting"
            className={
              activeTab === "fasting" ? "noura-tab-panel-enter block" : "hidden"
            }
          >
            <article
              id="spread-fasting"
              className="group mx-auto flex max-w-[860px] scroll-mt-28 flex-col"
            >
              <CompactFastingSpread />

              <div
                className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs sm:text-sm"
                style={{ borderColor: "var(--hairline)" }}
              >
                <div className="font-black text-ink-1">
                  <span className="group-hover:hidden">
                    روزه‌داری متناوب (فستینگ)
                  </span>
                  <span className="hidden items-center gap-1.5 text-teal-brand group-hover:inline-flex">
                    <CornerDownLeft className="h-3.5 w-3.5" />
                    تایمر زنده، برنامه‌ی سفارشی، ثبت احساس روزانه و نمودار روند
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs font-bold">
                  <span className="text-ink-2">الگوهای ۱۲:۱۲ تا ۱۸:۶</span>
                  <span className="text-ink-4">آماده در اپ</span>
                </div>
              </div>
            </article>
          </div>

          {/* 4. WATER TRACKER */}
          <div
            id="tracker-panel-water"
            role="tabpanel"
            aria-labelledby="tracker-tab-water"
            aria-hidden={activeTab !== "water"}
            data-tracker-panel="water"
            className={
              activeTab === "water" ? "noura-tab-panel-enter block" : "hidden"
            }
          >
            <article
              id="spread-water"
              className="group relative mx-auto flex max-w-[860px] scroll-mt-28 flex-col overflow-visible"
            >
              <WaterTrackerBoard />

              <div
                className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs sm:text-sm"
                style={{ borderColor: "var(--hairline)" }}
              >
                <div className="font-black text-ink-1">
                  <span className="group-hover:hidden">شمارش آب روزانه</span>
                  <span className="hidden items-center gap-1.5 text-macro-fat group-hover:inline-flex">
                    <CornerDownLeft className="h-3.5 w-3.5" />
                    ثبت با یک لمس، ظرف‌های متنوع، ویرایش ثبت‌ها و نمودار ۷ روزه
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs font-bold">
                  <span className="text-ink-2">هدف قابل تنظیم</span>
                  <span className="text-ink-4">آماده در اپ</span>
                </div>
              </div>
            </article>
          </div>

          {/* 5. PHYSICAL ACTIVITY & EXERCISE TRACKER */}
          <div
            id="tracker-panel-activity"
            role="tabpanel"
            aria-labelledby="tracker-tab-activity"
            aria-hidden={activeTab !== "activity"}
            data-tracker-panel="activity"
            className={
              activeTab === "activity"
                ? "noura-tab-panel-enter block"
                : "hidden"
            }
          >
            <ActivityFitnessSection />
          </div>
        </div>
      </div>
    </section>
  );
};
