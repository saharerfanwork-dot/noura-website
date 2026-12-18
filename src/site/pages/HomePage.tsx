"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  Check,
  ChevronDown,
  Globe,
  Info,
  Smartphone,
} from "lucide-react";
import { GlareHover } from "../../components/reactbits/GlareHover";
import { GrainientSurface } from "../../components/reactbits/GrainientSurface";
import { Magnet } from "../../components/reactbits/Magnet";
import { FAQ_ITEMS } from "../../data/nouraData";
import { ForcedUiState, PageId } from "../../types/wireframe";
import { AnnotationPin } from "../components/AnnotationPin";
import { BuroHeroTheater } from "../components/BuroHeroTheater";
import { CaloriePlanner } from "../components/CaloriePlanner";
import { EditorialSpreads } from "../components/EditorialSpreads";
import { FoodLoggingShowcase } from "../components/FoodLoggingShowcase";
import { TRACKER_ANCHOR_TO_TAB } from "../components/HealthTrackersHub";
import { ScrollManifesto } from "../components/ScrollManifesto";
import { SwissCatalogAndSlider } from "../components/SwissCatalogAndSlider";

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  onOpenDownload: () => void;
  forcedState: ForcedUiState;
  onClearForcedState: () => void;
  showAnnotations: boolean;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenDownload,
  forcedState,
  onClearForcedState,
  showAnnotations,
}) => {
  const [storeNote, setStoreNote] = useState<"bazaar" | "myket" | null>(null);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const jumpTo = (id: string) => {
    if (TRACKER_ANCHOR_TO_TAB[id]) {
      window.dispatchEvent(
        new CustomEvent("noura:select-tracker", { detail: { targetId: id } })
      );
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="relative">
      {/* ── CHAPTER 1: VIDEO THEATER + BLURTEXT H1 + BORDERGLOW + TEXTTYPE ── */}
      <div className="relative">
        <AnnotationPin
          visible={showAnnotations}
          code="01"
          title="Opening Theater + ReactBits BlurText / BorderGlow / TextType / Magnet"
          reference="reactbits.dev + burocratik.com"
          rationale="Real Noura login.mp4 ambient stage, ReactBits BorderGlow sweeping rim on the live Dish Specimen, Persian-safe TextType in Type mode, word-level BlurText on H1 (preserving cursive joins), and Magnet on the primary CTA."
          positionClass="top-6 left-8"
        />
        <BuroHeroTheater
          onOpenDownload={onOpenDownload}
          onJumpTo={jumpTo}
          forcedState={forcedState}
          onClearForcedState={onClearForcedState}
        />
      </div>

      {/* ── CHAPTER 2: 3-METHOD FOOD LOGGING (PHOTO / VOICE / TEXT) ────── */}
      <div className="relative">
        <AnnotationPin
          visible={showAnnotations}
          code="02"
          title="3-Method Food Logging (Photo, Voice, Text) + ReactBits"
          reference="reactbits.dev + NouraReactApp / NouraFlutterApp"
          rationale="Replaces the static dish roster with an interactive 3-mode food logging showcase grounded in Noura's real PhotoResult confirmation gate, fa-IR Voice transcription/waveform, and Persian household-unit Text entry, powered by BlurText, CountUp, BorderGlow, Magnet, TextType, ClickSpark, TiltedCard, and SpotlightCard."
          positionClass="top-6 left-8"
        />
        <FoodLoggingShowcase onJumpToSpreads={() => jumpTo("spreads")} />
      </div>

      {/* ── CHAPTER 3: ALTERNATING SPREADS (4 DISTINCT REACTBITS EFFECTS) ─── */}
      <div className="relative">
        <AnnotationPin
          visible={showAnnotations}
          code="03"
          title="Alternating Spreads + SpotlightCard / GlareHover / ClickSpark / AnimatedContent"
          reference="reactbits.dev (4 distinct module interactions)"
          rationale="Zero repeated animations: SpotlightCard on Pantry AI, GlareHover on Night-Sky Sleep & Rose Cycle, ClickSpark radial bursts on the 8-glass Water Board, and AnimatedContent scroll spring on Activity & Weekly League."
          positionClass="top-6 left-8"
        />
        <EditorialSpreads />
      </div>

      {/* ── CHAPTER 4: MONUMENTAL ۹ STAT + SCROLLREVEAL MANIFESTO ─────────── */}
      <div className="relative">
        <AnnotationPin
          visible={showAnnotations}
          code="04"
          title="Scientific Stat & ScrollReveal Spotlight Manifesto"
          reference="reactbits.dev (CountUp, ScrollReveal)"
          rationale="Monumental CountUp `۹` + 4 citation plates + scroll-reactive blur/opacity focal spotlight across 5 non-shaming principles."
          positionClass="top-6 left-8"
        />
        <ScrollManifesto onNavigateScience={() => onNavigate("science")} />
      </div>

      {/* ── CHAPTER 4.5: REACTBITS GRAINIENT SAFE-PACE CALORIE PLANNER ────── */}
      <GrainientSurface className="relative border-b py-14 sm:py-20">
        <AnnotationPin
          visible={showAnnotations}
          code="04B"
          title="Mifflin–St Jeor Planner on ReactBits Grainient Surface"
          reference="reactbits.dev (Grainient) + Noura paper_grain.png"
          rationale="Wraps the live Mifflin–St Jeor safety calculator in a 60fps silk-grain surface inspired by ReactBits Grainient and Noura's real paper_grain.png texture."
          positionClass="top-6 left-8"
        />
        <section id="planner" className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="text-xs font-extrabold text-ink-4 lg:col-span-4">
              آزمون زنده‌ی معادله‌ی علمی
            </div>
            <div className="lg:col-span-8">
              <h2 className="text-2xl font-black text-ink-1 sm:text-3xl">
                هدف روزانه و سقف‌های ایمنی بدن خود را همین‌جا حساب کنید
              </h2>
            </div>
          </div>
          <CaloriePlanner onOpenDownload={onOpenDownload} />
        </section>
      </GrainientSurface>

      {/* ── CHAPTER 5 & 6: SWISS CATALOG (AnimatedList) + 9-DIET (ShinyText) ─ */}
      <div className="relative">
        <AnnotationPin
          visible={showAnnotations}
          code="05"
          title="Swiss Release Catalog (AnimatedList) & 9-Diet Carousel (ShinyText)"
          reference="reactbits.dev (AnimatedList, ShinyText)"
          rationale="Staggered AnimatedList transitions when filtering Live/On-Device/Coming Soon features, paired with a ShinyText-accented paginated carousel (`۰۱ — ۰۹`) for Noura's real 9 cited dietary plans."
          positionClass="top-6 left-8"
        />
        <SwissCatalogAndSlider />
      </div>

      {/* ── CHAPTER 7: MONOGRAPH CLOSING CTA, GLAREHOVER STORES & FAQ ─────── */}
      <section id="download" className="relative py-16 sm:py-24">
        <AnnotationPin
          visible={showAnnotations}
          code="06"
          title="Monograph Closing CTA + GlareHover Stores + Magnet CTA"
          reference="reactbits.dev (GlareHover, Magnet, Dock)"
          rationale="Clean warm-cream closing statement paired with GlareHover store launch cards (Cafe Bazaar, Myket, Web PWA), Magnet primary CTA, hairline FAQ, and the persistent floating Dock."
          positionClass="top-6 left-8"
        />

        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="text-xs font-extrabold text-ink-4 lg:col-span-3">
              ۰۷ — شروع با نورا
            </div>

            <div className="lg:col-span-9">
              <h2 className="text-3xl font-black leading-[1.3] text-ink-1 sm:text-4xl lg:text-5xl">
                شروعی آرام، علمی و بدون سرزنش؛
                <br />
                <span className="inline-flex items-center gap-2 text-teal-brand">
                  <span>نورا را دریافت کنید</span>
                  <ArrowDown className="h-7 w-7 sm:h-9 sm:w-9" />
                </span>
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-ink-3 sm:text-base">
                لینک رسمی کافه‌بازار و مایکت بلافاصله پس از تأیید نهایی انتشار استورها در همین بخش
                فعال می‌شود. کاربران iOS و دسکتاپ نیز می‌توانند از وب‌اپلیکیشن آفلاین‌محور نورا
                استفاده کنند.
              </p>

              {/* Store Launch Cards wrapped in ReactBits GlareHover */}
              <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
                <GlareHover className="rounded-[1.5rem]">
                  <div
                    className="flex h-full flex-col justify-between rounded-[1.5rem] border p-5"
                    style={{
                      background: "var(--surface-card-solid)",
                      borderColor: "var(--hairline-strong)",
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-sm font-black text-ink-1">
                          <Smartphone className="h-4 w-4 text-wellness-sage" />
                          کافه‌بازار
                        </span>
                        <span className="rounded-full border border-dashed border-ink-3/50 px-2.5 py-0.5 text-[10.5px] font-extrabold text-ink-3">
                          به‌زودی
                        </span>
                      </div>
                      <p className="mt-2.5 text-xs leading-6 text-ink-3">
                        انتشار رسمی نسخه‌ی اندروید نورا در کافه‌بازار در حال طی مراحل بررسی نهایی است.
                      </p>
                    </div>
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => setStoreNote(storeNote === "bazaar" ? null : "bazaar")}
                        className="noura-btn-ghost w-full rounded-xl py-2.5 text-xs font-extrabold"
                      >
                        وضعیت انتشار در کافه‌بازار
                      </button>
                      {storeNote === "bazaar" && (
                        <div
                          className="mt-2.5 rounded-xl border border-dashed p-3 text-[11.5px] leading-6 text-ink-2"
                          style={{
                            borderColor: "var(--hairline-strong)",
                            background: "var(--surface-page)",
                          }}
                        >
                          صفحه‌ی رسمی نورا در کافه‌بازار هنوز منتشر نشده است؛ لینک تأییدشده بلافاصله
                          پس از تأیید استور جایگزین می‌شود.
                        </div>
                      )}
                    </div>
                  </div>
                </GlareHover>

                <GlareHover className="rounded-[1.5rem]">
                  <div
                    className="flex h-full flex-col justify-between rounded-[1.5rem] border p-5"
                    style={{
                      background: "var(--surface-card-solid)",
                      borderColor: "var(--hairline-strong)",
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-sm font-black text-ink-1">
                          <Smartphone className="h-4 w-4 text-teal-brand" />
                          مایکت (Myket)
                        </span>
                        <span className="rounded-full border border-dashed border-ink-3/50 px-2.5 py-0.5 text-[10.5px] font-extrabold text-ink-3">
                          به‌زودی
                        </span>
                      </div>
                      <p className="mt-2.5 text-xs leading-6 text-ink-3">
                        نسخه‌ی بومی منطبق با استاندارد API 36 اندروید (و اندروید ۸ به بالا) برای مایکت.
                      </p>
                    </div>
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => setStoreNote(storeNote === "myket" ? null : "myket")}
                        className="noura-btn-ghost w-full rounded-xl py-2.5 text-xs font-extrabold"
                      >
                        وضعیت انتشار در مایکت
                      </button>
                      {storeNote === "myket" && (
                        <div
                          className="mt-2.5 rounded-xl border border-dashed p-3 text-[11.5px] leading-6 text-ink-2"
                          style={{
                            borderColor: "var(--hairline-strong)",
                            background: "var(--surface-page)",
                          }}
                        >
                          صفحه‌ی رسمی نورا در مایکت هنوز منتشر نشده است؛ لینک مستقیم پس از تأیید
                          نهایی استور قرار می‌گیرد.
                        </div>
                      )}
                    </div>
                  </div>
                </GlareHover>

                <GlareHover glareColor="rgba(255, 143, 0, 0.2)" className="rounded-[1.5rem]">
                  <div
                    className="flex h-full flex-col justify-between rounded-[1.5rem] border p-5"
                    style={{
                      background: "var(--surface-teal)",
                      borderColor: "var(--hairline-strong)",
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-sm font-black text-ink-1">
                          <Globe className="h-4 w-4 text-amber-brand" />
                          وب‌اپلیکیشن (PWA)
                        </span>
                        <span className="rounded-full bg-amber-brand px-2.5 py-0.5 text-[10.5px] font-black text-white">
                          iOS و وب
                        </span>
                      </div>
                      <p className="mt-2.5 text-xs leading-6 text-ink-2">
                        نصب مستقیم روی صفحه‌ی اصلی آیفون یا مرورگر دسکتاپ با پشتیبانی آفلاین در
                        behlife.com.
                      </p>
                    </div>
                    <div className="mt-4">
                      <Magnet className="w-full">
                        <button
                          type="button"
                          onClick={onOpenDownload}
                          className="noura-btn-primary w-full rounded-xl py-2.5 text-xs font-extrabold"
                        >
                          راهنمای نصب و QR
                        </button>
                      </Magnet>
                    </div>
                  </div>
                </GlareHover>
              </div>

              {/* Clean Hairline FAQ + Store-Safe Support Split */}
              <div
                className="mt-14 grid grid-cols-1 gap-8 border-t pt-10 lg:grid-cols-12"
                style={{ borderColor: "var(--hairline)" }}
              >
                <div className="divide-y lg:col-span-7" style={{ borderColor: "var(--hairline)" }}>
                  <h3 className="pb-3 text-base font-black text-ink-1">سؤالات متداول</h3>
                  {FAQ_ITEMS.slice(0, 4).map((faq, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={idx} style={{ borderColor: "var(--hairline)" }}>
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-3 py-4 text-right"
                        >
                          <span className="text-xs font-black text-ink-1 sm:text-sm">{faq.q}</span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-ink-3 transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="pb-4 text-xs leading-7 text-ink-3">{faq.a}</p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-col justify-between lg:col-span-5">
                  <div>
                    <h3 className="text-base font-black text-ink-1">پشتیبانی و ارتباط با تیم نورا</h3>
                    <ul className="mt-4 space-y-3 text-xs leading-6 text-ink-2">
                      <li className="flex items-start gap-2">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-teal-brand" />
                        <span>
                          <strong>از داخل اپلیکیشن:</strong> تنظیمات › ارسال نظر و پیشنهاد
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Info className="mt-1 h-4 w-4 shrink-0 text-amber-brand" />
                        <span>
                          <strong>ایمیل رسمی پشتیبانی:</strong> نشانی اختصاصی مطابق الزام کافه‌بازار
                          و مایکت پیش از انتشار نهایی درج می‌شود.
                        </span>
                      </li>
                    </ul>
                  </div>
                  <div
                    className="mt-6 border-r-2 pr-3.5 text-[11.5px] leading-6 text-ink-3"
                    style={{ borderColor: "rgb(var(--teal-rgb))" }}
                  >
                    پیش از تأیید نهایی شما درباره‌ی جریان ارتباط، هیچ فرم جمع‌آوری شماره موبایل یا
                    ایمیل روی صفحه فعال نشده است.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
