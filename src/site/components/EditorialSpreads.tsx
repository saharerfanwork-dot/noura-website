"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, Trophy } from "lucide-react";
import { AnimatedContent } from "../../components/reactbits/AnimatedContent";
import { faNum } from "../../lib/format";
import { PageId } from "../../types/wireframe";
import { DiscoveryHub } from "./discovery/DiscoveryHub";
import { HealthTrackersHub } from "./HealthTrackersHub";
import { computeLocalLeagueSnapshot } from "./league/pointsStore";

interface EditorialSpreadsProps {
  onNavigate?: (page: PageId) => void;
}

/**
 * Chapter 03+ — Discovery Two-Tool Hub, Clue-Inspired Health Trackers Hub (5 tabs),
 * followed by a compact, clean entry point into the dedicated League & Points page.
 */
export const EditorialSpreads: React.FC<EditorialSpreadsProps> = ({
  onNavigate,
}) => {
  const [todayPoints, setTodayPoints] = useState(0);

  useEffect(() => {
    const sync = () => {
      setTodayPoints(computeLocalLeagueSnapshot().todayEarned);
    };
    sync();
    window.addEventListener("noura:points-updated", sync);
    window.addEventListener("noura:water-updated", sync);
    window.addEventListener("noura:activity-updated", sync);
    return () => {
      window.removeEventListener("noura:points-updated", sync);
      window.removeEventListener("noura:water-updated", sync);
      window.removeEventListener("noura:activity-updated", sync);
    };
  }, []);

  return (
    <>
      {/* ── DISCOVERY TWO-TOOL HUB (IMMEDIATELY BELOW FOOD LOGGING) ── */}
      <section
        id="spreads"
        aria-label="کشف"
        className="scroll-mt-20 border-b pb-14 pt-6 sm:pb-20 sm:pt-8 lg:pb-22 lg:pt-10"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <DiscoveryHub />
        </div>
      </section>

      {/* ── CLUE-INSPIRED UNIFIED HEALTH TRACKERS HUB (5 TABS) ───────────── */}
      <HealthTrackersHub />

      {/* ── COMPACT LEAGUE ENTRY BANNER LINKING TO DEDICATED LEAGUE PAGE ─── */}
      <section
        aria-label="امتیازها و لیگ هفتگی نورا"
        className="border-b py-10 sm:py-12"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <AnimatedContent distance={18} duration={480}>
            <div
              data-home-league-entry="true"
              className="flex flex-col items-start justify-between gap-5 rounded-[1.75rem] border p-5 sm:flex-row sm:items-center sm:p-7"
              style={{
                background: "var(--surface-card-solid)",
                borderColor: "var(--hairline-strong)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FE8B03]/12 text-[#D97706]">
                  <Trophy className="h-6 w-6" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-persian text-lg font-black text-ink-1 sm:text-xl">
                      امتیازها، ۵ سطح و لیگ هفتگی نورا
                    </h3>
                    <span className="rounded-full bg-[#0D424D]/10 px-2.5 py-0.5 text-[11px] font-black tabular-nums text-[#0D424D]">
                      امتیاز امروز شما: {faNum(todayPoints)} از ۱۳۰
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-6 text-ink-3 sm:text-sm">
                    از ثبت وعده‌ها، آب، ورزش و فستینگ امتیاز بگیرید، سطحتان را
                    بالا ببرید و امتیازها را به بلیت نورا پرو تبدیل کنید.
                  </p>
                </div>
              </div>

              <button
                type="button"
                data-open-league-page="true"
                onClick={() => onNavigate?.("league")}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#0D424D] px-5 py-3 text-xs font-black text-white shadow-sm transition hover:bg-[#FE8B03]"
              >
                <span>مشاهده‌ی لیگ و جایزه‌ها</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>
          </AnimatedContent>
        </div>
      </section>
    </>
  );
};
