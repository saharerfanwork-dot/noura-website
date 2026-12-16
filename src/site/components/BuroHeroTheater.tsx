"use client";
import { assetPath } from "../../lib/assetPath";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Pause, Play } from "lucide-react";
import { ForcedUiState } from "../../types/wireframe";

interface BuroHeroTheaterProps {
  onOpenDownload: () => void;
  onJumpTo: (sectionId: string) => void;
  forcedState: ForcedUiState;
  onClearForcedState: () => void;
}

interface FloatingFeatureLabel {
  id: string;
  label: string;
  targetId: string;
  desktopPos: string;
  parallaxFactor: number;
}

const FLOATING_FEATURES: FloatingFeatureLabel[] = [
  {
    id: "food-log",
    label: "ثبت غذا",
    targetId: "dish-roster",
    desktopPos: "md:top-[19%] md:right-[8%]",
    parallaxFactor: -18,
  },
  {
    id: "sleep",
    label: "خواب",
    targetId: "spread-sleep",
    desktopPos: "md:top-[24%] md:left-[10%]",
    parallaxFactor: 14,
  },
  {
    id: "cycle",
    label: "چرخه قاعدگی",
    targetId: "spread-cycle",
    desktopPos: "md:top-[50%] md:right-[10%]",
    parallaxFactor: 18,
  },
  {
    id: "water",
    label: "آب",
    targetId: "spread-water",
    desktopPos: "md:top-[48%] md:left-[12%]",
    parallaxFactor: -14,
  },
  {
    id: "activity",
    label: "فعالیت",
    targetId: "spread-activity",
    desktopPos: "md:bottom-[18%] md:right-[18%]",
    parallaxFactor: -12,
  },
  {
    id: "fasting",
    label: "فستینگ",
    targetId: "spread-fasting",
    desktopPos: "md:bottom-[20%] md:left-[16%]",
    parallaxFactor: 16,
  },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

export const BuroHeroTheater: React.FC<BuroHeroTheaterProps> = ({
  onJumpTo,
  onClearForcedState,
}) => {
  const [entered, setEntered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const line2Ref = useRef<HTMLDivElement | null>(null);
  const line3Ref = useRef<HTMLDivElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);
  const ambientPrimaryRef = useRef<HTMLDivElement | null>(null);
  const ambientSecondaryRef = useRef<HTMLDivElement | null>(null);
  const ambientAccentRef = useRef<HTMLDivElement | null>(null);
  const videoSectionRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const clickLockRef = useRef<number>(0);

  // Pointer & touch light field state (zero per-frame React re-renders)
  const pointerRef = useRef({
    tx: 0.45,
    ty: 0.46,
    active: false,
    lastActiveAt: 0,
    p1x: 0.45,
    p1y: 0.46,
    p2x: 0.55,
    p2y: 0.52,
    p3x: 0.72,
    p3y: 0.44,
    vx: 0,
    vy: 0,
    intensity: 1,
  });

  // Initial Stage 1 entrance for «نورا» & reduced-motion check
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(prefersReduced);

    if (prefersReduced) {
      setEntered(true);
      return;
    }

    const raf = window.requestAnimationFrame(() => {
      setEntered(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Unified scroll-driven 3-stage typography + multi-layered interactive orange lighting
  useEffect(() => {
    if (reducedMotion) {
      if (line2Ref.current) {
        line2Ref.current.style.opacity = "1";
        line2Ref.current.style.transform = "translate3d(0, 0, 0)";
      }
      if (line3Ref.current) {
        line3Ref.current.style.opacity = "1";
        line3Ref.current.style.transform = "translate3d(0, 0, 0)";
      }
      if (cueRef.current) {
        cueRef.current.style.opacity = "0";
      }
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const updateFromScrollAndPointer = (now: number) => {
      const t = (now - startTime) * 0.001;
      const p = pointerRef.current;

      // Return smoothly to natural ambient motion 2.2s after last mouse/touch interaction
      const idle = !p.active || now - p.lastActiveAt > 2200;
      const ambientX = 0.46 + Math.sin(t * 0.42) * 0.12 + Math.cos(t * 0.25) * 0.05;
      const ambientY = 0.46 + Math.cos(t * 0.36) * 0.09;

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

      // 1. Scroll progress across the 3-stage opening track
      let raw = 0;
      if (trackRef.current) {
        const rect = trackRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - window.innerHeight);
        raw = clamp01(-rect.top / scrollable);
      }

      // Stage 2: Line 2 rises from below (0.08 -> 0.44) and stays visible
      const p2 = easeOutCubic((raw - 0.08) / 0.36);
      if (line2Ref.current) {
        const y2 = (1 - p2) * 56;
        line2Ref.current.style.opacity = p2.toFixed(3);
        line2Ref.current.style.transform = `translate3d(0, ${y2.toFixed(1)}px, 0)`;
      }

      // Stage 3: Line 3 rises from below (0.48 -> 0.86) and stays visible
      const p3 = easeOutCubic((raw - 0.48) / 0.38);
      if (line3Ref.current) {
        const y3 = (1 - p3) * 56;
        line3Ref.current.style.opacity = p3.toFixed(3);
        line3Ref.current.style.transform = `translate3d(0, ${y3.toFixed(1)}px, 0)`;
      }

      // Fade out continuation cue gently once all 3 lines are visible
      if (cueRef.current) {
        const cueOpacity = 1 - easeOutCubic((raw - 0.72) / 0.14);
        cueRef.current.style.opacity = cueOpacity.toFixed(3);
        cueRef.current.style.pointerEvents = cueOpacity > 0.1 ? "auto" : "none";
      }

      // 2. Multi-layered organic orange light deformation & parallax
      const w = window.innerWidth;
      const h = window.innerHeight;
      const stretchX = 1 + Math.min(0.22, Math.abs(p.vx) * 0.42) + Math.sin(t * 0.7) * 0.04;
      const stretchY = 1 + Math.min(0.2, Math.abs(p.vy) * 0.42) + Math.cos(t * 0.6) * 0.04;
      const rotDeg = p.vx * 16;

      if (ambientPrimaryRef.current) {
        const px = (p.p1x - 0.5) * w * 0.75;
        const py = (p.p1y - 0.5) * h * 0.65 - raw * 36;
        ambientPrimaryRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(
          1
        )}px, 0) rotate(${rotDeg.toFixed(2)}deg) scale(${stretchX.toFixed(3)}, ${stretchY.toFixed(
          3
        )})`;
        ambientPrimaryRef.current.style.opacity = `${Math.min(1, 0.78 * p.intensity).toFixed(3)}`;
      }

      if (ambientSecondaryRef.current) {
        const px = (p.p2x - 0.5) * w * 0.55;
        const py = (p.p2y - 0.5) * h * 0.48 + raw * 26;
        const s2 = 0.96 + Math.sin(t * 0.85 + 1.1) * 0.06 + speed * 0.1;
        ambientSecondaryRef.current.style.transform = `translate3d(${px.toFixed(
          1
        )}px, ${py.toFixed(1)}px, 0) scale(${s2.toFixed(3)})`;
      }

      if (ambientAccentRef.current) {
        const px = (p.p3x - 0.72) * w * 0.36;
        const py = (p.p3y - 0.44) * h * 0.36;
        const s3 = 1 + Math.sin(t * 0.65) * 0.05;
        ambientAccentRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(
          1
        )}px, 0) scale(${s3.toFixed(3)})`;
      }

      // 3. Subtle floating label parallax over the cinematic video (desktop+)
      if (videoSectionRef.current && window.innerWidth >= 768) {
        const vRect = videoSectionRef.current.getBoundingClientRect();
        const centerOffset =
          (vRect.top + vRect.height * 0.5 - window.innerHeight * 0.5) /
          Math.max(1, window.innerHeight);
        const clampedOffset = Math.max(-1, Math.min(1, centerOffset));

        FLOATING_FEATURES.forEach((item, idx) => {
          const el = labelRefs.current[idx];
          if (el) {
            const dy = clampedOffset * item.parallaxFactor;
            el.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0)`;
          }
        });
      } else {
        labelRefs.current.forEach((el) => {
          if (el) el.style.transform = "translate3d(0, 0, 0)";
        });
      }

      rafId = window.requestAnimationFrame(updateFromScrollAndPointer);
    };

    const updateTarget = (clientX: number, clientY: number) => {
      const p = pointerRef.current;
      p.tx = Math.max(0.05, Math.min(0.95, clientX / Math.max(1, window.innerWidth)));
      p.ty = Math.max(0.05, Math.min(0.95, clientY / Math.max(1, window.innerHeight)));
      p.active = true;
      p.lastActiveAt = performance.now();
    };

    const onPointerMove = (e: PointerEvent) => {
      updateTarget(e.clientX, e.clientY);
    };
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
    rafId = window.requestAnimationFrame(updateFromScrollAndPointer);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [reducedMotion]);

  // Unified click/tap progression: advances exactly 1 stage per click, synchronized with scroll
  const handleAdvanceStage = (e?: React.MouseEvent) => {
    if (e) {
      const selection = window.getSelection()?.toString();
      if (selection && selection.length > 0) return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest("a, button[data-no-stage]")) return;
    }

    const now = performance.now();
    if (now - clickLockRef.current < 450) return;
    clickLockRef.current = now;

    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    const raw = clamp01(-rect.top / scrollable);

    if (raw < 0.36) {
      window.scrollTo({
        top: Math.round(trackTop + scrollable * 0.46),
        behavior: reducedMotion ? "auto" : "smooth",
      });
    } else if (raw < 0.80) {
      window.scrollTo({
        top: Math.round(trackTop + scrollable * 0.90),
        behavior: reducedMotion ? "auto" : "smooth",
      });
    } else if (videoSectionRef.current) {
      videoSectionRef.current.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  };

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

  return (
    <section id="hero" aria-label="معرفی نورا">
      {/* ── ACT 1: WARM CREAM + AMBIENT ORANGE LIGHTING + 3-STAGE SCROLL/CLICK TYPOGRAPHY ── */}
      <div
        ref={trackRef}
        onClick={handleAdvanceStage}
        className="relative h-[220vh] cursor-pointer sm:h-[235vh]"
        style={{
          background: "var(--hero-gradient)",
        }}
      >
        <div className="sticky top-16 flex min-h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden">
          {/* Multi-layered Interactive Orange Lighting Field (continuing from Preloader) */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div
              ref={ambientPrimaryRef}
              className="absolute left-1/2 top-1/2 -ml-[34vw] -mt-[34vw] h-[68vw] w-[68vw] min-h-[380px] min-w-[380px] max-h-[760px] max-w-[760px] rounded-full will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 48% 48%, rgba(254, 139, 3, 0.32) 0%, rgba(255, 143, 0, 0.16) 40%, rgba(255, 244, 233, 0) 76%)",
                filter: "blur(52px)",
              }}
            />
            <div
              ref={ambientSecondaryRef}
              className="absolute left-1/2 top-1/2 -ml-[29vw] -mt-[26vw] h-[58vw] w-[58vw] min-h-[320px] min-w-[320px] max-h-[640px] max-w-[640px] rounded-full will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 52% 52%, rgba(255, 183, 77, 0.28) 0%, rgba(254, 139, 3, 0.12) 45%, rgba(255, 249, 242, 0) 76%)",
                filter: "blur(56px)",
              }}
            />
            <div
              ref={ambientAccentRef}
              className="absolute right-[-6%] top-[16%] h-[380px] w-[420px] rounded-full will-change-transform sm:right-[6%] sm:h-[480px] sm:w-[520px]"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(254, 139, 3, 0.26) 0%, rgba(255, 143, 0, 0.10) 44%, rgba(255, 244, 233, 0) 74%)",
                filter: "blur(48px)",
              }}
            />
          </div>

          {/* 3-Stage Editorial Typography Stack */}
          <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 py-10 sm:px-8 lg:px-12">
            <div className="max-w-4xl text-right">
              {/* Stage 1: «نورا» — visible immediately on entry */}
              <div
                className="font-persian text-[4.5rem] font-black leading-[1.02] sm:text-[6.25rem] md:text-[7.5rem] lg:text-[9rem]"
                style={{
                  color: "#FE8B03",
                  textShadow: "0 12px 42px rgba(254, 139, 3, 0.22)",
                  opacity: entered ? 1 : 0,
                  filter: entered ? "blur(0px)" : "blur(8px)",
                  transform: entered ? "translate3d(0, 0, 0)" : "translate3d(0, 14px, 0)",
                  transition: reducedMotion
                    ? "none"
                    : "opacity 680ms cubic-bezier(0.22,1,0.36,1), filter 720ms cubic-bezier(0.22,1,0.36,1), transform 720ms cubic-bezier(0.22,1,0.36,1)",
                }}
              >
                نورا
              </div>

              {/* Stage 2: Second line enters smoothly from below on scroll or click */}
              <div
                ref={line2Ref}
                className="mt-3 will-change-[transform,opacity] sm:mt-4"
                style={{
                  opacity: reducedMotion ? 1 : 0,
                  transform: reducedMotion ? "translate3d(0, 0, 0)" : "translate3d(0, 56px, 0)",
                }}
              >
                <h1 className="font-persian text-2xl font-black leading-[1.32] text-ink-1 sm:text-4xl md:text-5xl lg:text-[3.5rem] lg:leading-[1.2]">
                  سلامت، در جریان زندگی واقعی شما.
                </h1>
              </div>

              {/* Stage 3: Third line enters smoothly from below on continued scroll or click */}
              <div
                ref={line3Ref}
                className="mt-3 will-change-[transform,opacity] sm:mt-4"
                style={{
                  opacity: reducedMotion ? 1 : 0,
                  transform: reducedMotion ? "translate3d(0, 0, 0)" : "translate3d(0, 56px, 0)",
                }}
              >
                <p className="max-w-2xl font-persian text-base font-medium leading-[1.8] text-ink-2 sm:text-xl md:text-2xl lg:text-[1.6rem]">
                  از عادت‌های کوچک روزانه تا شناختی عمیق‌تر از سلامت شما.
                </p>
              </div>
            </div>
          </div>

          {/* Subtle Continuation Cue (Stages 1 & 2 -> fades out at Stage 3, positioned above FloatingDock) */}
          <div
            ref={cueRef}
            className="absolute bottom-20 left-1/2 z-10 -translate-x-1/2 transition-opacity duration-300 sm:bottom-24"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleAdvanceStage();
              }}
              aria-label="ادامه معرفی نورا"
              className="inline-flex items-center gap-2 rounded-full border border-[#FE8B03]/30 bg-white/45 px-4 py-1.5 font-persian text-xs font-bold text-ink-2 backdrop-blur-sm transition hover:border-[#FE8B03] hover:text-[#FE8B03]"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FE8B03]" aria-hidden="true" />
              <span>برای ادامه کلیک کنید یا اسکرول کنید</span>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* ── ACT 2: FULL-WIDTH CINEMATIC VIDEO + FLOATING FEATURE LABELS ────── */}
      <div
        ref={videoSectionRef}
        className="relative min-h-[78svh] w-full overflow-hidden bg-[#1D1A18] sm:min-h-[86svh] lg:min-h-[92svh]"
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

        {/* Atmospheric top blend from warm cream + subtle cinematic contrast scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(29,26,24,0.34) 0%, rgba(29,26,24,0.22) 45%, rgba(29,26,24,0.48) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-24 sm:h-32"
          style={{
            background: "linear-gradient(180deg, var(--surface-page) 0%, transparent 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/3 h-80 w-80 rounded-full opacity-45"
          style={{
            background:
              "radial-gradient(circle, rgba(254, 139, 3, 0.34) 0%, rgba(254, 139, 3, 0) 72%)",
            filter: "blur(48px)",
          }}
        />

        {/* Subtle Play/Pause motion control */}
        <div className="relative z-20 flex justify-end px-4 pt-20 sm:px-8 sm:pt-24">
          <button
            type="button"
            onClick={toggleVideo}
            aria-label={isPlaying ? "توقف پخش ویدیو" : "ادامه پخش ویدیو"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#1D1A18]/40 text-white/90 backdrop-blur-md transition hover:border-[#FE8B03]/70 hover:text-white"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
        </div>

        {/* Desktop & Tablet: Distributed Floating Feature Labels over clean video */}
        <div className="hidden md:block">
          {FLOATING_FEATURES.map((item, idx) => (
            <button
              key={item.id}
              ref={(el) => {
                labelRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => {
                onClearForcedState();
                onJumpTo(item.targetId);
              }}
              className={`group absolute z-20 inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-white/22 bg-[#1D1A18]/36 px-5 py-2.5 font-persian text-sm font-bold text-[#FFF9F2] backdrop-blur-md transition-[background-color,border-color,box-shadow,color] duration-300 hover:border-[#FE8B03]/85 hover:bg-[#1D1A18]/58 hover:text-white hover:shadow-[0_0_28px_rgba(254,139,3,0.42)] lg:px-6 lg:text-base ${item.desktopPos}`}
            >
              <span
                className="h-2 w-2 rounded-full bg-[#FE8B03] transition-transform duration-300 group-hover:scale-125"
                aria-hidden="true"
              />
              <span className="relative">
                {item.label}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 right-0 h-[1.5px] w-0 bg-[#FE8B03] transition-all duration-300 group-hover:w-full"
                />
              </span>
            </button>
          ))}
        </div>

        {/* Mobile (< 768px): Non-overlapping 2-column floating label cluster */}
        <div className="relative z-20 mt-auto flex min-h-[54svh] items-end pb-10 pt-16 md:hidden">
          <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-3 px-4">
            {FLOATING_FEATURES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onClearForcedState();
                  onJumpTo(item.targetId);
                }}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-white/25 bg-[#1D1A18]/42 px-4 py-2.5 font-persian text-sm font-bold text-[#FFF9F2] backdrop-blur-md transition active:scale-[0.98] active:border-[#FE8B03]"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#FE8B03]" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
