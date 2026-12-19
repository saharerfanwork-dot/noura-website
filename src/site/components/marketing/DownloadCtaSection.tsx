"use client";

import React from "react";
import { ArrowLeft, Smartphone } from "lucide-react";
import { assetPath } from "../../../lib/assetPath";
import { PageId } from "../../../types/wireframe";

interface DownloadCtaSectionProps {
  onNavigate: (page: PageId) => void;
  onOpenDownload: () => void;
}

/**
 * Section H: Final calm download CTA showcasing the real Nora app icon,
 * Try Now shortcut, and honest store availability cards (no invented URLs).
 */
export const DownloadCtaSection: React.FC<DownloadCtaSectionProps> = ({
  onNavigate,
  onOpenDownload,
}) => {
  return (
    <section
      id="download"
      className="border-t border-[#1D1A18]/8 bg-[#FFF4E9] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2.4rem] bg-[#0D424D] px-6 py-14 text-center text-white shadow-[0_28px_70px_-28px_rgba(13,66,77,0.55)] sm:px-12 sm:py-16">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.5rem] bg-white p-2.5 shadow-lg">
            <img
              src={assetPath("/brand/icon-512.png")}
              alt="لوگوی رسمی اپلیکیشن نورا"
              className="h-full w-full rounded-xl object-contain"
            />
          </div>

          <h2 className="mt-6 text-[clamp(1.75rem,3.8vw,2.75rem)] font-black leading-tight">
            نورا را روی گوشی خود داشته باشید
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-white/78 sm:text-base">
            همه‌ی امکانات ثبت غذا، خواب، چرخه، فستینگ، آب و ورزش در اپلیکیشن
            موبایل نورا در کنار شماست.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => onNavigate("try-now")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FE8B03] px-8 py-4 text-sm font-black text-white shadow-[0_14px_30px_-10px_rgba(254,139,3,0.65)] transition hover:bg-[#E57D02] sm:w-auto"
            >
              <span>شروع کنید | Try Now</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenDownload}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-4 text-sm font-extrabold text-white transition hover:bg-white/20 sm:w-auto"
            >
              <Smartphone className="h-4 w-4" />
              <span>وضعیت دریافت نسخه</span>
            </button>
          </div>

          <div className="mx-auto mt-10 grid max-w-xl gap-3 sm:grid-cols-2">
            {[
              {
                name: "کافه‌بازار",
                status: "در حال آماده‌سازی انتشار رسمی",
              },
              {
                name: "مایکت",
                status: "در حال آماده‌سازی انتشار رسمی",
              },
            ].map((store) => (
              <button
                key={store.name}
                type="button"
                onClick={onOpenDownload}
                className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 text-right transition hover:bg-white/16"
              >
                <div>
                  <div className="text-sm font-black text-white">
                    {store.name}
                  </div>
                  <div className="mt-0.5 text-[11px] text-white/70">
                    {store.status}
                  </div>
                </div>
                <span className="rounded-full bg-[#FE8B03]/25 px-2.5 py-1 text-[10px] font-bold text-[#FFD199]">
                  به‌زودی
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
