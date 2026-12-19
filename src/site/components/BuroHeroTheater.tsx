"use client";
import { assetPath } from "../../lib/assetPath";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { ForcedUiState } from "../../types/wireframe";

interface BuroHeroTheaterProps {
  onOpenDownload: () => void;
  onJumpTo: (sectionId: string) => void;
  forcedState: ForcedUiState;
  onClearForcedState: () => void;
}

/**
 * Clean Editorial Hero & Full-Width Cinematic Video:
 * - Act 1: Immediately visible brand name («نورا»), exact slogan («همراه همیشگی سلامت شما»),
 *   and the real Nora mobile app logo (`icon-512.png`) scrolling smoothly to `#download`
 *   (Cafe Bazaar & Myket download section). Zero click-to-reveal text interactions.
 * - Act 2: Clean full-width cinematic video with NO floating tracker labels or overlays,
 *   preserving playback, cream top blend, ambient glow, and Play/Pause control.
 */
export const BuroHeroTheater: React.FC<BuroHeroTheaterProps> = ({
  onJumpTo,
  onClearForcedState,
}) => {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  const ambientPrimaryRef = useRef<HTMLDivElement | null>(null);
  const ambientSecondaryRef = useRef<HTMLDivElement | null>(null);
  const ambientAccentRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const pointerRef = useRef({
    tx: 0.48,
    ty: 0.46,
    active: false,
    lastActiveAt: 0,
    p1x: 0.48,
    p1y: 0.46,
    p2x: 0.54,
    p2y: 0.52,
    p3x: 0.72,
    p3y: 0.44,
    vx: 0,
    vy: 0,
    intensity: 1,
  });

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(prefersReduced);
  }, []);

  // Multi-layered interactive orange ambient lighting (pointer + calm idle motion)
  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const t = (now - startTime) * 0.001;
      const p = pointerRef.current;

      const idle = !p.active || now - p.lastActiveAt > 2200;
      const ambientX = 0.48 + Math.sin(t * 0.42) * 0.1 + Math.cos(t * 0.25) * 0.05;
      const ambientY = 0.46 + Math.cos(t * 0.36) * 0.08;

      const desiredX = idle ? ambientX : p.tx;
      const desiredY = idle ? ambientY : p.ty;

      const prevX = p.p1x;
      const prevY = p.p1y;

      p.p1x += (desiredX - p.p1x) * 0.055;
      p.p1y += (desiredY - p.p1y) * 0.055;
      p.p2x += (desiredX * 0.72 + 0.14 - p.p2x) * 0.085;
      p.p2y += (desiredY * 0.78 + 0.11 - p.p2y) * 0.085;
      p.p3x += (0.72 + (desiredX - 0.5) * 0.16 - p.p3x) * 0.04;
      p.p3y += (0.44 + (desiredY - 0.5) * 0.14 - p.p3y) * 0.04;

      p.vx = (p.p1x - prevX) * 40;
      p.vy = (p.p1y - prevY) * 40;
      const speed = Math.min(1, Math.hypot(p.vx, p.vy));
      const targetIntensity = idle ? 0.92 + Math.sin(t * 0.9) * 0.08 : 1.06 + speed * 0.28;
      p.intensity += (targetIntensity - p.intensity) * 0.06;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const stretchX = 1 + Math.min(0.22, Math.abs(p.vx) * 0.42) + Math.sin(t * 0.7) * 0.04;
      const stretchY = 1 + Math.min(0.2, Math.abs(p.vy) * 0.42) + Math.cos(t * 0.6) * 0.04;
      const rotDeg = p.vx * 16;

      if (ambientPrimaryRef.current) {
        const px = (p.p1x - 0.5) * w * 0.68;
        const py = (p.p1y - 0.5) * h * 0.58;
        ambientPrimaryRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(
          1
        )}px, 0) rotate(${rotDeg.toFixed(2)}deg) scale(${stretchX.toFixed(3)}, ${stretchY.toFixed(
          3
        )})`;
        ambientPrimaryRef.current.style.opacity = `${Math.min(1, 0.78 * p.intensity).toFixed(3)}`;
      }

      if (ambientSecondaryRef.current) {
        const px = (p.p2x - 0.5) * w * 0.5;
        const py = (p.p2y - 0.5) * h * 0.44;
        const s2 = 0.96 + Math.sin(t * 0.85 + 1.1) * 0.06 + speed * 0.1;
        ambientSecondaryRef.current.style.transform = `translate3d(${px.toFixed(
          1
        )}px, ${py.toFixed(1)}px, 0) scale(${s2.toFixed(3)})`;
      }

      if (ambientAccentRef.current) {
        const px = (p.p3x - 0.72) * w * 0.34;
        const py = (p.p3y - 0.44) * h * 0.34;
        const s3 = 1 + Math.sin(t * 0.65) * 0.05;
        ambientAccentRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(
          1
        )}px, 0) scale(${s3.toFixed(3)})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const updateTarget = (clientX: number, clientY: number) => {
      const p = pointerRef.current;
      p.tx = Math.max(0.05, Math.min(0.95, clientX / Math.max(1, window.innerWidth)));
      p.ty = Math.max(0.05, Math.min(0.95, clientY / Math.max(1, window.innerHeight)));
      p.active = true;
      p.lastActiveAt = performance.now();
    };

    const onPointerMove = (e: PointerEvent) => updateTarget(e.clientX, e.clientY);
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) updateTarget(t.clientX, t.clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) updateTarget(t.clientX, t.clientY);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [reducedMotion]);

  const toggleVideo = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const handleLogoClick = () => {
    onClearForcedState();
    onJumpTo("download");
  };

  return (
    <section id="hero" aria-label="معرفی نورا">
      {/* ── ACT 1: WARM CREAM + AMBIENT ORANGE LIGHTING + BRAND, SLOGAN & REAL APP LOGO ── */}
      <div
        className="relative flex min-h-[calc(86svh-4rem)] flex-col items-center justify-center overflow-hidden px-5 py-16 sm:min-h-[calc(90svh-4.5rem)] sm:px-8 sm:py-20"
        style={{
          background: "var(--hero-gradient)",
        }}
      >
        {/* Multi-layered Interactive Orange Lighting Field */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div
            ref={ambientPrimaryRef}
            className="absolute left-1/2 top-1/2 -ml-[34vw] -mt-[34vw] h-[68vw] w-[68vw] min-h-[360px] min-w-[360px] max-h-[760px] max-w-[760px] rounded-full will-change-transform"
            style={{
              background:
                "radial-gradient(circle at 48% 48%, rgba(254, 139, 3, 0.32) 0%, rgba(255, 143, 0, 0.16) 40%, rgba(255, 244, 233, 0) 76%)",
              filter: "blur(52px)",
            }}
          />
          <div
            ref={ambientSecondaryRef}
            className="absolute left-1/2 top-1/2 -ml-[29vw] -mt-[26vw] h-[58vw] w-[58vw] min-h-[300px] min-w-[300px] max-h-[640px] max-w-[640px] rounded-full will-change-transform"
            style={{
              background:
                "radial-gradient(circle at 52% 52%, rgba(255, 183, 77, 0.28) 0%, rgba(254, 139, 3, 0.12) 45%, rgba(255, 249, 242, 0) 76%)",
              filter: "blur(56px)",
            }}
          />
          <div
            ref={ambientAccentRef}
            className="absolute right-[-6%] top-[16%] h-[360px] w-[400px] rounded-full will-change-transform sm:right-[6%] sm:h-[460px] sm:w-[500px]"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(254, 139, 3, 0.26) 0%, rgba(255, 143, 0, 0.10) 44%, rgba(255, 244, 233, 0) 74%)",
              filter: "blur(48px)",
            }}
          />
        </div>

        {/* Immediately Visible Brand, Slogan & Clickable Real App Logo */}
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
          <div
            data-hero-brand="true"
            className="font-persian text-[4.5rem] font-black leading-[1.04] sm:text-[6.25rem] md:text-[7.5rem] lg:text-[8.75rem]"
            style={{
              color: "#FE8B03",
              textShadow: "0 12px 42px rgba(254, 139, 3, 0.22)",
            }}
          >
            نورا
          </div>

          <h1
            data-hero-slogan="true"
            className="mt-3 font-persian text-2xl font-black leading-[1.35] text-ink-1 sm:mt-4 sm:text-4xl md:text-5xl lg:text-[3.4rem]"
          >
            همراه همیشگی سلامت شما
          </h1>

          {/* Real Nora Mobile App Logo -> Smoothly Scrolls Directly to Cafe Bazaar & Myket Download Section */}
          <button
            type="button"
            data-hero-app-logo="true"
            onClick={handleLogoClick}
            aria-label="رفتن به بخش دریافت اپلیکیشن نورا از کافه‌بازار و مایکت"
            title="دریافت اپلیکیشن نورا از کافه‌بازار و مایکت"
            className="group mt-8 inline-flex h-20 w-20 items-center justify-center rounded-[1.5rem] border border-[#FE8B03]/25 bg-white p-2 shadow-[0_18px_42px_-16px_rgba(254,139,3,0.42)] transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.04] hover:border-[#FE8B03]/55 hover:shadow-[0_24px_52px_-16px_rgba(254,139,3,0.52)] active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FE8B03]/60 sm:mt-10 sm:h-24 sm:w-24 sm:rounded-[1.75rem] sm:p-2.5"
          >
            <img
              src={assetPath("/brand/icon-512.png")}
              alt="لوگوی اپلیکیشن نورا"
              width={96}
              height={96}
              className="h-full w-full rounded-[1rem] object-contain sm:rounded-[1.2rem]"
            />
          </button>
        </div>
      </div>

      {/* ── ACT 2: CLEAN FULL-WIDTH CINEMATIC VIDEO (NO TRACKER LABELS OR OVERLAYS) ── */}
      <div
        data-hero-video-stage="true"
        className="relative min-h-[70svh] w-full overflow-hidden bg-[#1D1A18] sm:min-h-[82svh] lg:min-h-[88svh]"
      >
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          poster={assetPath("/video/login.jpg")}
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src={assetPath("/video/login.mp4")} type="video/mp4" />
        </video>

        {/* Subtle cinematic contrast scrim + top cream blend */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(29,26,24,0.28) 0%, rgba(29,26,24,0.14) 48%, rgba(29,26,24,0.34) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 sm:h-28"
          style={{
            background: "linear-gradient(180deg, var(--surface-page) 0%, transparent 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/3 h-80 w-80 rounded-full opacity-35"
          style={{
            background:
              "radial-gradient(circle, rgba(254, 139, 3, 0.30) 0%, rgba(254, 139, 3, 0) 72%)",
            filter: "blur(48px)",
          }}
        />

        {/* Subtle Play/Pause motion control */}
        <div className="relative z-20 flex justify-end px-4 pt-6 sm:px-8 sm:pt-8">
          <button
            type="button"
            onClick={toggleVideo}
            aria-label={isPlaying ? "توقف پخش ویدیو" : "ادامه پخش ویدیو"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#1D1A18]/40 text-white/90 backdrop-blur-md transition hover:border-[#FE8B03]/70 hover:text-white"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </section>
  );
};
