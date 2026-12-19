"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { AnimatedContent } from "../../../components/reactbits/AnimatedContent";
import { DIET_PLANS } from "../../../data/nouraData";
import { KashfDiscoveryHeading } from "../KashfDiscoveryHeading";
import {
  ActiveDietState,
  DietSelectionTool,
  readActiveDiet,
  saveActiveDiet,
} from "./DietSelectionTool";
import { DiscoveryMealPlanner } from "./DiscoveryMealPlanner";

export type DiscoveryViewState =
  | { mode: "landing" }
  | { mode: "diet"; dietId: string | null }
  | { mode: "what-to-eat" };

const VALID_DIET_IDS = new Set(DIET_PLANS.map((d) => d.id));

function parseDiscoveryHash(hash: string): DiscoveryViewState {
  if (hash === "#discover-what-to-eat") {
    return { mode: "what-to-eat" };
  }
  if (hash === "#discover-diet") {
    return { mode: "diet", dietId: null };
  }
  if (hash.startsWith("#discover-diet/")) {
    const id = hash.slice("#discover-diet/".length).trim();
    if (VALID_DIET_IDS.has(id)) {
      return { mode: "diet", dietId: id };
    }
    return { mode: "diet", dietId: null };
  }
  return { mode: "landing" };
}

function viewToHash(view: DiscoveryViewState): string {
  if (view.mode === "what-to-eat") return "#discover-what-to-eat";
  if (view.mode === "diet") {
    return view.dietId ? `#discover-diet/${view.dietId}` : "#discover-diet";
  }
  return "#spreads";
}

function scrollSectionIntoViewIfNeeded() {
  if (typeof document === "undefined") return;
  const el = document.getElementById("spreads");
  if (!el) return;
  const rect = el.getBoundingClientRect();
  if (rect.top < 16 || rect.top > window.innerHeight * 0.55) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/** Minimal balanced-plate line-art emblem in Nora's teal + orange stroke aesthetic. */
const DietPlateEmblem: React.FC = () => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className="h-12 w-12 shrink-0 sm:h-14 sm:w-14"
  >
    <circle cx="32" cy="32" r="24" stroke="#0D424D" strokeWidth="2.1" />
    <circle cx="32" cy="32" r="18" stroke="#FE8B03" strokeWidth="1.6" strokeDasharray="3 3" />
    <path d="M32 14V50" stroke="#0D424D" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M32 32H50" stroke="#0D424D" strokeWidth="1.8" strokeLinecap="round" />
    {/* Leaf motif on left half */}
    <path
      d="M21 37C19 31 21.5 25.5 27 24C27.5 29.5 25.5 34.5 21 37Z"
      stroke="#FE8B03"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Balanced segments indicator on right quadrants */}
    <circle cx="40.5" cy="24" r="3" stroke="#0D424D" strokeWidth="1.8" />
    <path
      d="M37.5 40.5C39 39 42 39 44 40.5"
      stroke="#FE8B03"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

/** Minimal serving-cloche & culinary line-art emblem for «چی بخورم؟». */
const WhatToEatClocheEmblem: React.FC = () => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className="h-12 w-12 shrink-0 sm:h-14 sm:w-14"
  >
    <path
      d="M14 40C14 29.5066 22.0589 21 32 21C41.9411 21 50 29.5066 50 40"
      stroke="#FE8B03"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path d="M10 40H54" stroke="#0D424D" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M14 45.5H50" stroke="#0D424D" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="32" cy="16.5" r="2.8" stroke="#FE8B03" strokeWidth="1.9" />
    <path
      d="M22.5 32.5C24 28.5 27.5 26 32 25.5"
      stroke="#FE8B03"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeOpacity="0.7"
    />
    {/* Subtle aroma curves */}
    <path
      d="M21 15C21 12.8 22.5 11.8 22.5 9.8M43 15C43 12.8 41.5 11.8 41.5 9.8"
      stroke="#0D424D"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeOpacity="0.55"
    />
  </svg>
);

/**
 * Nora Discovery («کشف») Two-Tool Interactive Hub:
 * 1. Minimal landing view with only «انتخاب رژیم غذایی» and «چی بخورم؟» entry cards.
 * 2. Dedicated Tool 1 view (9 real diets from the Nora app + 30-day selection).
 * 3. Dedicated Tool 2 view (full existing `DiscoveryMealPlanner` with preserved state).
 *
 * Syncs with browser history (`pushState` / `popstate` + URL hashes) so both in-UI
 * Back buttons and browser Back/Forward work cleanly without page reloads.
 */
export const DiscoveryHub: React.FC = () => {
  const [view, setView] = useState<DiscoveryViewState>({ mode: "landing" });
  const [activeDiet, setActiveDiet] = useState<ActiveDietState | null>(null);

  // Read persisted diet + deep-link hash safely on client mount (prevents SSR hydration mismatch)
  useEffect(() => {
    setActiveDiet(readActiveDiet());

    const initialHash = window.location.hash;
    if (initialHash.startsWith("#discover-")) {
      const parsed = parseDiscoveryHash(initialHash);
      setView(parsed);
      requestAnimationFrame(() => scrollSectionIntoViewIfNeeded());
    }

    const syncFromHash = () => {
      const next = parseDiscoveryHash(window.location.hash);
      setView(next);
      if (window.location.hash.startsWith("#discover-")) {
        requestAnimationFrame(() => scrollSectionIntoViewIfNeeded());
      }
    };

    const onOpenToolEvent = (event: Event) => {
      const custom = event as CustomEvent<{ mode?: "diet" | "what-to-eat" }>;
      const mode = custom.detail?.mode;
      if (!mode) return;
      const nextView: DiscoveryViewState =
        mode === "what-to-eat"
          ? { mode: "what-to-eat" }
          : { mode: "diet", dietId: null };
      setView(nextView);
      const nextHash = viewToHash(nextView);
      if (window.location.hash !== nextHash) {
        window.history.pushState({ discoveryStep: mode }, "", nextHash);
      }
      window.requestAnimationFrame(() => {
        document
          .getElementById("spreads")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    };

    window.addEventListener("popstate", syncFromHash);
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("noura:open-discovery-tool", onOpenToolEvent);
    return () => {
      window.removeEventListener("popstate", syncFromHash);
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("noura:open-discovery-tool", onOpenToolEvent);
    };
  }, []);

  const navigateForward = useCallback((nextView: DiscoveryViewState) => {
    setView(nextView);
    if (typeof window !== "undefined") {
      const nextHash = viewToHash(nextView);
      const step =
        nextView.mode === "what-to-eat"
          ? "what-to-eat"
          : nextView.mode === "diet"
            ? nextView.dietId
              ? "detail"
              : "list"
            : "landing";
      if (window.location.hash !== nextHash) {
        window.history.pushState({ discoveryStep: step }, "", nextHash);
      }
    }
    requestAnimationFrame(() => scrollSectionIntoViewIfNeeded());
  }, []);

  const handleBackToLanding = useCallback(() => {
    if (typeof window !== "undefined") {
      const step = window.history.state?.discoveryStep;
      if (step === "list" || step === "what-to-eat") {
        window.history.back();
        return;
      }
    }
    setView({ mode: "landing" });
    if (typeof window !== "undefined" && window.location.hash.startsWith("#discover-")) {
      window.history.replaceState(null, "", "#spreads");
    }
    requestAnimationFrame(() => scrollSectionIntoViewIfNeeded());
  }, []);

  const handleBackToDietList = useCallback(() => {
    if (typeof window !== "undefined" && window.history.state?.discoveryStep === "detail") {
      window.history.back();
      return;
    }
    setView({ mode: "diet", dietId: null });
    if (typeof window !== "undefined") {
      window.history.replaceState({ discoveryStep: "list" }, "", "#discover-diet");
    }
    requestAnimationFrame(() => scrollSectionIntoViewIfNeeded());
  }, []);

  const handleChooseDiet = useCallback((id: string | null) => {
    const saved = saveActiveDiet(id);
    setActiveDiet(saved);
  }, []);

  const activeDietName = useMemo(() => {
    if (!activeDiet) return null;
    return DIET_PLANS.find((d) => d.id === activeDiet.id)?.nameFa ?? null;
  }, [activeDiet]);

  return (
    <div className="space-y-8">
      {/* ── LANDING VIEW: «کشف» HEADING + EXACTLY TWO TOOL ENTRY CARDS ── */}
      {view.mode === "landing" && (
        <div className="space-y-8 sm:space-y-10" data-discovery-view="landing">
          <KashfDiscoveryHeading />

          <AnimatedContent distance={22} duration={540}>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-7">
              {/* TOOL 1: انتخاب رژیم غذایی */}
              <button
                type="button"
                onClick={() => navigateForward({ mode: "diet", dietId: null })}
                data-discovery-tool="diet"
                className="group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border p-6 text-right transition-all duration-200 hover:-translate-y-1 hover:border-[#0D424D]/45 sm:p-8"
                style={{
                  background: "var(--surface-page)",
                  borderColor: "var(--hairline-strong)",
                }}
              >
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className="flex h-16 w-16 items-center justify-center rounded-2xl border transition-colors group-hover:border-[#0D424D]/30"
                      style={{
                        background: "rgba(13, 66, 77, 0.05)",
                        borderColor: "rgba(13, 66, 77, 0.14)",
                      }}
                    >
                      <DietPlateEmblem />
                    </div>

                    {activeDietName ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0D424D]/10 px-3 py-1 font-persian text-xs font-extrabold text-[#0D424D]">
                        <Check className="h-3.5 w-3.5" />
                        <span>انتخاب فعلی: {activeDietName}</span>
                      </span>
                    ) : (
                      <span
                        className="rounded-full border px-3 py-1 font-persian text-xs font-extrabold text-[#0D424D]"
                        style={{
                          background: "rgba(13, 66, 77, 0.06)",
                          borderColor: "rgba(13, 66, 77, 0.16)",
                        }}
                      >
                        ۹ الگوی غذایی علمی
                      </span>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="font-persian text-2xl font-black text-ink-1 transition-colors group-hover:text-[#0D424D] sm:text-[1.7rem]">
                      انتخاب رژیم غذایی
                    </h3>
                    <p className="font-persian text-sm font-semibold leading-relaxed text-ink-2 sm:text-[15px]">
                      با انواع الگوهای غذایی آشنا شوید و رژیمی متناسب با سبک زندگی و نیازهای خود پیدا کنید.
                    </p>
                  </div>
                </div>

                <div
                  className="mt-7 flex items-center justify-between border-t pt-4"
                  style={{ borderColor: "var(--hairline)" }}
                >
                  <span className="font-persian text-sm font-black text-[#0D424D]">
                    مشاهده الگوهای غذایی
                  </span>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0D424D] text-white transition-transform group-hover:-translate-x-1">
                    <ArrowLeft className="h-4 w-4" />
                  </span>
                </div>
              </button>

              {/* TOOL 2: چی بخورم؟ */}
              <button
                type="button"
                onClick={() => navigateForward({ mode: "what-to-eat" })}
                data-discovery-tool="what-to-eat"
                className="group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border p-6 text-right transition-all duration-200 hover:-translate-y-1 hover:border-[#FE8B03]/55 sm:p-8"
                style={{
                  background: "var(--surface-page)",
                  borderColor: "var(--hairline-strong)",
                }}
              >
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className="flex h-16 w-16 items-center justify-center rounded-2xl border transition-colors group-hover:border-[#FE8B03]/40"
                      style={{
                        background: "rgba(254, 139, 3, 0.08)",
                        borderColor: "rgba(254, 139, 3, 0.22)",
                      }}
                    >
                      <WhatToEatClocheEmblem />
                    </div>

                    <span
                      className="rounded-full border px-3 py-1 font-persian text-xs font-extrabold text-[#C76A1A]"
                      style={{
                        background: "rgba(254, 139, 3, 0.09)",
                        borderColor: "rgba(254, 139, 3, 0.24)",
                      }}
                    >
                      پیشنهاد هوشمند وعده
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="font-persian text-2xl font-black text-ink-1 transition-colors group-hover:text-[#FE8B03] sm:text-[1.7rem]">
                      چی بخورم؟
                    </h3>
                    <p className="font-persian text-sm font-semibold leading-relaxed text-ink-2 sm:text-[15px]">
                      با توجه به شرایط و ترجیحات خود، برای انتخاب وعده غذایی ایده بگیرید.
                    </p>
                  </div>
                </div>

                <div
                  className="mt-7 flex items-center justify-between border-t pt-4"
                  style={{ borderColor: "var(--hairline)" }}
                >
                  <span className="font-persian text-sm font-black text-[#FE8B03]">
                    شروع پیشنهاد غذا
                  </span>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#FE8B03] text-white transition-transform group-hover:-translate-x-1">
                    <ArrowLeft className="h-4 w-4" />
                  </span>
                </div>
              </button>
            </div>
          </AnimatedContent>
        </div>
      )}

      {/* ── TOOL 1 DEDICATED VIEW: انتخاب رژیم غذایی ── */}
      {view.mode === "diet" && (
        <DietSelectionTool
          selectedDietId={view.dietId}
          activeDiet={activeDiet}
          onOpenDiet={(id) => navigateForward({ mode: "diet", dietId: id })}
          onBackToList={handleBackToDietList}
          onBackToDiscovery={handleBackToLanding}
          onChooseDiet={handleChooseDiet}
        />
      )}

      {/* ── TOOL 2 DEDICATED VIEW: چی بخورم؟ (EXISTING PLANNER PRESERVED UNCHANGED) ── */}
      <div
        className={view.mode === "what-to-eat" ? "noura-tab-panel-enter space-y-6" : "hidden"}
        data-discovery-view="what-to-eat"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBackToLanding}
              data-discovery-back="landing"
              className="inline-flex items-center gap-2 rounded-full border px-4 py-2 font-persian text-xs font-extrabold text-ink-1 transition-colors hover:border-[#FE8B03]/50 hover:bg-white sm:text-sm"
              style={{
                background: "var(--surface-page)",
                borderColor: "var(--hairline-strong)",
              }}
            >
              <ArrowRight className="h-4 w-4 text-[#FE8B03]" />
              <span>بازگشت به کشف</span>
            </button>
            <span className="font-persian text-xs font-bold text-ink-3">
              بخش دوم از کشف
            </span>
          </div>

          <span
            className="rounded-full border px-3.5 py-1 font-persian text-xs font-extrabold text-[#C76A1A]"
            style={{
              background: "rgba(254, 139, 3, 0.08)",
              borderColor: "rgba(254, 139, 3, 0.22)",
            }}
          >
            پیشنهاد غذا بر اساس مواد موجود
          </span>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-persian text-2xl font-black text-ink-1 sm:text-3xl">
            چی بخورم؟
          </h3>
          <p className="max-w-2xl font-persian text-sm font-semibold leading-relaxed text-ink-2 sm:text-base">
            مواد اولیه‌ی در دسترس، تعداد نفرات و زمان پخت را انتخاب کنید تا پیشنهاد متناسب با امروز شما آماده شود.
          </p>
        </div>

        <DiscoveryMealPlanner />
      </div>
    </div>
  );
};
