"use client";

import React, { useState } from "react";
import {
  CornerDownLeft,
  Flame,
  Trophy,
} from "lucide-react";
import { AnimatedContent } from "../../components/reactbits/AnimatedContent";
import {
  POINTS_SYSTEM,
} from "../../data/nouraData";
import { faNum } from "../../lib/format";
import { ActivityFitnessSection } from "./activity/ActivityFitnessSection";
import { CompactFastingSpread } from "./fasting/CompactFastingSpread";
import { CycleStandaloneSection } from "./CycleStandaloneSection";
import { DiscoveryMealPlanner } from "./discovery/DiscoveryMealPlanner";
import { Dotted } from "./Dotted";
import { KashfDiscoveryHeading } from "./KashfDiscoveryHeading";
import { SleepStandaloneSection } from "./SleepStandaloneSection";
import { WaterTrackerBoard } from "./water/WaterTrackerBoard";

/**
 * Chapter 03+ — Discovery Meal Planner, Standalone Sleep, Standalone Menstrual Cycle,
 * followed by Fasting, Water & Activity/League spreads.
 */
export const EditorialSpreads: React.FC = () => {
  const [anonLeague, setAnonLeague] = useState(false);

  return (
    <>
      {/* ── DISCOVERY / MEAL PLANNER SECTION (IMMEDIATELY BELOW FOOD LOGGING) ── */}
      <section
        id="spreads"
        aria-label="کشف و پیشنهاد غذا"
        className="scroll-mt-20 border-b pb-14 pt-6 sm:pb-20 sm:pt-8 lg:pb-22 lg:pt-10"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="mx-auto max-w-[1320px] space-y-6 px-4 sm:space-y-8 sm:px-6 lg:px-8">
          <KashfDiscoveryHeading />
          <DiscoveryMealPlanner />
        </div>
      </section>

      {/* ── STANDALONE SLEEP SECTION («خواب») ───────────────────────────── */}
      <SleepStandaloneSection />

      {/* ── STANDALONE MENSTRUAL CYCLE SECTION («چرخه قاعدگی») ─────────── */}
      <CycleStandaloneSection />

      {/* ── REMAINING WELLNESS SPREADS: FASTING, WATER & ACTIVITY ──────── */}
      <section
        className="border-b py-14 sm:py-20 lg:py-24"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="mx-auto max-w-[1320px] space-y-16 px-4 sm:space-y-24 sm:px-6 lg:px-8">
          {/* ── SPREAD 3 (2-UP): COMPACT INTERACTIVE FASTING + WATER PITCHER BOARD ── */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-6">
            <article id="spread-fasting" className="group flex scroll-mt-24 flex-col">
              <CompactFastingSpread />

              <div
                className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs sm:text-sm"
                style={{ borderColor: "var(--hairline)" }}
              >
                <div className="font-black text-ink-1">
                  <span className="group-hover:hidden">روزه‌داری متناوب (فستینگ)</span>
                  <span className="hidden items-center gap-1.5 text-teal-brand group-hover:inline-flex">
                    <CornerDownLeft className="h-3.5 w-3.5" />
                    تایمر زنده، برنامه‌ی سفارشی و ثبت احساس روزانه
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs font-bold">
                  <span className="text-ink-2">الگوهای ۱۲:۱۲ تا ۱۸:۶</span>
                  <span className="text-ink-4">آماده در اپ</span>
                </div>
              </div>
            </article>

            <article id="spread-water" className="group relative flex scroll-mt-24 flex-col overflow-visible">
              <WaterTrackerBoard />

              <div
                className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs sm:text-sm"
                style={{ borderColor: "var(--hairline)" }}
              >
                <div className="font-black text-ink-1">
                  <span className="group-hover:hidden">شمارش آب روزانه</span>
                  <span className="hidden items-center gap-1.5 text-macro-fat group-hover:inline-flex">
                    <CornerDownLeft className="h-3.5 w-3.5" />
                    ثبت با یک لمس از منوی + با انتخاب واحد لیوان یا میلی‌لیتر
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs font-bold">
                  <span className="text-ink-2">لیوان ۲۵۰ ml</span>
                  <span className="text-ink-4">آماده در اپ</span>
                </div>
              </div>
            </article>
          </div>

          {/* ── SPREAD 4 (FULL-WIDTH): COMPLETE DAILY PHYSICAL ACTIVITY & FITNESS EXPERIENCE ─ */}
          <ActivityFitnessSection />

          {/* ── WEEKLY LEAGUE & POINTS COMPANION CARD (PRESERVED) ─────────── */}
          <AnimatedContent distance={24} duration={560}>
            <div
              className="overflow-hidden rounded-[1.75rem] border p-6 sm:p-8"
              style={{
                background: "var(--surface-page)",
                borderColor: "var(--hairline-strong)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                <span className="inline-flex items-center gap-1.5 text-amber-brand">
                  <Trophy className="h-4 w-4" />
                  امتیاز، ۵ سطح و لیگ هفتگی ۲۰ نفره
                </span>
                <label className="flex cursor-pointer items-center gap-1.5 font-bold text-ink-2">
                  <input
                    type="checkbox"
                    checked={anonLeague}
                    onChange={(e) => setAnonLeague(e.target.checked)}
                    className="accent-[#0D424D]"
                  />
                  <span>حالت ناشناس («کاربر نورا»)</span>
                </label>
              </div>

              <div className="mt-4 divide-y" style={{ borderColor: "var(--hairline)" }}>
                {POINTS_SYSTEM.sampleLeague.slice(0, 4).map((m) => (
                  <div
                    key={m.rank}
                    className={`flex items-center justify-between py-2.5 text-xs ${
                      m.me ? "font-black text-teal-brand" : "font-bold text-ink-2"
                    }`}
                    style={{ borderColor: "var(--hairline)" }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-5 tabular-nums text-ink-4">۰{faNum(m.rank)}</span>
                      <span>{m.me && anonLeague ? "کاربر نورا (شما)" : m.name}</span>
                      <span className="hidden text-[11px] font-medium text-ink-4 sm:inline">
                        {m.prize}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 tabular-nums">
                      <span className="inline-flex items-center gap-1 text-[11px] text-amber-brand">
                        <Flame className="h-3 w-3" />
                        {faNum(m.streak)} روز
                      </span>
                      <span className="font-black text-ink-1">{faNum(m.points)}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 text-[11.5px] font-bold text-ink-3">
                <Dotted
                  parts={[
                    "حداکثر ۱۳۰ امتیاز روزانه",
                    "بدون جریمه‌ی منفی",
                    "تبدیل امتیاز به بلیت نورا پرو یا نجات استمرار",
                  ]}
                />
              </div>
            </div>
          </AnimatedContent>
        </div>
      </section>
    </>
  );
};
