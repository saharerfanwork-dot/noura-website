"use client";

import React, { useEffect, useRef, useState } from "react";
import { BarChart3, Compass, Home } from "lucide-react";
import { assetPath } from "../../../lib/assetPath";

interface PhoneMockupFrameProps {
  src?: string;
  alt: string;
  videoSrc?: string;
  posterSrc?: string;
  loopVideo?: boolean;
  isVisible?: boolean;
  onVideoEnded?: () => void;
  priority?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
  /** Render custom live UI (such as the 120-day active dashboard demo) inside the iPhone screen */
  children?: React.ReactNode;
  /** Overlay a clean iOS 3-tab marketing bottom bar showing ONLY خانه، آمار، کشف */
  simplifiedBottomNav?: boolean;
  activeNavTab?: "home" | "stats" | "discover";
}

/**
 * Modern iPhone-style device frame (Dynamic Island, generic 9:41 iOS status bar,
 * signal/Wi-Fi/battery indicators, and bottom iOS home indicator).
 * Safely crops out Android status-bar icons, green bars, and 3-button Android
 * navigation bars from captured screenshots and MP4 screen recordings.
 */
export const PhoneMockupFrame: React.FC<PhoneMockupFrameProps> = ({
  src,
  alt,
  videoSrc,
  posterSrc,
  loopVideo = true,
  isVisible = true,
  onVideoEnded,
  className = "",
  size = "md",
  children,
  simplifiedBottomNav = false,
  activeNavTab = "home",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(true);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    setVideoError(false);
  }, [videoSrc]);

  useEffect(() => {
    if (!videoSrc || !containerRef.current || typeof IntersectionObserver === "undefined") {
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.25 }
    );
    obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, [videoSrc]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !videoSrc || videoError) return;

    if (isVisible && inView) {
      el.currentTime = 0;
      const p = el.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {});
      }
    } else {
      el.pause();
    }
  }, [videoSrc, videoError, isVisible, inView]);

  const widthClass =
    size === "sm"
      ? "w-[225px] sm:w-[242px]"
      : size === "lg"
      ? "w-[278px] sm:w-[304px] lg:w-[322px]"
      : "w-[254px] sm:w-[278px]";

  const showVideo = Boolean(videoSrc) && !videoError && !children;
  const isSmall = size === "sm";

  return (
    <div
      ref={containerRef}
      className={`relative mx-auto ${widthClass} select-none ${className}`}
    >
      {/* Subtle titanium side hardware buttons */}
      <span
        aria-hidden="true"
        className="absolute -left-[2.5px] top-[18%] h-6 w-[3px] rounded-l-sm bg-[#3A3633]"
      />
      <span
        aria-hidden="true"
        className="absolute -left-[2.5px] top-[27%] h-10 w-[3px] rounded-l-sm bg-[#3A3633]"
      />
      <span
        aria-hidden="true"
        className="absolute -left-[2.5px] top-[38%] h-10 w-[3px] rounded-l-sm bg-[#3A3633]"
      />
      <span
        aria-hidden="true"
        className="absolute -right-[2.5px] top-[31%] h-14 w-[3px] rounded-r-sm bg-[#3A3633]"
      />

      {/* Outer iPhone Chassis */}
      <div className="rounded-[2.85rem] border-[6px] border-[#201E1D] bg-[#0B0A0A] p-[3px] shadow-[0_32px_70px_-24px_rgba(29,26,24,0.45),0_0_0_1px_rgba(255,255,255,0.14)_inset]">
        {/* Screen Viewport */}
        <div className="relative overflow-hidden rounded-[2.4rem] bg-[#FFF4E9]">
          {/* ── Clean Generic iOS Status Bar (Covers top edge completely) ── */}
          <div
            dir="ltr"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-30 flex h-[34px] items-center justify-between bg-[#FFF4E9] px-5 pt-1 text-[#1D1A18]"
          >
            {/* Time */}
            <span
              className={`font-bold tabular-nums tracking-tight ${
                isSmall ? "text-[10.5px]" : "text-[11.5px]"
              }`}
              style={{ fontFamily: "-apple-system, BlinkMacSystemFont, system-ui, sans-serif" }}
            >
              9:41
            </span>

            {/* Dynamic Island */}
            <span
              className={`absolute left-1/2 top-[7px] -translate-x-1/2 rounded-full bg-[#090909] shadow-inner ${
                isSmall ? "h-[18px] w-[62px]" : "h-[21px] w-[78px]"
              }`}
            >
              <span
                className={`absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-[#1C2331] ring-1 ring-white/10 ${
                  isSmall ? "h-1.5 w-1.5" : "h-2 w-2"
                }`}
              />
            </span>

            {/* Signal, Wi-Fi, Battery */}
            <div className="flex items-center gap-1.5">
              {/* Cellular bars */}
              <svg width="13" height="9" viewBox="0 0 13 9" fill="currentColor">
                <rect x="0" y="6" width="2" height="3" rx="0.6" />
                <rect x="3.5" y="4" width="2" height="5" rx="0.6" />
                <rect x="7" y="2" width="2" height="7" rx="0.6" />
                <rect x="10.5" y="0" width="2" height="9" rx="0.6" />
              </svg>
              {/* Wi-Fi */}
              <svg width="12" height="9" viewBox="0 0 12 9" fill="none">
                <path
                  d="M1 3.1a7.4 7.4 0 0 1 10 0M2.8 5.2a4.8 4.8 0 0 1 6.4 0M4.7 7.2a2.2 2.2 0 0 1 2.6 0"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
              </svg>
              {/* Battery */}
              <div className="flex items-center gap-[1.5px]">
                <span className="relative flex h-[9.5px] w-[18px] items-center rounded-[2.5px] border border-[#1D1A18]/45 p-[1.2px]">
                  <span className="h-full w-[82%] rounded-[1.2px] bg-[#1D1A18]" />
                </span>
                <span className="h-[3.5px] w-[1.2px] rounded-r-[1px] bg-[#1D1A18]/45" />
              </div>
            </div>
          </div>

          {/* ── App Content Area (Exact native 9:20 portrait aspect ratio — zero cropping or stretching) ── */}
          <div className="relative aspect-[9/20] w-full overflow-hidden bg-[#FFF4E9]">
            {children ? (
              <div className="h-full w-full pt-[34px]">{children}</div>
            ) : showVideo ? (
              <video
                key={videoSrc}
                ref={videoRef}
                src={assetPath(videoSrc!)}
                poster={posterSrc ? assetPath(posterSrc) : src ? assetPath(src) : undefined}
                muted
                playsInline
                autoPlay
                loop={loopVideo}
                preload="metadata"
                onEnded={onVideoEnded}
                onError={() => setVideoError(true)}
                aria-label={alt}
                className="block h-full w-full object-cover object-top"
              />
            ) : (
              src && (
                <img
                  src={assetPath(src)}
                  alt={alt}
                  className="block h-full w-full object-cover object-top"
                />
              )
            )}
          </div>

          {/* ── Optional Simplified 3-Tab Bottom Navigation Overlay (خانه · آمار · کشف) ── */}
          {simplifiedBottomNav && (
            <div
              dir="rtl"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#FFF4E9] via-[#FFF4E9] to-[#FFF4E9]/95 px-3 pb-4 pt-2"
            >
              <div className="flex items-center justify-around rounded-full border border-[#1D1A18]/8 bg-white/96 px-2 py-1.5 shadow-[0_10px_28px_-14px_rgba(13,66,77,0.28)]">
                {[
                  { id: "home" as const, label: "خانه", Icon: Home },
                  { id: "stats" as const, label: "آمار", Icon: BarChart3 },
                  { id: "discover" as const, label: "کشف", Icon: Compass },
                ].map(({ id, label, Icon }) => {
                  const active = activeNavTab === id;
                  return (
                    <div
                      key={id}
                      className={`flex flex-1 flex-col items-center justify-center rounded-full py-1.5 text-[10px] font-extrabold transition ${
                        active
                          ? "bg-[#0D424D] text-white shadow-sm"
                          : "text-[#1D1A18]/58"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="mt-0.5 leading-none">{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Clean Bottom iOS Cover + Home Indicator (Hides Android 3-button nav completely) ── */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-center pb-[6px] ${
              simplifiedBottomNav
                ? "h-3 bg-transparent"
                : "h-[36px] bg-gradient-to-t from-[#FFF4E9] from-65% via-[#FFF4E9]/95 via-82% to-transparent"
            }`}
          >
            <span className="h-[4px] w-24 rounded-full bg-[#1D1A18]/28" />
          </div>
        </div>
      </div>
    </div>
  );
};
