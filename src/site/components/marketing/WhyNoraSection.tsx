"use client";

import React from "react";
import {
  BookOpen,
  Lock,
  Smartphone,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";

const VALUE_POINTS = [
  {
    icon: UtensilsCrossed,
    title: "طراحی‌شده برای سفره و زبان فارسی",
    desc: "بانک غذای ایرانی، واحدهای سرو آشنا و تقویم شمسی باعث می‌شوند ثبت روزانه واقعی و بدون دردسر باشد.",
  },
  {
    icon: Sparkles,
    title: "همه‌چیز در یک اپلیکیشن آرام",
    desc: "تغذیه، خواب، چرخه‌ی قاعدگی، فستینگ، آب و فعالیت بدنی بدون شلوغی و کنار هم قرار دارند.",
  },
  {
    icon: BookOpen,
    title: "مبتنی بر منابع علمی شناخته‌شده",
    desc: "محاسبه‌ی کالری با فرمول میفلین–سن‌ژئور، سقف‌های ایمن و معرفی الگوهای معتبر مثل DASH و مدیترانه‌ای.",
  },
  {
    icon: Lock,
    title: "احترام واقعی به حریم خصوصی",
    desc: "ثبت چرخه اختیاری است، تبلیغات آزاردهنده وجود ندارد و داده‌های سلامت شما در کنترل خودتان می‌مانند.",
  },
  {
    icon: Smartphone,
    title: "تمرکز بر استمرار، نه کمال‌گرایی",
    desc: "با تجربه‌ی سریع موبایلی و هدف‌گذاری واقع‌بینانه، به‌جای رژیم‌های سخت به عادت‌های ماندگار می‌رسید.",
  },
];

/**
 * Section E: 5 concise, credible value points explaining why Nora exists.
 */
export const WhyNoraSection: React.FC = () => {
  return (
    <section
      id="why-nora"
      className="border-t border-[#1D1A18]/8 bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="text-xs font-extrabold tracking-wide text-[#0D424D]">
              چرا نورا؟
            </div>
            <h2 className="mt-3 text-[clamp(1.75rem,3.4vw,2.6rem)] font-black leading-[1.3] text-[#1D1A18]">
              ساده، صادق و ساخته‌شده برای زندگی روزمره‌ی شما
            </h2>
            <p className="mt-4 text-sm leading-8 text-[#1D1A18]/70 sm:text-base">
              نورا با شعارهای اغراق‌آمیز و رژیم‌های سخت‌گیرانه کاری ندارد. هدف ما
              ساختن ابزاری دقیق و آرام است که در درازمدت کنار شما بماند.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {VALUE_POINTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`rounded-[1.6rem] border border-[#1D1A18]/8 bg-[#FFF4E9]/50 p-6 ${
                    idx === VALUE_POINTS.length - 1 ? "sm:col-span-2" : ""
                  }`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#FE8B03] shadow-sm">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-black text-[#1D1A18]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-[#1D1A18]/70 sm:text-sm sm:leading-7">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
