"use client";

import React from "react";
import { ArrowLeft, ShieldCheck, Smartphone, Sparkles } from "lucide-react";
import { PageId } from "../../../types/wireframe";
import { PhoneMockupFrame } from "./PhoneMockupFrame";

interface IntroNoraSectionProps {
  onNavigate: (page: PageId) => void;
}

/**
 * Section A («تمام ابعاد سلامت»):
 * Showcases a single continuous, native-portrait (9:20) real-app overview video
 * recorded directly from the installed Nora app (com.behlife.noura.demo):
 *   Home (خانه) → Statistics (آمار) → Plus (+) menu → Discover (کشف)
 */
export const IntroNoraSection: React.FC<IntroNoraSectionProps> = ({
  onNavigate,
}) => {
  return (
    <section
      id="intro-nora"
      className="border-t border-[#1D1A18]/8 bg-white py-20 sm:py-28"
    >
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-7">
          <div className="text-xs font-extrabold tracking-wide text-[#0D424D]">
            نورا چیست؟
          </div>
          <h2 className="mt-3 text-[clamp(1.75rem,3.6vw,2.75rem)] font-black leading-[1.3] text-[#1D1A18]">
            تمام ابعاد سلامت روزانه‌ی شما، یک‌جا و ساده در یک اپلیکیشن
          </h2>
          <p className="mt-5 max-w-xl text-sm leading-8 text-[#1D1A18]/72 sm:text-base">
            نورا یک اپلیکیشن موبایل برای مدیریت آگاهانه‌ی سلامت در زندگی واقعی
            است. به‌جای جابه‌جایی بین چند برنامه‌ی پراکنده، ثبت غذای ایرانی، پایش
            خواب، چرخه‌ی قاعدگی، فستینگ، مصرف آب و فعالیت بدنی را کنار هم و با
            زبان فارسی می‌بینید.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Smartphone,
                title: "ساخته‌شده برای موبایل",
                desc: "ثبت سریع در چند ثانیه، هرجا که هستید.",
              },
              {
                icon: Sparkles,
                title: "بومی برای سفره‌ی ایرانی",
                desc: "شناخت دقیق غذاها، واحدهای سرو و تقویم شمسی.",
              },
              {
                icon: ShieldCheck,
                title: "محرمانه و بدون تبلیغ",
                desc: "اطلاعات سلامت شما در کنترل خودتان باقی می‌ماند.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#1D1A18]/8 bg-[#FFF4E9]/55 p-4"
              >
                <item.icon className="h-5 w-5 text-[#FE8B03]" />
                <div className="mt-2.5 text-sm font-extrabold text-[#1D1A18]">
                  {item.title}
                </div>
                <p className="mt-1 text-xs leading-6 text-[#1D1A18]/65">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <button
              type="button"
              onClick={() => onNavigate("try-now")}
              className="inline-flex items-center gap-2 text-sm font-extrabold text-[#0D424D] transition hover:text-[#FE8B03]"
            >
              <span>برآورد هدف روزانه با ارزیابی سریع نورا</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center lg:col-span-5">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-6 rounded-[3.2rem] bg-[#FFF4E9]"
            />

            <PhoneMockupFrame
              src="/images/nora-app/home-dashboard.png"
              videoSrc="/videos/nora-app/nora-overview.mp4"
              posterSrc="/images/nora-app/home-dashboard.png"
              loopVideo
              alt="مرور واقعی چهار بخش اصلی اپلیکیشن نورا: خانه، آمار، منوی سریع + و کشف"
              size="lg"
              className="relative"
            />
          </div>

          <p className="relative z-10 mt-5 text-center text-[11.5px] font-bold text-[#1D1A18]/52">
            خانه ← آمار ← منوی + ← کشف
          </p>
        </div>
      </div>
    </section>
  );
};
