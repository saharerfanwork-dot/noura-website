"use client";

import React from "react";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { PageId } from "../../../types/wireframe";

interface MarketingHeroProps {
  onNavigate: (page: PageId) => void;
}

/**
 * Calm, centered, YAZIO-inspired Hero section.
 * Immediately visible on load — zero preloader delay, zero click-to-reveal,
 * zero floating feature labels.
 */
export const MarketingHero: React.FC<MarketingHeroProps> = ({ onNavigate }) => {
  const scrollToIntro = () => {
    const el = document.getElementById("intro-nora");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      id="hero"
      className="relative flex min-h-[78vh] items-center justify-center overflow-hidden bg-[#FFF4E9] px-4 py-20 sm:min-h-[82vh] sm:px-6 lg:px-8"
    >
      {/* Subtle warm ambient illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[540px] w-[760px] -translate-x-1/2 rounded-full opacity-55 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(254,139,3,0.22) 0%, rgba(255,212,163,0.14) 45%, transparent 72%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-3xl text-center">
        <div className="text-[clamp(3.2rem,8.5vw,5.8rem)] font-black leading-[1.05] tracking-tight text-[#FE8B03]">
          نورا
        </div>

        <h1 className="mt-4 text-[clamp(1.85rem,4.5vw,3.15rem)] font-extrabold leading-[1.28] tracking-tight text-[#1D1A18]">
          همراه همیشگی سلامت شما
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#1D1A18]/68 sm:text-base sm:leading-8">
          تغذیه، خواب، چرخه، فستینگ، آب و فعالیت روزانه — همه در یک اپلیکیشن
          آرام، فارسی و علمی روی گوشی شما.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate("try-now")}
            className="inline-flex items-center gap-2.5 rounded-full bg-[#FE8B03] px-9 py-4 text-base font-black text-white shadow-[0_16px_36px_-12px_rgba(254,139,3,0.68)] transition hover:-translate-y-0.5 hover:bg-[#E57D02] focus:outline-none focus:ring-4 focus:ring-[#FE8B03]/30"
          >
            <span>شروع کنید | Try Now</span>
            <ArrowLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={scrollToIntro}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-[#1D1A18]/58 transition hover:text-[#0D424D]"
          >
            <span>آشنایی بیشتر با نورا</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
