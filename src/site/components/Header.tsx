"use client";

import React, { useState } from "react";
import { Menu, X } from "lucide-react";
import { assetPath } from "../../lib/assetPath";
import { ForcedUiState, PageId, ThemeMode } from "../../types/wireframe";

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

const SECTION_LINKS = [
  { id: "features", label: "امکانات" },
  { id: "how-it-works", label: "چگونه کار می‌کند" },
  { id: "app-preview", label: "پیش‌نمایش اپ" },
  { id: "blog", label: "وبلاگ" },
  { id: "faq", label: "سوالات متداول" },
];

/**
 * Clean, calm, YAZIO-inspired RTL marketing navigation header.
 */
export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  onClearForcedState,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const goPage = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
    onClearForcedState();
  };

  const goSection = (sectionId: string) => {
    setMobileOpen(false);
    onClearForcedState();
    if (currentPage !== "home") {
      onNavigate("home");
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header
      className="sticky top-0 z-40 border-b border-[#1D1A18]/8 bg-[#FFF4E9]/90 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => goPage("home")}
          className="flex items-center gap-2.5 text-right focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1D1A18]/8 bg-white p-1 shadow-sm">
            <img
              src={assetPath("/brand/icon-512.png")}
              alt="لوگوی نورا"
              className="h-full w-full rounded-lg object-contain"
            />
          </span>
          <span className="text-lg font-black tracking-tight text-[#1D1A18]">
            نورا
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="ناوبری اصلی">
          {SECTION_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goSection(item.id)}
              className="rounded-full px-3.5 py-2 text-sm font-bold text-[#1D1A18]/75 transition hover:bg-[#1D1A18]/5 hover:text-[#1D1A18]"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => goPage("privacy")}
            className={`rounded-full px-3.5 py-2 text-sm font-bold transition ${
              currentPage === "privacy"
                ? "bg-[#0D424D]/10 text-[#0D424D]"
                : "text-[#1D1A18]/75 hover:bg-[#1D1A18]/5 hover:text-[#1D1A18]"
            }`}
          >
            حریم خصوصی
          </button>
        </nav>

        {/* Desktop Primary CTA */}
        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={() => goPage("try-now")}
            className="rounded-full bg-[#FE8B03] px-5 py-2.5 text-sm font-black text-white shadow-[0_10px_24px_-10px_rgba(254,139,3,0.65)] transition hover:bg-[#E57D02]"
          >
            شروع کنید
          </button>
        </div>

        {/* Mobile Toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => goPage("try-now")}
            className="rounded-full bg-[#FE8B03] px-4 py-2 text-xs font-black text-white"
          >
            شروع کنید
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "بستن منو" : "باز کردن منو"}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1D1A18]/12 bg-white text-[#1D1A18]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#1D1A18]/8 bg-[#FFF4E9] px-4 pb-6 pt-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {SECTION_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goSection(item.id)}
                className="rounded-xl px-4 py-3 text-right text-sm font-bold text-[#1D1A18] transition hover:bg-white"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => goPage("privacy")}
              className="rounded-xl px-4 py-3 text-right text-sm font-bold text-[#1D1A18] transition hover:bg-white"
            >
              حریم خصوصی
            </button>
            <button
              type="button"
              onClick={() => goPage("try-now")}
              className="mt-3 rounded-full bg-[#FE8B03] px-5 py-3.5 text-center text-sm font-black text-white"
            >
              شروع کنید | Try Now
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
