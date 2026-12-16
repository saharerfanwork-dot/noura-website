"use client";
import { assetPath } from "../../lib/assetPath";

import React, { useEffect, useRef, useState } from "react";
import {
  Activity,
  BookOpen,
  Camera,
  ChevronDown,
  Clock,
  Download,
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  Utensils,
  X,
} from "lucide-react";
import { ForcedUiState, PageId, ThemeMode } from "../../types/wireframe";
import { AnnotationPin } from "./AnnotationPin";

interface HeaderProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenDownload: () => void;
  forcedState: ForcedUiState;
  onClearForcedState: () => void;
  showAnnotations: boolean;
}

const FEATURE_DROPDOWN_ITEMS = [
  {
    icon: Camera,
    title: "ثبت با عکس، صدا و متن فارسی",
    desc: "تحلیل هوشمند غذای ایرانی با اصلاح دستی و بانک بومی",
    color: "rgb(var(--accent-rgb))",
    page: "features" as PageId,
  },
  {
    icon: Utensils,
    title: "دستیار «چه بخورم؟»",
    desc: "پیشنهاد غذا از مواد یخچال شما یا سفارش بیرون",
    color: "rgb(var(--macro-protein-rgb))",
    page: "features" as PageId,
  },
  {
    icon: Clock,
    title: "فستینگ متناوب و آب",
    desc: "الگوهای ۱۲:۱۲ تا ۱۸:۶ با ساعت ۲۴ ساعته و فازهای بدن",
    color: "rgb(var(--teal-rgb))",
    page: "features" as PageId,
  },
  {
    icon: Activity,
    title: "ورزش، خواب، چرخه و Health Connect",
    desc: "۸۳ فعالیت ورزشی، گزارش شبانه‌ی خواب و پیگیری محرمانه‌ی چرخه",
    color: "rgb(var(--exercise-rgb))",
    page: "features" as PageId,
  },
  {
    icon: Trophy,
    title: "امتیاز، ۵ سطح و لیگ هفتگی",
    desc: "رقابت ۲۰ نفره از شنبه تا جمعه با بلیت نورا پرو",
    color: "#E67800",
    page: "features" as PageId,
  },
  {
    icon: BookOpen,
    title: "۹ الگوی تغذیه و درس‌های ۲ دقیقه‌ای",
    desc: "منابع معتبر WHO، هاروارد، DASH و آزمون‌های کوتاه",
    color: "rgb(var(--sleep-rgb))",
    page: "science" as PageId,
  },
];

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  theme,
  onToggleTheme,
  onOpenDownload,
  forcedState,
  onClearForcedState,
  showAnnotations,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (forcedState === "desktop-dropdown") {
      setDropdownOpen(true);
      setMobileMenuOpen(false);
    } else if (forcedState === "default" || forcedState === "mobile-menu") {
      setDropdownOpen(false);
      setMobileMenuOpen(false);
    }
  }, [forcedState]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const go = (page: PageId) => {
    onNavigate(page);
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    onClearForcedState();
  };

  return (
    <>
      <header
        className="sticky top-0 z-40 border-b transition-colors"
        style={{
          backgroundColor:
            theme === "dark" ? "rgba(29, 26, 24, 0.86)" : "rgba(255, 244, 233, 0.86)",
          borderColor: "var(--hairline)",
          backdropFilter: "blur(16px) saturate(140%)",
          WebkitBackdropFilter: "blur(16px) saturate(140%)",
        }}
      >
        <div className="relative mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-8">
          <AnnotationPin
            visible={showAnnotations}
            code="01"
            title="Adaptive RTL Navigation & Mega-Dropdown"
            reference="Linear + Withings + Noura"
            rationale="Desktop (≥1024px) exposes a calm 1px-hairline header with a use-case mega-dropdown and Noura's real Sun/Moon toggle. Mobile (<1024px) collapses into a full RTL drawer with thumb-friendly actions and zero crowding."
            positionClass="-bottom-3 left-4"
          />

          {/* Brand Mark */}
          <button
            type="button"
            onClick={() => go("home")}
            className="group flex items-center gap-2.5 text-right focus:outline-none"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105"
              style={{
                background: "var(--surface-card-solid)",
                borderColor: "var(--hairline)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <img src={assetPath("/brand/logo.svg")} alt="نشان نورا" className="h-5 w-6 object-contain" />
            </span>
            <div className="flex flex-col leading-none">
              <span className="text-lg font-black tracking-tight text-ink-1">نورا</span>
              <span className="hidden text-[11px] font-semibold text-ink-3 sm:inline">
                دستیار شخصی سلامت
              </span>
            </div>
          </button>

          {/* Desktop & Tablet-Landscape Navigation (≥ 1024px) */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="ناوبری اصلی">
            <button
              type="button"
              onClick={() => go("home")}
              className={`rounded-full px-3.5 py-2 text-sm font-bold transition ${
                currentPage === "home"
                  ? "bg-teal-brand/10 text-teal-brand"
                  : "text-ink-2 hover:bg-ink-1/5 hover:text-ink-1"
              }`}
            >
              خانه
            </button>

            {/* Mega-dropdown trigger */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                aria-expanded={dropdownOpen}
                className={`flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-bold transition ${
                  currentPage === "features" || dropdownOpen
                    ? "bg-teal-brand/10 text-teal-brand"
                    : "text-ink-2 hover:bg-ink-1/5 hover:text-ink-1"
                }`}
              >
                <span>امکانات</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div
                  className="noura-solid-card absolute right-0 top-[calc(100%+12px)] z-50 w-[620px] rounded-[1.75rem] p-4 shadow-2xl"
                  style={{ borderColor: "var(--hairline-strong)" }}
                >
                  <div className="mb-3 flex items-center justify-between border-b pb-2.5" style={{ borderColor: "var(--hairline)" }}>
                    <div className="flex items-center gap-2 text-xs font-extrabold text-teal-brand">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>شش بُعد سلامت در یک برنامه‌ی آرام</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => go("features")}
                      className="text-xs font-bold text-amber-brand hover:underline"
                    >
                      مشاهده‌ی همه امکانات ←
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {FEATURE_DROPDOWN_ITEMS.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => go(item.page)}
                          className="flex items-start gap-3 rounded-2xl p-3 text-right transition hover:bg-ink-1/[0.04]"
                        >
                          <span
                            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                            style={{ backgroundColor: "var(--surface-inset)", color: item.color }}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[13px] font-extrabold text-ink-1">{item.title}</div>
                            <div className="mt-0.5 text-[11.5px] leading-relaxed text-ink-3">
                              {item.desc}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => go("science")}
              className={`rounded-full px-3.5 py-2 text-sm font-bold transition ${
                currentPage === "science"
                  ? "bg-teal-brand/10 text-teal-brand"
                  : "text-ink-2 hover:bg-ink-1/5 hover:text-ink-1"
              }`}
            >
              علم و تغذیه
            </button>

            <button
              type="button"
              onClick={() => go("privacy")}
              className={`rounded-full px-3.5 py-2 text-sm font-bold transition ${
                currentPage === "privacy"
                  ? "bg-teal-brand/10 text-teal-brand"
                  : "text-ink-2 hover:bg-ink-1/5 hover:text-ink-1"
              }`}
            >
              حریم خصوصی
            </button>

            <button
              type="button"
              onClick={() => go("download")}
              className={`rounded-full px-3.5 py-2 text-sm font-bold transition ${
                currentPage === "download"
                  ? "bg-teal-brand/10 text-teal-brand"
                  : "text-ink-2 hover:bg-ink-1/5 hover:text-ink-1"
              }`}
            >
              نسخه‌ها و دریافت
            </button>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Noura signature single-glyph sun/moon toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === "dark" ? "تغییر به حالت روشن" : "تغییر به حالت تیره"}
              className="flex h-10 w-10 items-center justify-center rounded-full border transition hover:scale-105"
              style={{
                background: "var(--surface-card-solid)",
                borderColor: "var(--hairline)",
                color: theme === "dark" ? "#7FB3BD" : "#FF8F00",
              }}
            >
              {theme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onOpenDownload}
              className="noura-btn-primary hidden items-center gap-2 rounded-full px-4 py-2.5 text-xs font-extrabold sm:inline-flex lg:px-5 lg:text-sm"
            >
              <Download className="h-4 w-4" />
              <span>دریافت نورا</span>
            </button>

            {/* Mobile & Tablet Portrait Menu Button (< 1024px) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="باز کردن منو"
              className="flex h-10 w-10 items-center justify-center rounded-full border text-ink-1 transition hover:bg-ink-1/5 lg:hidden"
              style={{
                background: "var(--surface-card-solid)",
                borderColor: "var(--hairline)",
              }}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Portrait Slide-In RTL Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex justify-start lg:hidden">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-sm"
            onClick={() => {
              setMobileMenuOpen(false);
              onClearForcedState();
            }}
          />
          <aside
            className="relative z-10 flex h-full w-[86%] max-w-[340px] flex-col justify-between overflow-y-auto p-5 shadow-2xl"
            style={{ background: "var(--surface-page)" }}
          >
            <div>
              <div className="mb-6 flex items-center justify-between border-b pb-4" style={{ borderColor: "var(--hairline)" }}>
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-xl border"
                    style={{ background: "var(--surface-card-solid)", borderColor: "var(--hairline)" }}
                  >
                    <img src={assetPath("/brand/logo.svg")} alt="نورا" className="h-5 w-6" />
                  </span>
                  <div>
                    <div className="text-base font-black text-ink-1">نورا</div>
                    <div className="text-[11px] font-medium text-ink-3">دستیار شخصی سلامت شما</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onClearForcedState();
                  }}
                  aria-label="بستن منو"
                  className="flex h-9 w-9 items-center justify-center rounded-full border text-ink-2"
                  style={{ borderColor: "var(--hairline)" }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                {[
                  { id: "home" as PageId, label: "خانه", sub: "معرفی و آزمایش زنده" },
                  { id: "features" as PageId, label: "امکانات نورا", sub: "غذا، فستینگ، ورزش، خواب، چرخه و لیگ" },
                  { id: "science" as PageId, label: "علم و تغذیه", sub: "۹ الگوی غذایی علمی و درس‌های ۲ دقیقه‌ای" },
                  { id: "privacy" as PageId, label: "حریم خصوصی و اعتماد", sub: "داده‌های محلی و شفافیت هوش مصنوعی" },
                  { id: "download" as PageId, label: "نسخه‌ها و دریافت", sub: "اندروید بومی و نسخه‌ی وب (PWA)" },
                ].map((nav) => (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => go(nav.id)}
                    className={`flex w-full flex-col rounded-2xl px-4 py-3 text-right transition ${
                      currentPage === nav.id
                        ? "bg-teal-brand/10 text-teal-brand"
                        : "hover:bg-ink-1/[0.04] text-ink-1"
                    }`}
                  >
                    <span className="text-sm font-extrabold">{nav.label}</span>
                    <span className="mt-0.5 text-[11.5px] text-ink-3">{nav.sub}</span>
                  </button>
                ))}
              </div>

              <div
                className="mt-5 rounded-2xl border p-3.5"
                style={{ background: "var(--surface-teal)", borderColor: "var(--hairline)" }}
              >
                <div className="flex items-center gap-2 text-xs font-extrabold text-teal-brand">
                  <ShieldCheck className="h-4 w-4" />
                  <span>۱۰۰٪ بدون تبلیغ و ردیابی</span>
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-ink-3">
                  عکس غذا، خواب و چرخه‌ی قاعدگی فقط روی گوشی شما می‌ماند.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-2.5 border-t pt-4" style={{ borderColor: "var(--hairline)" }}>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenDownload();
                }}
                className="noura-btn-primary flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold"
              >
                <Download className="h-4 w-4" />
                <span>دریافت رایگان نورا</span>
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                className="noura-btn-ghost flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-bold"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span>{theme === "dark" ? "نمایش حالت روشن" : "نمایش حالت تیره"}</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
