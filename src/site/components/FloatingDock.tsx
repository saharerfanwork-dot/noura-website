"use client";
import { assetPath } from "../../lib/assetPath";

import React, { useEffect, useState } from "react";
import { Download, Minus, Moon, Plus, Sun } from "lucide-react";
import { ForcedUiState, PageId, ThemeMode } from "../../types/wireframe";

interface FloatingDockProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenDownload: () => void;
  forcedState: ForcedUiState;
  onClearForcedState: () => void;
}

const PAGE_LABELS: Record<PageId, string> = {
  home: "صفحه‌ی اصلی",
  "try-now": "شروع کنید",
  features: "امکانات",
  science: "علم و تغذیه",
  league: "لیگ و امتیازها",
  privacy: "حریم خصوصی",
  download: "دریافت نورا",
};

const CHAPTERS: {
  id: PageId;
  num: string;
  title: string;
  sub: string;
  chips: string[];
}[] = [
  {
    id: "home",
    num: "۰۱",
    title: "صفحه‌ی اصلی",
    sub: "تئاتر نورا، سفره‌ی ایرانی و مرور جامع",
    chips: ["سفره‌ی ایرانی", "اصول علمی"],
  },
  {
    id: "features",
    num: "۰۲",
    title: "امکانات واقعی",
    sub: "عکس و صدا، چه بخورم؟، خواب، چرخه، فستینگ و لیگ",
    chips: ["آماده در اپ", "به‌زودی"],
  },
  {
    id: "science",
    num: "۰۳",
    title: "علم و تغذیه",
    sub: "میفلین–سن‌ژئور، ۹ الگوی علمی و ۸ درس ۲ دقیقه‌ای",
    chips: ["WHO", "USDA", "ISSN"],
  },
  {
    id: "league",
    num: "۰۴",
    title: "لیگ و امتیازها",
    sub: "ثبت منظم روزانه، ۵ سطح، فروشگاه جایزه و لیگ ۲۰ نفره",
    chips: ["۱۳۰ امتیاز", "نورا پرو"],
  },
  {
    id: "privacy",
    num: "۰۵",
    title: "حریم خصوصی و امنیت",
    sub: "داده‌های محلی روی گوشی و شفافیت هوش مصنوعی",
    chips: ["آفلاین", "بدون تبلیغ"],
  },
  {
    id: "download",
    num: "۰۶",
    title: "نسخه‌ها و دریافت",
    sub: "کافه‌بازار، مایکت (اندروید) و نسخه‌ی وب PWA",
    chips: ["اندروید", "وب PWA"],
  },
];

/**
 * Translated from Bürocratik's iconic floating bottom-center dark capsule dock
 * that morphs upward into a centered hairline-divided dark index modal.
 */
export const FloatingDock: React.FC<FloatingDockProps> = ({
  currentPage,
  onNavigate,
  theme,
  onToggleTheme,
  onOpenDownload,
  forcedState,
  onClearForcedState,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [contextNote, setContextNote] = useState("دستیار شخصی سلامت شما");

  // Sync with Studio forced states (`mobile-menu` opens the morphing dark dock index)
  useEffect(() => {
    if (forcedState === "mobile-menu") {
      setMenuOpen(true);
    } else if (forcedState === "default" || forcedState === "desktop-dropdown") {
      setMenuOpen(false);
    }
  }, [forcedState]);

  // Context-aware calm Persian micro-note reacting to scroll section on Home
  useEffect(() => {
    if (currentPage !== "home") {
      const notes: Record<PageId, string> = {
        home: "دستیار شخصی سلامت شما",
        "try-now": "ارزیابی شخصی در ۲ دقیقه",
        features: "شش بُعد سلامت، بدون شلوغی",
        science: "اعداد شفاف، بر پایه‌ی پژوهش",
        league: "کسب امتیاز منظم و جایزه‌های نورا",
        privacy: "خواب و چرخه فقط روی گوشی شما",
        download: "به‌زودی در کافه‌بازار و مایکت",
      };
      setContextNote(notes[currentPage]);
      return;
    }

    const sectionNotes: [string, string][] = [
      ["hero", "ثبت غذای ایرانی در چند ثانیه"],
      ["dish-roster", "۲٬۲۲۸ غذای بومی و واحدهای خانگی"],
      ["spreads", "کشف، پایشگرهای روزانه و لیگ"],
      ["manifesto", "علمی، آرام و بدون سرزنش"],
      ["download", "کافه‌بازار، مایکت و نسخه‌ی وب"],
    ];

    const onScroll = () => {
      const mid = window.innerHeight * 0.45;
      for (let i = sectionNotes.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionNotes[i][0]);
        if (el && el.getBoundingClientRect().top <= mid) {
          setContextNote(sectionNotes[i][1]);
          return;
        }
      }
      setContextNote("ثبت غذای ایرانی در چند ثانیه");
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [currentPage]);

  const go = (page: PageId) => {
    onNavigate(page);
    setMenuOpen(false);
    onClearForcedState();
  };

  return (
    <>
      {/* Morphing Dark Charcoal Index Modal (Bürocratik `dialog "Site menu"`) */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
            onClick={() => {
              setMenuOpen(false);
              onClearForcedState();
            }}
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="فهرست صفحات نورا"
            className="relative z-10 w-full max-w-[540px] overflow-hidden rounded-[1.75rem] border border-white/15 bg-[#191716] text-[#FFF4E9] shadow-[0_36px_90px_-16px_rgba(0,0,0,0.85)]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF4E9] p-1.5">
                  <img src={assetPath("/brand/logo.svg")} alt="نورا" className="h-full w-full object-contain" />
                </span>
                <div className="leading-tight">
                  <div className="text-sm font-black text-white">نورا</div>
                  <div className="text-[11px] text-white/60">دستیار شخصی سلامت شما</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenDownload();
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4E9] px-4 py-2 text-xs font-black text-[#1D1A18] transition hover:bg-[#FF8F00] hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                <span>دریافت نورا</span>
              </button>
            </div>

            {/* 5 Hairline-Divided Editorial Chapters */}
            <nav className="divide-y divide-white/10" aria-label="فهرست اصلی نورا">
              {CHAPTERS.map((ch) => {
                const active = currentPage === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => go(ch.id)}
                    className={`group flex w-full items-center justify-between gap-4 px-5 py-4 text-right transition ${
                      active ? "bg-white/[0.04]" : "hover:bg-white/[0.07]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[11px] font-bold text-[#FF8F00]">
                          {ch.num}
                        </span>
                        <span
                          className={`text-base font-black ${
                            active ? "text-white/45" : "text-white group-hover:text-[#FFB74D]"
                          }`}
                        >
                          {ch.title}
                        </span>
                        {active && (
                          <span className="text-[10px] font-bold text-[#7FB3BD]">(صفحه‌ی فعلی)</span>
                        )}
                      </div>
                      <div className="mt-0.5 mr-7 text-[11.5px] text-white/60">{ch.sub}</div>
                    </div>

                    <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
                      {ch.chips.map((c) => (
                        <span
                          key={c}
                          className="rounded-full border border-white/15 px-2.5 py-0.5 text-[10px] font-bold text-white/70"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </nav>

            {/* Modal Footer: Theme Toggle + Minus Close */}
            <div className="flex items-center justify-between border-t border-white/10 px-5 py-3.5">
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-bold text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                {theme === "dark" ? <Sun className="h-3.5 w-3.5 text-[#FF8F00]" /> : <Moon className="h-3.5 w-3.5 text-[#7FB3BD]" />}
                <span>{theme === "dark" ? "تغییر به حالت روشن" : "تغییر به حالت تیره"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onClearForcedState();
                }}
                aria-label="بستن منو"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                <Minus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Persistent Floating Bottom-Center Dark Pill Dock (ReactBits Dock spring feedback) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3">
        <div className="pointer-events-auto flex w-full max-w-[468px] items-center justify-between gap-2 rounded-full border border-white/15 bg-[#191716]/95 py-1.5 pr-3 pl-1.5 text-[#FFF4E9] shadow-[0_18px_46px_-12px_rgba(0,0,0,0.65)] backdrop-blur-md transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-[1.02]">
          {/* Right (RTL Start): Noura Mark + Scroll-Context Calm Micro-Note */}
          <button
            type="button"
            onClick={() => go("home")}
            className="flex min-w-0 items-center gap-2.5 text-right focus:outline-none"
          >
            <img
              src={assetPath("/brand/logo.svg")}
              alt="نورا"
              className="h-4 w-5 shrink-0 object-contain"
            />
            <span className="truncate text-[11.5px] font-bold text-white/85 sm:text-xs">
              {contextNote}
            </span>
          </button>

          {/* Left (RTL End): Inverted Cream Pill Trigger + Plus Icon */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              className="inline-flex items-center gap-2 rounded-full bg-[#FFF4E9] px-3.5 py-2 text-[11.5px] font-black text-[#1D1A18] transition hover:bg-[#FF8F00] hover:text-white"
            >
              <span>{PAGE_LABELS[currentPage]}</span>
              {menuOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
