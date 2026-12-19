"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FaqItem {
  q: string;
  a: string;
}

const MARKETING_FAQS: FaqItem[] = [
  {
    q: "نورا چیست؟",
    a: "نورا یک اپلیکیشن موبایل فارسی برای مدیریت یکپارچه‌ی سلامت روزمره است که ثبت غذای ایرانی، تغذیه، خواب، چرخه‌ی قاعدگی، فستینگ، آب و فعالیت بدنی را کنار هم قرار می‌دهد.",
  },
  {
    q: "آیا نورا رایگان است؟",
    a: "امکانات اصلی اپلیکیشن برای استفاده روزمره در دسترس هستند و برخی قابلیت‌های تکمیلی و حرفه‌ای به‌صورت شفاف در قالب نسخه‌ی پرو ارائه می‌شوند.",
  },
  {
    q: "آیا ثبت غذا و پایش‌ها داخل وب‌سایت انجام می‌شود؟",
    a: "خیر. این وب‌سایت برای معرفی نورا، آشنایی با امکانات و انجام ارزیابی اولیه‌ی «شروع کنید» طراحی شده است. تمام ثبت‌های روزانه و پایشگرها داخل اپلیکیشن موبایل نورا انجام می‌شوند.",
  },
  {
    q: "نورا برای چه کسانی مناسب است؟",
    a: "برای هر کسی که می‌خواهد بدون رژیم‌های سخت و پراکنده، عادت‌های تغذیه، خواب، آب و تحرک خود را آگاهانه‌تر بشناسد و در درازمدت حفظ کند.",
  },
  {
    q: "اطلاعات من چطور محاسبه و نگهداری می‌شود؟",
    a: "ارزیابی اولیه‌ی داخل این وب‌سایت فقط روی مرورگر شما محاسبه و ذخیره می‌شود و به هیچ سروری ارسال نمی‌گردد. در اپلیکیشن موبایل نیز حریم خصوصی کاربر اولویت اصلی است و ثبت چرخه‌ی قاعدگی کاملاً اختیاری است.",
  },
  {
    q: "آیا هدف کالری و درشت‌مغذی‌ها علمی است؟",
    a: "بله. نورا از فرمول استاندارد میفلین–سن‌ژئور همراه با ضرایب تحرک روزانه، سقف ایمن کاهش وزن (حداکثر ۲۵٪ کمتر از نیاز روزانه) و کف ایمن کالری ۱۲۰۰ تا ۱۵۰۰ استفاده می‌کند.",
  },
  {
    q: "آیا نورا جایگزین پزشک یا متخصص تغذیه است؟",
    a: "خیر. نورا ابزار پزشکی نیست، تشخیص یا درمان ارائه نمی‌دهد و جایگزین پزشک یا متخصص تغذیه نیست. در شرایطی مانند بارداری، دیابت یا اختلالات خوردن حتماً با پزشک مشورت کنید.",
  },
  {
    q: "آیا نورا از Health Connect پشتیبانی می‌کند؟",
    a: "بله، اپلیکیشن اندروید نورا می‌تواند با اجازه‌ی اختیاری شما، اطلاعات خواندنی قدم‌ها، تمرین‌ها و وزن را از Health Connect دریافت کند.",
  },
  {
    q: "چطور اپلیکیشن نورا را دانلود کنم؟",
    a: "از بخش «دریافت نورا» در پایین همین صفحه می‌توانید وضعیت انتشار در کافه‌بازار و مایکت را ببینید. پس از نهایی شدن لینک‌های رسمی فروشگاه‌ها، دریافت مستقیم از همین صفحه در دسترس قرار می‌گیرد.",
  },
];

/**
 * Section F: Clean, accessible FAQ accordion with 9 essential questions.
 */
export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="border-t border-[#1D1A18]/8 bg-[#FFF4E9] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[820px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="text-xs font-extrabold tracking-wide text-[#0D424D]">
            سوالات متداول
          </div>
          <h2 className="mt-3 text-[clamp(1.75rem,3.5vw,2.55rem)] font-black leading-tight text-[#1D1A18]">
            پاسخ روشن به پرسش‌های پرتکرار شما
          </h2>
        </div>

        <div className="mt-12 space-y-3">
          {MARKETING_FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-[#1D1A18]/8 bg-white transition"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-right text-sm font-extrabold text-[#1D1A18] transition hover:text-[#FE8B03] sm:px-6 sm:py-5 sm:text-base"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#1D1A18]/50 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#FE8B03]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#1D1A18]/6 px-5 pb-5 pt-3 text-sm leading-7 text-[#1D1A18]/72 sm:px-6">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
