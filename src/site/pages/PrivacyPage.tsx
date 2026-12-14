"use client";

import React, { useState } from "react";
import {
  Camera,
  Check,
  ChevronDown,
  Cpu,
  HeartPulse,
  Lock,
  Moon,
  ShieldCheck,
  Smartphone,
  Trash2,
  Trophy,
} from "lucide-react";
import { FAQ_ITEMS, PRIVACY_PILLARS } from "../../data/nouraData";
import { AnnotationPin } from "../components/AnnotationPin";

const DATA_FLOWS = [
  {
    id: "photo",
    label: "عکس و صدای غذا",
    icon: Camera,
    device: "عکس کامل فقط روی گوشی شما نگهداری می‌شود.",
    ai: "به‌صورت ناشناس (بدون نام و شماره موبایل) تحلیل و بلافاصله حذف می‌شود؛ فقط اثر انگشت دیجیتال جهت جلوگیری از تکرار.",
    control: "قابل ویرایش یا حذف در هر لحظه از تاریخچه‌ی وعده‌ها.",
  },
  {
    id: "sleep-cycle",
    label: "خواب و چرخه‌ی قاعدگی",
    icon: Moon,
    device: "۱۰۰٪ روی حافظه‌ی داخلی گوشی شما ذخیره می‌شود.",
    ai: "هرگز به سرور نورا یا هیچ سرویس هوش مصنوعی ارسال نمی‌شود.",
    control: "با توقف پیگیری چرخه، تمامی سوابق آن بلافاصله از گوشی پاک می‌شود.",
  },
  {
    id: "health-connect",
    label: "داده‌های Health Connect",
    icon: HeartPulse,
    device: "تعداد قدم، فعالیت و خواب فقط روی گوشی شما می‌ماند (وزن با حساب همگام می‌شود).",
    ai: "نورا فقط دسترسی «خواندنی» دارد و هیچ داده‌ای روی Health Connect نمی‌نویسد.",
    control: "در هر زمان از تنظیمات نورا یا خود Health Connect قابل لغو است.",
  },
  {
    id: "league",
    label: "نمایش در لیگ هفتگی",
    icon: Trophy,
    device: "تنظیم حریم خصوصی لیگ به انتخاب شما ذخیره می‌شود.",
    ai: "فقط نام کوچک، امتیاز هفته و استمرار دیده می‌شود؛ شماره‌ی تلفن هرگز نمایش داده نمی‌شود.",
    control: "با یک کلید می‌توانید به حالت ناشناس («کاربر نورا») تغییر دهید.",
  },
];

export const PrivacyPage: React.FC<{ showAnnotations: boolean }> = ({
  showAnnotations,
}) => {
  const [selectedFlow, setSelectedFlow] = useState(0);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const flow = DATA_FLOWS[selectedFlow];

  return (
    <div className="space-y-14 pb-8">
      {/* Architectural Privacy Hero */}
      <section
        className="border-b py-10 sm:py-14"
        style={{ borderColor: "var(--hairline)", background: "var(--surface-teal)" }}
      >
        <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <AnnotationPin
            visible={showAnnotations}
            code="10"
            title="Interactive Data Lifecycle Blueprint"
            reference="Alan (France) + Store Privacy Compliance"
            rationale="Turns legal privacy text into an interactive data-flow simulator so users can trace exactly what happens to food photos, sleep/cycle logs, Health Connect, and league visibility."
            positionClass="top-0 left-4"
          />

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-wellness-sage/15 px-3 py-1 text-xs font-extrabold text-wellness-sage">
              <ShieldCheck className="h-4 w-4" />
              حریم خصوصی، امنیت و قوانین استورها
            </span>
            <h1 className="mt-3 text-3xl font-black text-ink-1 sm:text-4xl">
              تمام اطلاعات کاربران کاملاً محرمانه نگهداری می‌شود
            </h1>
            <p className="mt-3 text-sm leading-7 text-ink-2 sm:text-base">
              نورا بدون تبلیغات، بدون ردیاب‌های تبلیغاتی و بدون دسترسی به موقعیت مکانی ساخته شده
              است. روی هر نوع داده زیر کلیک کنید تا مسیر دقیق نگهداری آن را ببینید.
            </p>
          </div>

          {/* Interactive Data Flow Trace */}
          <div className="noura-solid-card mt-8 rounded-[2rem] p-5 sm:p-7">
            <div className="flex flex-wrap gap-2">
              {DATA_FLOWS.map((item, idx) => {
                const Icon = item.icon;
                const active = selectedFlow === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedFlow(idx)}
                    className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                      active
                        ? "bg-teal-brand text-white shadow-sm"
                        : "bg-ink-1/[0.05] text-ink-2 hover:bg-ink-1/[0.09]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div
                className="rounded-2xl border p-4"
                style={{ borderColor: "var(--hairline)", background: "var(--surface-page)" }}
              >
                <div className="flex items-center gap-2 text-xs font-black text-wellness-sage">
                  <Smartphone className="h-4 w-4" />
                  <span>۱. روی گوشی شما</span>
                </div>
                <p className="mt-2 text-xs leading-6 text-ink-2">{flow.device}</p>
              </div>
              <div
                className="rounded-2xl border p-4"
                style={{ borderColor: "var(--hairline)", background: "var(--surface-page)" }}
              >
                <div className="flex items-center gap-2 text-xs font-black text-teal-brand">
                  <Cpu className="h-4 w-4" />
                  <span>۲. سرور و هوش مصنوعی</span>
                </div>
                <p className="mt-2 text-xs leading-6 text-ink-2">{flow.ai}</p>
              </div>
              <div
                className="rounded-2xl border p-4"
                style={{ borderColor: "var(--hairline)", background: "var(--surface-page)" }}
              >
                <div className="flex items-center gap-2 text-xs font-black text-amber-brand">
                  <Trash2 className="h-4 w-4" />
                  <span>۳. کنترل و حق حذف شما</span>
                </div>
                <p className="mt-2 text-xs leading-6 text-ink-2">{flow.control}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Zone Architecture Pillars */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {PRIVACY_PILLARS.map((pillar) => (
            <div key={pillar.zone} className="noura-card rounded-[1.75rem] p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-black text-ink-1">{pillar.zone}</h2>
                <span
                  className="rounded-full px-3 py-1 text-[11px] font-extrabold"
                  style={{ background: "var(--surface-inset)", color: pillar.accent }}
                >
                  {pillar.badge}
                </span>
              </div>
              <ul className="mt-4 space-y-3">
                {pillar.items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs leading-6 text-ink-2">
                    <Check
                      className="mt-1 h-4 w-4 shrink-0"
                      style={{ color: pillar.accent }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ + Account Control */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-8">
            <h2 className="text-2xl font-black text-ink-1">پرسش‌های متداول حریم خصوصی و استفاده</h2>
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="noura-solid-card overflow-hidden rounded-2xl"
                  style={{
                    borderColor: isOpen ? "var(--hairline-strong)" : "var(--hairline)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 p-4 text-right sm:p-5"
                  >
                    <span className="text-sm font-black text-ink-1">{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-ink-3 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div
                      className="border-t px-4 pb-5 pt-3 text-xs leading-7 text-ink-2 sm:px-5 sm:text-sm"
                      style={{ borderColor: "var(--hairline)", background: "var(--surface-page)" }}
                    >
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="noura-solid-card flex flex-col justify-between rounded-[1.75rem] p-6 lg:col-span-4">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-macro-protein/10 text-macro-protein">
                <Lock className="h-5 w-5" />
              </span>
              <h3 className="mt-3 text-base font-black text-ink-1">حذف دائمی حساب و پشتیبانی</h3>
              <p className="mt-2 text-xs leading-6 text-ink-3">
                هر زمان مایل باشید از مسیر <strong>تنظیمات › حذف حساب کاربری</strong> می‌توانید کل
                اطلاعات حساب و سوابق را از گوشی و سرور پاک کنید.
              </p>
              <p className="mt-3 text-xs leading-6 text-ink-3">
                برای پرسش‌های مرتبط با حریم خصوصی، مسیر <strong>تنظیمات › ارسال نظر و پیشنهاد</strong>{" "}
                فعال است و نشانی ایمیل اختصاصی پشتیبانی پیش از انتشار در استورها درج می‌شود.
              </p>
            </div>
            <div
              className="mt-5 rounded-xl border border-dashed p-3 text-[11px] leading-5 text-ink-3"
              style={{ borderColor: "var(--hairline-strong)", background: "var(--surface-page)" }}
            >
              مطابق ضوابط انتشار کافه‌بازار و مایکت، هیچ فرم غیرضروری برای جمع‌آوری اطلاعات تماس در
              وب‌سایت قرار داده نشده است.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
