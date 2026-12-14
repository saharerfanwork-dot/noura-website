"use client";

import React, { useState } from "react";
import { Check, Download, Globe, ShieldCheck, Smartphone, Trophy } from "lucide-react";
import { AnnotationPin } from "../components/AnnotationPin";

export const DownloadPage: React.FC<{
  onOpenDownload: () => void;
  showAnnotations: boolean;
}> = ({ onOpenDownload, showAnnotations }) => {
  const [storeFeedback, setStoreFeedback] = useState<"bazaar" | "myket" | null>(null);

  return (
    <div className="space-y-12 pb-8">
      {/* OS-Aware Store Launch Hero */}
      <section
        className="noura-hero-bg relative border-b py-10 sm:py-14"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <AnnotationPin
            visible={showAnnotations}
            code="11"
            title="OS-Aware Store Launch Hub (Cafe Bazaar, Myket & PWA)"
            reference="Reference Q4 Store Transparency + Honest Platform Matrix"
            rationale="Clearly separates upcoming Iranian Android store listings (Cafe Bazaar & Myket) with interactive status disclosure, Android technical requirements (API 26–36), and live Web PWA install for iOS/Desktop."
            positionClass="top-0 left-4"
          />

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-brand/15 px-3 py-1 text-xs font-extrabold text-ink-1">
              <Download className="h-3.5 w-3.5 text-amber-brand" />
              نسخه‌ها و دریافت نورا
            </span>
            <h1 className="mt-3 text-3xl font-black text-ink-1 sm:text-4xl">
              اندروید بومی در کافه‌بازار و مایکت، و نسخه‌ی وب برای iOS و دسکتاپ
            </h1>
            <p className="mt-3 text-sm leading-7 text-ink-2 sm:text-base">
              لینک‌های رسمی کافه‌بازار و مایکت بلافاصله پس از تأیید انتشار استورها فعال می‌شوند و
              هیچ لینک غیررسمی یا تأییدنشده‌ای نمایش داده نمی‌شود.
            </p>
          </div>

          {/* Interactive Cafe Bazaar & Myket Store Cards */}
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="noura-solid-card flex flex-col justify-between rounded-[1.75rem] p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-wellness-sage/15 text-wellness-sage">
                      <Smartphone className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-black text-ink-1">کافه‌بازار (Cafe Bazaar)</h2>
                      <div className="text-xs text-ink-3">نسخه‌ی رسمی اندروید نورا</div>
                    </div>
                  </div>
                  <span className="rounded-full border border-dashed border-ink-3/50 px-3 py-1 text-xs font-extrabold text-ink-3">
                    به‌زودی
                  </span>
                </div>
                <p className="mt-4 text-xs leading-6 text-ink-2 sm:text-sm">
                  انتشار رسمی نسخه‌ی اندروید نورا در کافه‌بازار در حال طی مراحل بررسی و آماده‌سازی
                  نهایی است (سازگار با اندروید ۸ به بالا و Health Connect).
                </p>
              </div>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() =>
                    setStoreFeedback(storeFeedback === "bazaar" ? null : "bazaar")
                  }
                  className="noura-btn-primary w-full rounded-2xl py-3 text-xs font-extrabold"
                >
                  نمایش وضعیت انتشار در کافه‌بازار
                </button>
                {storeFeedback === "bazaar" && (
                  <div
                    className="mt-3 rounded-xl border border-dashed p-3 text-xs leading-6 text-ink-2"
                    style={{ borderColor: "var(--hairline-strong)", background: "var(--surface-page)" }}
                  >
                    صفحه‌ی رسمی نورا در کافه‌بازار هنوز منتشر نشده است. لینک تأییدشده بلافاصله پس
                    از تأیید استور در مرحله‌ی تولید جایگزین این وضعیت می‌شود.
                  </div>
                )}
              </div>
            </div>

            <div className="noura-solid-card flex flex-col justify-between rounded-[1.75rem] p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-brand/10 text-teal-brand">
                      <Smartphone className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-black text-ink-1">مایکت (Myket)</h2>
                      <div className="text-xs text-ink-3">منطبق با استاندارد API 36 اندروید</div>
                    </div>
                  </div>
                  <span className="rounded-full border border-dashed border-ink-3/50 px-3 py-1 text-xs font-extrabold text-ink-3">
                    به‌زودی
                  </span>
                </div>
                <p className="mt-4 text-xs leading-6 text-ink-2 sm:text-sm">
                  نسخه‌ی بومی Flutter نورا با اجرای ۶۰ تا ۱۲۰ فریم، ذخیره‌سازی آفلاین SQLite و
                  یادآوری‌های هوشمند برای انتشار در مایکت آماده می‌شود.
                </p>
              </div>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() =>
                    setStoreFeedback(storeFeedback === "myket" ? null : "myket")
                  }
                  className="noura-btn-teal w-full rounded-2xl py-3 text-xs font-extrabold"
                >
                  نمایش وضعیت انتشار در مایکت
                </button>
                {storeFeedback === "myket" && (
                  <div
                    className="mt-3 rounded-xl border border-dashed p-3 text-xs leading-6 text-ink-2"
                    style={{ borderColor: "var(--hairline-strong)", background: "var(--surface-page)" }}
                  >
                    صفحه‌ی رسمی نورا در مایکت هنوز منتشر نشده است. لینک مستقیم تنها پس از دریافت
                    نشانی نهایی استور قرار داده می‌شود.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Comparison + Web PWA */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="noura-card rounded-[2rem] p-6 lg:col-span-7">
            <h2 className="text-xl font-black text-ink-1">
              مقایسه‌ی نسخه‌ی بومی اندروید و وب‌اپلیکیشن (PWA)
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div
                className="noura-solid-card rounded-2xl p-4"
                style={{ background: "var(--surface-page)" }}
              >
                <div className="text-sm font-black text-amber-brand">اپلیکیشن اندروید (Flutter)</div>
                <ul className="mt-3 space-y-2 text-xs font-semibold text-ink-2">
                  {[
                    "ثبت غذا با عکس، صدا و ۲٬۲۰۰+ غذای ایرانی",
                    "اتصال خواندنی به Health Connect",
                    "گزارش شبانه‌ی خواب و چرخه‌ی قاعدگی محلی",
                    "ساعت ۲۴ ساعته‌ی فستینگ و اعلان بومی",
                    "لیگ هفتگی ۲۰ نفره و ۸ درس کوتاه",
                  ].map((x, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-brand" />
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className="noura-solid-card rounded-2xl p-4"
                style={{ background: "var(--surface-page)" }}
              >
                <div className="text-sm font-black text-teal-brand">وب‌اپلیکیشن (iOS و دسکتاپ)</div>
                <ul className="mt-3 space-y-2 text-xs font-semibold text-ink-2">
                  {[
                    "نصب بدون فروشگاه از Safari / Chrome",
                    "معماری آفلاین‌محور با IndexedDB",
                    "ثبت غذا با عکس، صدا و متن فارسی",
                    "حالت روشن و تیره‌ی خودکار با طلوع و غروب",
                    "اندازه‌ی متن و کنتراست بالا برای دسترسی‌پذیری",
                  ].map((x, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-brand" />
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="noura-solid-card flex flex-col justify-between rounded-[2rem] p-6 lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-brand/10 px-3 py-1 text-xs font-extrabold text-teal-brand">
                <Globe className="h-3.5 w-3.5" />
                نصب روی آیفون و دسکتاپ
              </span>
              <h3 className="mt-3 text-lg font-black text-ink-1">۳ گام نصب نسخه‌ی وب (PWA)</h3>
              <ol className="mt-3 space-y-2.5 text-xs leading-6 text-ink-2">
                <li>۱. نشانی <strong className="text-teal-brand">behlife.com</strong> را در Safari یا Chrome باز کنید.</li>
                <li>۲. گزینه‌ی «افزودن به صفحه‌ی اصلی» (Add to Home Screen) را انتخاب کنید.</li>
                <li>۳. آیکون نورا کنار اپ‌های شما قرار می‌گیرد و به‌صورت آفلاین نیز کار می‌کند.</li>
              </ol>
            </div>
            <button
              type="button"
              onClick={onOpenDownload}
              className="noura-btn-teal mt-5 w-full rounded-2xl py-3 text-xs font-extrabold"
            >
              باز کردن راهنمای نصب و QR
            </button>
          </div>
        </div>
      </section>

      {/* Honest Free vs Coming Soon Pro Billing Banner */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div
          className="noura-solid-card flex flex-col items-start justify-between gap-5 rounded-[2rem] p-6 sm:flex-row sm:items-center"
          style={{ background: "var(--surface-teal)" }}
        >
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-brand/15 text-amber-brand">
              <Trophy className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-black text-ink-1">
                شفافیت درباره‌ی نورا پرو و پرداخت درون‌برنامه‌ای
              </h3>
              <p className="mt-1 max-w-2xl text-xs leading-6 text-ink-2">
                ثبت وعده‌ها، برنامه‌ی شخصی، همه‌ی الگوهای فستینگ، خواب، چرخه و درس‌های علمی آزادند.
                پرداخت مستقیم اشتراک نورا پرو پس از اتصال SDK کافه‌بازار و مایکت (به‌زودی) اعلام
                می‌شود؛ در حال حاضر با امتیاز روزانه و لیگ هفتگی می‌توانید بلیت ۲ و ۵ روزه‌ی پرو
                دریافت کنید.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 text-xs font-extrabold text-wellness-sage">
            <ShieldCheck className="h-4 w-4" />
            <span>بدون تبلیغات مزاحم</span>
          </div>
        </div>
      </section>
    </div>
  );
};
