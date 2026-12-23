"use client";

import React from "react";
import { ArrowLeft } from "lucide-react";
import { PageId } from "../../../types/wireframe";

interface HowItWorksSectionProps {
  onNavigate: (page: PageId) => void;
}

const STEPS = [
  {
    num: "۱",
    title: "مشخص کردن هدف",
    desc: "کاهش، حفظ یا افزایش وزن و اولویت‌های جانبی‌تان را در دو دقیقه انتخاب می‌کنید.",
  },
  {
    num: "۲",
    title: "دریافت برنامه‌ی شخصی",
    desc: "نورا بر اساس فرمول علمی میفلین–سن‌ژئور کالری، درشت‌مغذی‌ها و هدف آب را می‌سازد.",
  },
  {
    num: "۳",
    title: "ثبت ساده‌ی عادت‌های روزانه",
    desc: "غذا، خواب، آب، فستینگ، چرخه و فعالیت بدنی را بدون پیچیدگی در اپ ثبت می‌کنید.",
  },
  {
    num: "۴",
    title: "شناخت الگوها و روندها",
    desc: "گزارش‌های هفتگی و تقویم ماهانه‌ی شمسی تصویر روشنی از عادت‌های واقعی‌تان می‌دهند.",
  },
  {
    num: "۵",
    title: "تداوم آرام و پایدار",
    desc: "با پیشنهادهای کاربردی و انگیزه‌سازی سالم، مسیر سلامت را بی‌فشار ادامه می‌دهید.",
  },
];

/**
 * Section C: 5-step sequence explaining how Nora works in daily life.
 */
export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({
  onNavigate,
}) => {
  return (
    <section
      id="how-it-works"
      className="border-t border-[#1D1A18]/8 bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-extrabold tracking-wide text-[#0D424D]">
            چگونه کار می‌کند؟
          </div>
          <h2 className="mt-3 text-[clamp(1.75rem,3.6vw,2.7rem)] font-black leading-tight text-[#1D1A18]">
            پنج قدم ساده از شناخت بدن تا عادت پایدار
          </h2>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="relative flex flex-col rounded-[1.6rem] border border-[#1D1A18]/8 bg-[#FFF4E9]/55 p-6"
            >
              <span className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FE8B03] text-base font-black text-white">
                <svg
                  className="noura-step-orbit-svg pointer-events-none absolute -inset-[4px] h-[48px] w-[48px] overflow-visible"
                  viewBox="0 0 48 48"
                  fill="none"
                  aria-hidden="true"
                >
                  {/* Subtle ambient circular path */}
                  <circle
                    cx="24"
                    cy="24"
                    r="21.5"
                    stroke="#FE8B03"
                    strokeOpacity="0.22"
                    strokeWidth="1.25"
                  />
                  {/* Continuously orbiting orange light trail & bright spark */}
                  <g className="noura-step-orbit">
                    <circle
                      cx="24"
                      cy="24"
                      r="21.5"
                      pathLength="100"
                      stroke="#FE8B03"
                      strokeOpacity="0.7"
                      strokeWidth="3.5"
                      strokeDasharray="24 76"
                      strokeLinecap="round"
                      className="noura-step-orbit-glow"
                    />
                    <circle
                      cx="24"
                      cy="24"
                      r="21.5"
                      pathLength="100"
                      stroke="#FFD280"
                      strokeWidth="2.1"
                      strokeDasharray="9 91"
                      strokeDashoffset="-15"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="24"
                      cy="24"
                      r="21.5"
                      pathLength="100"
                      stroke="#FFF6E0"
                      strokeWidth="1.6"
                      strokeDasharray="3 97"
                      strokeDashoffset="-21"
                      strokeLinecap="round"
                    />
                  </g>
                </svg>
                <span className="relative z-10">{step.num}</span>
              </span>
              <h3 className="mt-4 text-base font-black text-[#1D1A18]">
                {step.title}
              </h3>
              <p className="mt-2 text-xs leading-6 text-[#1D1A18]/68">
                {step.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={() => onNavigate("try-now")}
            className="inline-flex items-center gap-2 rounded-full bg-[#0D424D] px-8 py-4 text-sm font-black text-white transition hover:bg-[#09323B]"
          >
            <span>همین حالا ارزیابی شخصی را امتحان کنید</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
