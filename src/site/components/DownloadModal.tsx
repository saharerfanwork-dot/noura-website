"use client";
import { assetPath } from "../../lib/assetPath";

import React, { useState } from "react";
import { Check, Globe, QrCode, Shield, Smartphone, X } from "lucide-react";

interface DownloadModalProps {
  open: boolean;
  onClose: () => void;
}

export const DownloadModal: React.FC<DownloadModalProps> = ({ open, onClose }) => {
  const [tab, setTab] = useState<"android" | "pwa">("android");
  const [storeNotice, setStoreNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const copyLink = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="noura-solid-card relative z-10 w-full max-w-lg overflow-hidden rounded-[2rem] p-5 shadow-2xl sm:p-6"
        style={{ borderColor: "var(--hairline-strong)" }}
        role="dialog"
        aria-modal="true"
        aria-label="دریافت نورا"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-2xl border"
              style={{ background: "var(--surface-page)", borderColor: "var(--hairline)" }}
            >
              <img src={assetPath("/brand/logo.svg")} alt="نورا" className="h-6 w-7" />
            </span>
            <div>
              <h2 className="text-lg font-black text-ink-1">دریافت و شروع با نورا</h2>
              <p className="text-xs text-ink-3">کافه‌بازار، مایکت (اندروید) و وب‌اپلیکیشن (iOS و وب)</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex h-9 w-9 items-center justify-center rounded-full border text-ink-3 hover:text-ink-1"
            style={{ borderColor: "var(--hairline)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Platform Switch */}
        <div
          className="mt-5 grid grid-cols-2 gap-1.5 rounded-2xl p-1"
          style={{ background: "var(--surface-inset)" }}
        >
          <button
            type="button"
            onClick={() => setTab("android")}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold transition ${
              tab === "android"
                ? "bg-teal-brand text-white shadow-sm"
                : "text-ink-2 hover:text-ink-1"
            }`}
          >
            <Smartphone className="h-4 w-4" />
            <span>اندروید (بازار و مایکت)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("pwa")}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold transition ${
              tab === "pwa"
                ? "bg-teal-brand text-white shadow-sm"
                : "text-ink-2 hover:text-ink-1"
            }`}
          >
            <Globe className="h-4 w-4" />
            <span>iOS و وب (PWA)</span>
          </button>
        </div>

        {tab === "android" ? (
          <div className="mt-5 space-y-4">
            <div
              className="flex flex-col items-center gap-4 rounded-2xl border p-4 sm:flex-row"
              style={{ borderColor: "var(--hairline)", background: "var(--surface-page)" }}
            >
              <div
                className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl border bg-white text-slate-800 shadow-sm"
                style={{ borderColor: "var(--hairline)" }}
              >
                <QrCode className="h-14 w-14 text-[#0D424D]" />
                <span className="mt-0.5 text-[9px] font-bold text-slate-500">behlife.com</span>
              </div>
              <div className="text-center sm:text-right">
                <div className="text-sm font-extrabold text-ink-1">اپلیکیشن بومی اندروید (API 26–36)</div>
                <p className="mt-1 text-xs leading-6 text-ink-3">
                  شامل ثبت غذا با عکس و صدا، Health Connect، پایش خواب، چرخه‌ی قاعدگی، فستینگ ۲۴
                  ساعته و لیگ هفتگی.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() =>
                  setStoreNotice(
                    "صفحه‌ی رسمی نورا در کافه‌بازار در مرحله‌ی بررسی است و لینک تأییدشده بلافاصله پس از انتشار قرار می‌گیرد."
                  )
                }
                className="noura-btn-primary flex items-center justify-center gap-2 rounded-2xl py-3 text-xs font-extrabold"
              >
                <Smartphone className="h-4 w-4" />
                <span>کافه‌بازار (به‌زودی)</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setStoreNotice(
                    "صفحه‌ی رسمی نورا در مایکت در حال آماده‌سازی است و لینک مستقیم پس از تأیید استور فعال می‌شود."
                  )
                }
                className="noura-btn-ghost flex items-center justify-center gap-2 rounded-2xl py-3 text-xs font-bold"
              >
                <Smartphone className="h-4 w-4" />
                <span>مایکت (به‌زودی)</span>
              </button>
            </div>

            {storeNotice && (
              <div
                className="rounded-xl border border-dashed p-3 text-xs leading-6 text-ink-2"
                style={{ borderColor: "var(--hairline-strong)", background: "var(--surface-inset)" }}
              >
                {storeNotice}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div
              className="rounded-2xl border p-4"
              style={{ borderColor: "var(--hairline)", background: "var(--surface-page)" }}
            >
              <div className="text-sm font-extrabold text-ink-1">وب‌اپلیکیشن نورا برای iOS و دسکتاپ</div>
              <p className="mt-1.5 text-xs leading-6 text-ink-3">
                در مرورگر سافاری آیفون یا کروم دسکتاپ بدون نیاز به فروشگاه، نورا را با پشتیبانی آفلاین
                (IndexedDB) روی صفحه‌ی اصلی خود نصب کنید.
              </p>
              <ol className="mt-3 space-y-1.5 text-xs font-semibold text-ink-2">
                <li>۱. نشانی <span className="font-bold text-teal-brand">behlife.com</span> را در Safari یا Chrome باز کنید.</li>
                <li>۲. گزینه‌ی «افزودن به صفحه‌ی اصلی» (Add to Home Screen) را لمس کنید.</li>
                <li>۳. بلافاصله ثبت وعده‌های ایرانی را آغاز کنید.</li>
              </ol>
            </div>
            <button
              type="button"
              onClick={copyLink}
              className="noura-btn-teal flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-extrabold"
            >
              {copied ? <Check className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
              <span>{copied ? "نشانی behlife.com کپی شد" : "کپی نشانی نسخه‌ی وب (behlife.com)"}</span>
            </button>
          </div>
        )}

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-medium text-ink-4">
          <Shield className="h-3.5 w-3.5 text-wellness-sage" />
          <span>شروع رایگان • بدون تبلیغات • حذف دائمی حساب در هر زمان</span>
        </div>
      </div>
    </div>
  );
};
