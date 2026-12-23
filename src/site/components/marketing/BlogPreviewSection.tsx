"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BookMarked,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  DAILY_DOSE_CATEGORIES,
  DAILY_DOSE_FACTS,
  DailyDoseCategory,
  DailyDoseFact,
  getDailyDoseCategory,
} from "../../../data/dailyDoseFacts";
import { FactIllustration } from "../short-facts/FactIllustration";

function toFa(n: number | string): string {
  return String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

/**
 * Redesigned «دانستنی‌های کوتاه» section (Daily Dose Story Deck style).
 *
 * Layout order:
 *  1. Introductory label
 *  2. Main heading «دانستنی‌های کوتاه»
 *  3. Descriptive subtitle
 *  4. Category filter pills
 *  5. Full 120-fact navigable carousel with physical left (prev) & right (next) arrows
 */
export const BlogPreviewSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<
    DailyDoseCategory | "all"
  >("all");
  const [deckIndex, setDeckIndex] = useState(0);
  const [activeFact, setActiveFact] = useState<DailyDoseFact | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: DAILY_DOSE_FACTS.length };
    for (const item of DAILY_DOSE_FACTS) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const categoryPool = useMemo(() => {
    if (selectedCategory === "all") return DAILY_DOSE_FACTS;
    return DAILY_DOSE_FACTS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const safeIndex =
    categoryPool.length > 0
      ? ((deckIndex % categoryPool.length) + categoryPool.length) %
        categoryPool.length
      : 0;

  const getDeckAt = (offset: number): DailyDoseFact | null => {
    const len = categoryPool.length;
    if (len === 0) return null;
    return categoryPool[((safeIndex + offset) % len + len) % len];
  };

  const centerCard = getDeckAt(0);
  const leftPeek1 = categoryPool.length >= 2 ? getDeckAt(-1) : null;
  const rightPeek1 = categoryPool.length >= 3 ? getDeckAt(1) : null;
  const leftPeek2 = categoryPool.length >= 4 ? getDeckAt(-2) : null;
  const rightPeek2 = categoryPool.length >= 5 ? getDeckAt(2) : null;

  const goNext = () => {
    if (categoryPool.length === 0) return;
    setDeckIndex((i) => (((i + 1) % categoryPool.length) + categoryPool.length) % categoryPool.length);
  };

  const goPrev = () => {
    if (categoryPool.length === 0) return;
    setDeckIndex((i) => (((i - 1) % categoryPool.length) + categoryPool.length) % categoryPool.length);
  };

  const handleCategoryChange = (cat: DailyDoseCategory | "all") => {
    setSelectedCategory(cat);
    setDeckIndex(0);
  };

  const stepActiveFact = (delta: number) => {
    if (!activeFact) return;
    const pool = categoryPool;
    const idx = pool.findIndex((f) => f.id === activeFact.id);
    if (idx === -1) return;
    const nextIdx = (idx + delta + pool.length) % pool.length;
    setActiveFact(pool[nextIdx]);
  };

  return (
    <section
      id="short-facts"
      className="scroll-mt-20 overflow-hidden border-t border-[#1D1A18]/8 bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* 1–3. Introductory label, Main heading, Descriptive subtitle */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4E9] px-3.5 py-1 text-xs font-extrabold text-[#0D424D]">
            <Sparkles className="h-3.5 w-3.5 text-[#FE8B03]" />
            <span>
              {toFa(DAILY_DOSE_FACTS.length)} نکته‌ی کاربردی و ساده به زبان روزمره
            </span>
          </div>
          <h2 className="mt-3 text-[clamp(1.85rem,3.6vw,2.65rem)] font-black leading-tight text-[#1D1A18]">
            دانستنی‌های کوتاه
          </h2>
          <p className="mt-2.5 text-sm leading-7 text-[#1D1A18]/68">
            هر کارت یک نکته‌ی مفید، کوتاه و تأییدشده برای زندگی روزمره — بدون
            اصطلاحات پیچیده‌ی پزشکی و با لینک مستقیم به منبع معتبر.
          </p>
        </div>

        {/* 4. Category Filters (clean spacing directly beneath subtitle) */}
        <div
          className="mt-7 flex flex-wrap items-center justify-center gap-2"
          role="tablist"
          aria-label="دسته‌بندی دانستنی‌های کوتاه"
        >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => handleCategoryChange("all")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                selectedCategory === "all"
                  ? "bg-[#0D424D] text-white shadow-sm"
                  : "border border-[#1D1A18]/10 bg-[#FFF4E9]/55 text-[#1D1A18]/78 hover:border-[#FE8B03]"
              }`}
            >
              <span>همه</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold ${
                  selectedCategory === "all"
                    ? "bg-white/20 text-white"
                    : "bg-white text-[#1D1A18]/55"
                }`}
              >
                {toFa(categoryCounts.all ?? 0)}
              </span>
            </button>
            {DAILY_DOSE_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                    active
                      ? "bg-[#0D424D] text-white shadow-sm"
                      : "border border-[#1D1A18]/10 bg-[#FFF4E9]/55 text-[#1D1A18]/78 hover:border-[#FE8B03]"
                  }`}
                >
                  <span>{cat.shortLabelFa}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-white text-[#1D1A18]/55"
                    }`}
                  >
                    {toFa(categoryCounts[cat.id] ?? 0)}
                  </span>
                </button>
              );
            })}
        </div>

        {/* 5. Full 120-Fact Navigable Daily Dose Carousel (dir="ltr" keeps left=prev, right=next physically accurate) */}
        {centerCard && (
          <div className="relative mx-auto mt-9 max-w-[1160px]" dir="ltr">
            <div className="relative flex items-center justify-center gap-2 py-3 sm:gap-4 lg:gap-5">
              {/* Physical LEFT Arrow = Previous Fact (Desktop & Tablet) */}
              <button
                type="button"
                onClick={goPrev}
                aria-label="نکته‌ی قبلی"
                data-testid="facts-prev-btn"
                className="z-30 hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#1D1A18]/12 bg-white text-[#1D1A18] shadow-[0_10px_24px_-12px_rgba(29,26,24,0.28)] transition hover:scale-105 hover:border-[#FE8B03] hover:bg-[#FFF4E9] hover:text-[#FE8B03] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FE8B03] sm:flex"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              {/* Outer Left Peek (Previous - 2) */}
              {leftPeek2 && (
                <button
                  type="button"
                  onClick={() =>
                    setDeckIndex(
                      (i) =>
                        (((i - 2) % categoryPool.length) + categoryPool.length) %
                        categoryPool.length
                    )
                  }
                  aria-label={`مشاهده‌ی ${leftPeek2.headline}`}
                  dir="rtl"
                  className="hidden h-[285px] w-[162px] shrink-0 flex-col items-center justify-between rounded-[1.7rem] p-4 opacity-40 transition duration-300 hover:opacity-75 lg:flex"
                  style={{
                    background: getDailyDoseCategory(leftPeek2.category).gradientCss,
                    border: `1px solid ${getDailyDoseCategory(leftPeek2.category).borderColor}`,
                  }}
                >
                  <span className="self-end rounded-full bg-white/75 p-1.5 text-[#1D1A18]/50">
                    <Layers className="h-3.5 w-3.5" />
                  </span>
                  <FactIllustration
                    id={leftPeek2.illustration}
                    strokeColor={getDailyDoseCategory(leftPeek2.category).inkColor}
                    accentColor={getDailyDoseCategory(leftPeek2.category).accentColor}
                    className="h-20 w-20"
                  />
                  <span className="line-clamp-2 text-center text-xs font-extrabold leading-5 text-[#1D1A18]/80">
                    {leftPeek2.headline}
                  </span>
                </button>
              )}

              {/* Inner Left Peek (Previous - 1) */}
              {leftPeek1 && (
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={`مشاهده‌ی ${leftPeek1.headline}`}
                  dir="rtl"
                  className="hidden h-[340px] w-[195px] shrink-0 flex-col items-center justify-between rounded-[1.85rem] p-5 opacity-72 shadow-sm transition duration-300 hover:-translate-y-1 hover:opacity-95 sm:flex"
                  style={{
                    background: getDailyDoseCategory(leftPeek1.category).gradientCss,
                    border: `1px solid ${getDailyDoseCategory(leftPeek1.category).borderColor}`,
                  }}
                >
                  <span className="self-end rounded-full bg-white/80 p-1.5 text-[#1D1A18]/60">
                    <Layers className="h-3.5 w-3.5" />
                  </span>
                  <FactIllustration
                    id={leftPeek1.illustration}
                    strokeColor={getDailyDoseCategory(leftPeek1.category).inkColor}
                    accentColor={getDailyDoseCategory(leftPeek1.category).accentColor}
                    className="h-24 w-24"
                  />
                  <span className="line-clamp-2 text-center text-xs font-black leading-6 text-[#1D1A18]">
                    {leftPeek1.headline}
                  </span>
                </button>
              )}

              {/* Center Spotlight Story Card */}
              <div className="relative z-10 w-full max-w-[320px] shrink-0 sm:max-w-[325px]" dir="rtl">
                {/* Floating Verification Pill Top-Left */}
                <div className="pointer-events-none absolute -left-20 top-14 z-20 hidden items-center gap-2 rounded-2xl border border-[#1D1A18]/8 bg-white/95 px-3 py-2 shadow-[0_14px_30px_-14px_rgba(29,26,24,0.28)] backdrop-blur xl:flex">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#EDF7EF] text-[#2A7248]">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div className="text-right text-[10.5px] leading-tight">
                    <div className="font-bold text-[#1D1A18]/58">راستی‌آزمایی‌شده</div>
                    <div className="font-black text-[#0D424D]">
                      {centerCard.sourceOrg}
                    </div>
                  </div>
                </div>

                {/* Floating Read Pill Bottom-Right */}
                <button
                  type="button"
                  onClick={() => setActiveFact(centerCard)}
                  className="absolute -right-24 bottom-10 z-20 hidden items-center gap-2 rounded-2xl border border-[#1D1A18]/8 bg-white/95 px-3 py-2 shadow-[0_14px_30px_-14px_rgba(29,26,24,0.28)] backdrop-blur transition hover:scale-105 xl:flex"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#FFF4E9] text-[#FE8B03]">
                    <BookMarked className="h-3.5 w-3.5" />
                  </span>
                  <div className="text-right text-[10.5px] leading-tight">
                    <div className="font-bold text-[#1D1A18]/58">خواندن سریع</div>
                    <div className="font-black text-[#2A7248]">توضیح و منبع</div>
                  </div>
                </button>

                {(() => {
                  const meta = getDailyDoseCategory(centerCard.category);
                  return (
                    <div
                      key={centerCard.id}
                      onClick={() => setActiveFact(centerCard)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveFact(centerCard);
                        } else if (e.key === "ArrowRight") {
                          goNext();
                        } else if (e.key === "ArrowLeft") {
                          goPrev();
                        }
                      }}
                      className="group flex h-[430px] cursor-pointer flex-col items-center justify-between rounded-[2.2rem] p-6 text-center shadow-[0_28px_60px_-28px_rgba(29,26,24,0.28)] transition-all duration-300 hover:-translate-y-1 sm:h-[445px] sm:p-7"
                      style={{
                        background: meta.gradientCss,
                        border: `1.5px solid ${meta.borderColor}`,
                        animation: "factCardFade 280ms ease-out",
                      }}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span
                          className="rounded-full px-3 py-1 text-[11px] font-black shadow-sm"
                          style={{
                            backgroundColor: meta.badgeBg,
                            color: meta.accentColor,
                          }}
                        >
                          {centerCard.categoryLabelFa}
                        </span>
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/15 text-white backdrop-blur-sm">
                          <Layers className="h-4 w-4" />
                        </span>
                      </div>

                      <div className="my-2 flex flex-1 flex-col items-center justify-center">
                        <div className="transition duration-300 group-hover:scale-105">
                          <FactIllustration
                            id={centerCard.illustration}
                            strokeColor={meta.inkColor}
                            accentColor={meta.accentColor}
                            className="h-28 w-28 sm:h-32 sm:w-32"
                          />
                        </div>
                        <h3
                          className="mt-4 text-lg font-black leading-snug sm:text-xl"
                          style={{ color: meta.inkColor }}
                        >
                          {centerCard.headline}
                        </h3>
                        <p className="mt-2.5 line-clamp-3 text-xs leading-6 text-[#1D1A18]/80 sm:text-[13px]">
                          {centerCard.fact}
                        </p>
                      </div>

                      <div className="flex w-full items-center justify-between border-t border-black/8 pt-3 text-[11px] font-extrabold">
                        <span className="text-[#1D1A18]/55" data-testid="facts-position">
                          {toFa(safeIndex + 1)} از {toFa(categoryPool.length)}
                        </span>
                        <span
                          className="inline-flex items-center gap-1"
                          style={{ color: meta.accentColor }}
                        >
                          <span>توضیح و منبع علمی</span>
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Inner Right Peek (Next + 1) */}
              {rightPeek1 && (
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={`مشاهده‌ی ${rightPeek1.headline}`}
                  dir="rtl"
                  className="hidden h-[340px] w-[195px] shrink-0 flex-col items-center justify-between rounded-[1.85rem] p-5 opacity-72 shadow-sm transition duration-300 hover:-translate-y-1 hover:opacity-95 sm:flex"
                  style={{
                    background: getDailyDoseCategory(rightPeek1.category).gradientCss,
                    border: `1px solid ${getDailyDoseCategory(rightPeek1.category).borderColor}`,
                  }}
                >
                  <span className="self-end rounded-full bg-white/80 p-1.5 text-[#1D1A18]/60">
                    <Layers className="h-3.5 w-3.5" />
                  </span>
                  <FactIllustration
                    id={rightPeek1.illustration}
                    strokeColor={getDailyDoseCategory(rightPeek1.category).inkColor}
                    accentColor={getDailyDoseCategory(rightPeek1.category).accentColor}
                    className="h-24 w-24"
                  />
                  <span className="line-clamp-2 text-center text-xs font-black leading-6 text-[#1D1A18]">
                    {rightPeek1.headline}
                  </span>
                </button>
              )}

              {/* Outer Right Peek (Next + 2) */}
              {rightPeek2 && (
                <button
                  type="button"
                  onClick={() =>
                    setDeckIndex(
                      (i) =>
                        (((i + 2) % categoryPool.length) + categoryPool.length) %
                        categoryPool.length
                    )
                  }
                  aria-label={`مشاهده‌ی ${rightPeek2.headline}`}
                  dir="rtl"
                  className="hidden h-[285px] w-[162px] shrink-0 flex-col items-center justify-between rounded-[1.7rem] p-4 opacity-40 transition duration-300 hover:opacity-75 lg:flex"
                  style={{
                    background: getDailyDoseCategory(rightPeek2.category).gradientCss,
                    border: `1px solid ${getDailyDoseCategory(rightPeek2.category).borderColor}`,
                  }}
                >
                  <span className="self-end rounded-full bg-white/75 p-1.5 text-[#1D1A18]/50">
                    <Layers className="h-3.5 w-3.5" />
                  </span>
                  <FactIllustration
                    id={rightPeek2.illustration}
                    strokeColor={getDailyDoseCategory(rightPeek2.category).inkColor}
                    accentColor={getDailyDoseCategory(rightPeek2.category).accentColor}
                    className="h-20 w-20"
                  />
                  <span className="line-clamp-2 text-center text-xs font-extrabold leading-5 text-[#1D1A18]/80">
                    {rightPeek2.headline}
                  </span>
                </button>
              )}

              {/* Physical RIGHT Arrow = Next Fact (Desktop & Tablet) */}
              <button
                type="button"
                onClick={goNext}
                aria-label="نکته‌ی بعدی"
                data-testid="facts-next-btn"
                className="z-30 hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#1D1A18]/12 bg-white text-[#1D1A18] shadow-[0_10px_24px_-12px_rgba(29,26,24,0.28)] transition hover:scale-105 hover:border-[#FE8B03] hover:bg-[#FFF4E9] hover:text-[#FE8B03] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FE8B03] sm:flex"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile-only clean prev/next controls below card (never overlapping text/icons) */}
            <div className="mt-4 flex items-center justify-center gap-4 sm:hidden">
              <button
                type="button"
                onClick={goPrev}
                aria-label="نکته‌ی قبلی"
                className="inline-flex h-11 items-center gap-1 rounded-full border border-[#1D1A18]/12 bg-white px-4 text-xs font-extrabold text-[#1D1A18] shadow-sm transition active:scale-95"
              >
                <ChevronLeft className="h-4 w-4 text-[#FE8B03]" />
                <span>قبلی</span>
              </button>
              <span className="text-xs font-bold text-[#1D1A18]/55" dir="rtl">
                {toFa(safeIndex + 1)} / {toFa(categoryPool.length)}
              </span>
              <button
                type="button"
                onClick={goNext}
                aria-label="نکته‌ی بعدی"
                className="inline-flex h-11 items-center gap-1 rounded-full border border-[#1D1A18]/12 bg-white px-4 text-xs font-extrabold text-[#1D1A18] shadow-sm transition active:scale-95"
              >
                <span>بعدی</span>
                <ChevronRight className="h-4 w-4 text-[#FE8B03]" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Subtle transition animation for card changes */}
      <style>{`
        @keyframes factCardFade {
          from { opacity: 0.65; transform: scale(0.975); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>

      {/* Story Reader Modal */}
      {activeFact && (() => {
        const meta = getDailyDoseCategory(activeFact.category);
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="daily-dose-modal-title"
            onClick={() => setActiveFact(null)}
          >
            <div
              className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[2rem] bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="relative flex flex-col items-center px-6 pb-6 pt-7 text-center"
                style={{ background: meta.gradientCss }}
              >
                <button
                  type="button"
                  onClick={() => setActiveFact(null)}
                  aria-label="بستن کارت"
                  className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1D1A18] shadow-sm transition hover:bg-[#FE8B03] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
                <span
                  className="rounded-full px-3 py-1 text-xs font-black shadow-sm"
                  style={{
                    backgroundColor: meta.badgeBg,
                    color: meta.accentColor,
                  }}
                >
                  {activeFact.categoryLabelFa}
                </span>
                <div className="mt-4">
                  <FactIllustration
                    id={activeFact.illustration}
                    strokeColor={meta.inkColor}
                    accentColor={meta.accentColor}
                    className="h-24 w-24"
                  />
                </div>
                <h3
                  id="daily-dose-modal-title"
                  className="mt-3 text-xl font-black leading-snug sm:text-2xl"
                  style={{ color: meta.inkColor }}
                >
                  {activeFact.headline}
                </h3>
                <p className="mt-2.5 text-sm font-bold leading-7 text-[#1D1A18]/85">
                  {activeFact.fact}
                </p>
              </div>

              <div className="space-y-4 p-6">
                <div className="rounded-2xl bg-[#FFF4E9]/60 p-4">
                  <h4 className="text-xs font-black text-[#0D424D]">
                    توضیح ساده و کاربردی
                  </h4>
                  <p className="mt-1.5 text-sm leading-7 text-[#1D1A18]/82">
                    {activeFact.explanation}
                  </p>
                </div>

                {activeFact.practicalTip && (
                  <div className="rounded-2xl border border-[#2A7248]/18 bg-[#F0FAF2] p-4">
                    <div className="flex items-center gap-1.5 text-xs font-black text-[#2A7248]">
                      <Lightbulb className="h-4 w-4" />
                      <span>نکته‌ی عملی روزمره</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-6 text-[#1D1A18]/80 sm:text-sm">
                      {activeFact.practicalTip}
                    </p>
                  </div>
                )}

                {activeFact.caution && (
                  <div className="rounded-2xl border border-[#C84B31]/18 bg-[#FFF4EF] p-4">
                    <div className="flex items-center gap-1.5 text-xs font-black text-[#9E2A1A]">
                      <AlertCircle className="h-4 w-4" />
                      <span>تذکر مهم</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-6 text-[#1D1A18]/80">
                      {activeFact.caution}
                    </p>
                  </div>
                )}

                <div className="rounded-2xl border border-[#0D424D]/18 bg-white p-4">
                  <div className="flex items-center justify-between gap-2 text-xs font-black text-[#0D424D]">
                    <span className="inline-flex items-center gap-1.5">
                      <BookMarked className="h-4 w-4 text-[#FE8B03]" />
                      منبع علمی
                    </span>
                    <span className="text-[11px] font-bold text-[#1D1A18]/50">
                      بررسی: {activeFact.verifiedDate}
                    </span>
                  </div>
                  <div className="mt-2 text-xs leading-5 text-[#1D1A18]/78">
                    <div className="font-bold text-[#1D1A18]">
                      {activeFact.sourceName}
                    </div>
                    <div className="mt-0.5 text-[#1D1A18]/60">
                      {activeFact.sourceTypeFa} · {activeFact.sourceOrg}
                    </div>
                  </div>
                  <a
                    href={activeFact.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#0D424D] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#FE8B03]"
                  >
                    <span>مشاهده‌ی منبع اصلی</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#1D1A18]/8 pt-4">
                  <button
                    type="button"
                    onClick={() => stepActiveFact(-1)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#1D1A18]/12 px-3.5 py-2 text-xs font-extrabold text-[#1D1A18] transition hover:border-[#FE8B03]"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                    قبلی
                  </button>
                  <Link
                    href={`/site/blog/${meta.blogSlug}/`}
                    onClick={() => setActiveFact(null)}
                    className="text-[11.5px] font-extrabold text-[#FE8B03] hover:text-[#0D424D]"
                  >
                    مقاله‌ی کامل در وبلاگ ←
                  </Link>
                  <button
                    type="button"
                    onClick={() => stepActiveFact(1)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#1D1A18]/12 px-3.5 py-2 text-xs font-extrabold text-[#1D1A18] transition hover:border-[#FE8B03]"
                  >
                    بعدی
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
};
