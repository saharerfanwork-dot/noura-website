"use client";

import React, { useState } from "react";
import { Download, Sparkles } from "lucide-react";
import { RELEASE_FEATURES } from "../../data/nouraData";
import { faNum } from "../../lib/format";
import { AnnotationPin } from "../components/AnnotationPin";
import { WellnessShowcases } from "../components/WellnessShowcases";

type ReleaseFilter = "all" | "live" | "local" | "soon";

export const FeaturesPage: React.FC<{
  onOpenDownload: () => void;
  showAnnotations: boolean;
}> = ({ onOpenDownload, showAnnotations }) => {
  const [filter, setFilter] = useState<ReleaseFilter>("all");

  const visibleFeatures = RELEASE_FEATURES.filter((item) => {
    if (filter === "all") return true;
    if (filter === "live") return item.status === "live";
    if (filter === "local") return Boolean(item.localOnly);
    return item.status === "soon";
  });

  return (
    <div className="space-y-12 pb-8">
      {/* Editorial Magazine Header Band */}
      <section
        className="noura-hero-bg relative border-b py-10 sm:py-14"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <AnnotationPin
            visible={showAnnotations}
            code="08"
            title="Editorial Capability Showcase + Release Transparency"
            reference="Bespoke Feature Presentation + Reference Live/Soon Honesty"
            rationale="Combines tactile interactive modules for each wellness dimension with the reference's explicit 'In App / Device-Only / Coming Soon' transparency filter."
            positionClass="top-0 left-4"
          />

          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-brand/15 px-3 py-1 text-xs font-extrabold text-ink-1">
                <Sparkles className="h-3.5 w-3.5 text-amber-brand" />
                امکانات واقعی نورا
              </span>
              <h1 className="mt-3 text-3xl font-black text-ink-1 sm:text-4xl">
                شش بُعد سلامت؛ هر بخش با ابزار واقعی خودش
              </h1>
              <p className="mt-3 text-sm leading-7 text-ink-2 sm:text-base">
                تمامی بخش‌های تعاملی زیر بر اساس قابلیت‌های پیاده‌سازی‌شده در اپلیکیشن نورا طراحی
                شده‌اند و وضعیت بخش‌های «در راه (به‌زودی)» نیز با شفافیت کامل جدا شده است.
              </p>
            </div>

            <div className="grid w-full grid-cols-3 gap-2.5 sm:w-auto">
              <div className="noura-solid-card rounded-2xl px-4 py-3 text-center">
                <div className="text-xl font-black text-teal-brand">{faNum(6)}</div>
                <div className="text-[11px] font-bold text-ink-3">بخش آماده در اپ</div>
              </div>
              <div className="noura-solid-card rounded-2xl px-4 py-3 text-center">
                <div className="text-xl font-black text-wellness-cycle">{faNum(2)}</div>
                <div className="text-[11px] font-bold text-ink-3">۱۰۰٪ روی گوشی</div>
              </div>
              <div className="noura-solid-card rounded-2xl px-4 py-3 text-center">
                <div className="text-xl font-black text-amber-brand">{faNum(2)}</div>
                <div className="text-[11px] font-bold text-ink-3">در راه (به‌زودی)</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Feature Showcases */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <WellnessShowcases />
      </section>

      {/* Full Filterable Release Matrix */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="noura-solid-card rounded-[2rem] p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-black text-ink-1 sm:text-2xl">
                فهرست کامل وضعیت انتشار امکانات
              </h2>
              <p className="mt-1 text-xs text-ink-3">
                فیلتر کنید تا ببینید چه امکاناتی هم‌اکنون در اپ فعال، محلی یا در حال آماده‌سازی هستند.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "all" as ReleaseFilter, label: `همه (${faNum(RELEASE_FEATURES.length)})` },
                { id: "live" as ReleaseFilter, label: "آماده در اپ" },
                { id: "local" as ReleaseFilter, label: "فقط روی گوشی شما" },
                { id: "soon" as ReleaseFilter, label: "در راه (به‌زودی)" },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                    filter === f.id
                      ? "bg-teal-brand text-white"
                      : "bg-ink-1/[0.05] text-ink-2 hover:bg-ink-1/[0.09]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visibleFeatures.map((item) => (
              <article
                key={item.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 ${
                  item.status === "soon" ? "border-dashed" : ""
                }`}
                style={{
                  background: "var(--surface-page)",
                  borderColor:
                    item.status === "soon" ? "var(--hairline-strong)" : "var(--hairline)",
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-black text-ink-1">{item.title}</h3>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${
                        item.status === "live"
                          ? "bg-teal-brand text-white"
                          : "border border-dashed border-ink-3/50 text-ink-3"
                      }`}
                    >
                      {item.status === "live" ? "در اپ" : "به‌زودی"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-6 text-ink-3">{item.desc}</p>
                </div>
                <div
                  className="mt-3 border-t pt-2.5 text-[11px] font-bold text-ink-4"
                  style={{ borderColor: "var(--hairline)" }}
                >
                  {item.meta}
                </div>
              </article>
            ))}
          </div>

          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={onOpenDownload}
              className="noura-btn-primary inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-xs font-extrabold sm:text-sm"
            >
              <Download className="h-4 w-4" />
              <span>مشاهده‌ی مسیرهای دریافت نورا</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
