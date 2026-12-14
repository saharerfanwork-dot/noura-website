"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * Module-scoped flag so a full page load / browser refresh displays the intro
 * once, while ordinary client-side internal navigation does not replay it.
 */
let hasCompletedInitialIntro = false;

type PreloaderPhase = "entering" | "exiting" | "done";

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

export const NouraPreloader: React.FC = () => {
  const [phase, setPhase] = useState<PreloaderPhase>(() =>
    hasCompletedInitialIntro ? "done" : "entering"
  );
  const [stage, setStage] = useState<1 | 2 | 3 | 4>(1);
  const [reducedMotion, setReducedMotion] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const primaryLightRef = useRef<HTMLDivElement | null>(null);
  const secondaryLightRef = useRef<HTMLDivElement | null>(null);
  const auraLightRef = useRef<HTMLDivElement | null>(null);

  // Pointer/touch state stored in refs for 60fps animation without React re-renders
  const pointerRef = useRef({
    targetX: 0.42,
    targetY: 0.46,
    active: false,
    lastActiveAt: 0,
    p1x: 0.42,
    p1y: 0.46,
    p2x: 0.54,
    p2y: 0.5,
    p3x: 0.72,
    p3y: 0.46,
    vx: 0,
    vy: 0,
    intensity: 1,
  });

  // Choreographed entrance + real document/font readiness exit
  useEffect(() => {
    if (phase === "done") return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(prefersReduced);

    const t2 = window.setTimeout(() => setStage(2), prefersReduced ? 20 : 100);
    const t3 = window.setTimeout(() => setStage(3), prefersReduced ? 40 : 260);
    const t4 = window.setTimeout(() => setStage(4), prefersReduced ? 60 : 380);

    let cancelled = false;
    let exitTimer: number | undefined;
    let doneTimer: number | undefined;
    const mountedAt = performance.now();
    const minChoreographyMs = 10000;
    const exitPauseMs = 500;

    const triggerExit = () => {
      if (cancelled) return;
      const elapsed = performance.now() - mountedAt;
      const waitMs = Math.max(0, minChoreographyMs - elapsed) + exitPauseMs;
      exitTimer = window.setTimeout(() => {
        if (cancelled) return;
        setPhase("exiting");
        doneTimer = window.setTimeout(() => {
          if (cancelled) return;
          hasCompletedInitialIntro = true;
          setPhase("done");
        }, prefersReduced ? 180 : 580);
      }, waitMs);
    };

    const waitForWindowLoad = new Promise<void>((resolve) => {
      if (document.readyState === "complete") {
        resolve();
        return;
      }
      const onLoad = () => {
        window.removeEventListener("load", onLoad);
        resolve();
      };
      window.addEventListener("load", onLoad, { once: true });
    });

    const waitForFonts =
      typeof document !== "undefined" && document.fonts?.ready
        ? document.fonts.ready.then(() => undefined).catch(() => undefined)
        : Promise.resolve();

    // Hard safety cap (>10s min) so slow external resources never trap visitors
    const safetyTimeout = window.setTimeout(triggerExit, 15000);

    Promise.all([waitForWindowLoad, waitForFonts]).then(() => {
      window.clearTimeout(safetyTimeout);
      triggerExit();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(safetyTimeout);
      if (exitTimer) window.clearTimeout(exitTimer);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, [phase]);

  // Interactive multi-layered orange ambient lighting loop (Canvas + GPU DOM halos)
  useEffect(() => {
    if (phase === "done") return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      if (canvas) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resize();
    window.addEventListener("resize", resize);

    // Seed luminous ambient particles
    const count = width < 640 ? 16 : 28;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + (i % 4) * 0.85,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.18 - Math.random() * 0.26,
      alpha: 0.18 + Math.random() * 0.34,
      phase: Math.random() * Math.PI * 2,
    }));

    const updateTarget = (clientX: number, clientY: number) => {
      const p = pointerRef.current;
      p.targetX = Math.max(0.05, Math.min(0.95, clientX / Math.max(1, width)));
      p.targetY = Math.max(0.05, Math.min(0.95, clientY / Math.max(1, height)));
      p.active = true;
      p.lastActiveAt = performance.now();
    };

    const onPointerMove = (e: PointerEvent) => {
      updateTarget(e.clientX, e.clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) updateTarget(t.clientX, t.clientY);
    };
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) updateTarget(t.clientX, t.clientY);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = (now - start) * 0.001;
      const p = pointerRef.current;

      // Return gracefully to organic ambient drift 2.2s after last pointer/touch
      const idle = !p.active || now - p.lastActiveAt > 2200;
      const ambientX = 0.44 + Math.sin(t * 0.42) * 0.12 + Math.cos(t * 0.23) * 0.05;
      const ambientY = 0.47 + Math.cos(t * 0.36) * 0.09;

      const desiredX = idle ? ambientX : p.targetX;
      const desiredY = idle ? ambientY : p.targetY;

      const prevX = p.p1x;
      const prevY = p.p1y;

      // Smooth damped interpolation per layer for organic layered parallax
      p.p1x += (desiredX - p.p1x) * 0.055;
      p.p1y += (desiredY - p.p1y) * 0.055;
      p.p2x += (desiredX * 0.72 + 0.14 - p.p2x) * 0.085;
      p.p2y += (desiredY * 0.78 + 0.11 - p.p2y) * 0.085;
      p.p3x += (0.72 + (desiredX - 0.5) * 0.14 - p.p3x) * 0.04;
      p.p3y += (0.46 + (desiredY - 0.5) * 0.12 - p.p3y) * 0.04;

      p.vx = (p.p1x - prevX) * 40;
      p.vy = (p.p1y - prevY) * 40;
      const speed = Math.min(1, Math.hypot(p.vx, p.vy));
      const targetIntensity = idle ? 0.92 + Math.sin(t * 0.9) * 0.08 : 1.05 + speed * 0.28;
      p.intensity += (targetIntensity - p.intensity) * 0.06;

      // Organic shape deformation driven by velocity & breathing phase
      const stretchX = 1 + Math.min(0.24, Math.abs(p.vx) * 0.45) + Math.sin(t * 0.7) * 0.04;
      const stretchY = 1 + Math.min(0.22, Math.abs(p.vy) * 0.45) + Math.cos(t * 0.6) * 0.04;
      const rotDeg = p.vx * 18;

      if (primaryLightRef.current) {
        const xPx = (p.p1x - 0.5) * width * 0.92;
        const yPx = (p.p1y - 0.5) * height * 0.92;
        primaryLightRef.current.style.transform = `translate3d(${xPx.toFixed(1)}px, ${yPx.toFixed(
          1
        )}px, 0) rotate(${rotDeg.toFixed(2)}deg) scale(${stretchX.toFixed(3)}, ${stretchY.toFixed(
          3
        )})`;
        primaryLightRef.current.style.opacity = `${Math.min(1, 0.84 * p.intensity).toFixed(3)}`;
      }

      if (secondaryLightRef.current) {
        const xPx = (p.p2x - 0.5) * width * 0.65;
        const yPx = (p.p2y - 0.5) * height * 0.65;
        const s2 = 0.96 + Math.sin(t * 0.85 + 1.1) * 0.06 + speed * 0.1;
        secondaryLightRef.current.style.transform = `translate3d(${xPx.toFixed(
          1
        )}px, ${yPx.toFixed(1)}px, 0) scale(${s2.toFixed(3)})`;
      }

      if (auraLightRef.current) {
        const xPx = (p.p3x - 0.72) * width * 0.45;
        const yPx = (p.p3y - 0.46) * height * 0.45;
        const s3 = 1 + Math.sin(t * 0.65) * 0.05;
        auraLightRef.current.style.transform = `translate3d(${xPx.toFixed(1)}px, ${yPx.toFixed(
          1
        )}px, 0) scale(${s3.toFixed(3)})`;
      }

      // Canvas 2D: flowing volumetric light waves + delicate luminous particles
      if (ctx) {
        ctx.clearRect(0, 0, width, height);

        const cx = p.p1x * width;
        const cy = p.p1y * height;

        // Soft volumetric radial bloom at interpolated pointer/ambient core
        const rad = Math.max(width, height) * 0.42;
        const bloom = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        bloom.addColorStop(0, `rgba(254, 139, 3, ${(0.22 * p.intensity).toFixed(3)})`);
        bloom.addColorStop(0.42, `rgba(255, 143, 0, ${(0.11 * p.intensity).toFixed(3)})`);
        bloom.addColorStop(1, "rgba(255, 244, 233, 0)");
        ctx.fillStyle = bloom;
        ctx.fillRect(0, 0, width, height);

        // Two gentle volumetric light waves (softly feathered, no hard edges)
        ctx.save();
        ctx.filter = "blur(22px)";
        for (let wave = 0; wave < 2; wave++) {
          ctx.beginPath();
          const baseY = height * (0.44 + wave * 0.12) + (p.p2y - 0.5) * 70;
          const amp = (width < 640 ? 22 : 38) + wave * 12;
          ctx.moveTo(-40, baseY);
          for (let x = -40; x <= width + 40; x += 32) {
            const norm = x / Math.max(1, width);
            const pull = Math.exp(-Math.pow((norm - p.p1x) * 2.6, 2)) * (p.p1y - 0.5) * 55;
            const y =
              baseY +
              Math.sin(norm * Math.PI * 2.2 + t * (0.55 + wave * 0.18) + wave * 1.4) * amp +
              pull;
            ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            wave === 0 ? "rgba(254, 139, 3, 0.16)" : "rgba(255, 183, 77, 0.18)";
          ctx.lineWidth = wave === 0 ? 58 : 42;
          ctx.lineCap = "round";
          ctx.stroke();
        }
        ctx.restore();

        // Delicate luminous particles reacting subtly to light core
        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          const dx = cx - pt.x;
          const dy = cy - pt.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 10 && dist < 240) {
            pt.x += (dx / dist) * 0.18;
            pt.y += (dy / dist) * 0.12;
          }
          pt.x += pt.vx + Math.sin(t * 0.8 + pt.phase) * 0.15;
          pt.y += pt.vy;

          if (pt.y < -12) {
            pt.y = height + 12;
            pt.x = Math.random() * width;
          }
          if (pt.x < -12) pt.x = width + 12;
          if (pt.x > width + 12) pt.x = -12;

          const twinkle = 0.65 + Math.sin(t * 1.8 + pt.phase) * 0.35;
          const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, pt.r * 3.6);
          g.addColorStop(0, `rgba(255, 255, 255, ${(pt.alpha * twinkle).toFixed(3)})`);
          g.addColorStop(0.45, `rgba(254, 139, 3, ${(pt.alpha * 0.75 * twinkle).toFixed(3)})`);
          g.addColorStop(1, "rgba(254, 139, 3, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r * 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [phase]);

  if (phase === "done") return null;

  const isExiting = phase === "exiting";

  return (
    <div
      dir="rtl"
      lang="fa"
      role="status"
      aria-live="polite"
      aria-label="در حال آماده‌سازی نورا"
      className={`fixed inset-0 z-[120] overflow-hidden select-none transition-all duration-[580ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isExiting ? "pointer-events-none opacity-0 scale-[1.025]" : "opacity-100 scale-100"
      }`}
      style={{
        background:
          "radial-gradient(120% 100% at 75% 42%, #FFF4E9 0%, #FFF9F2 56%, #FFFDFB 100%)",
      }}
    >
      {/* ── STAGE 1: MULTI-LAYERED AMBIENT ORANGE LIGHTING FIELD ───────────── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Layer 1: Primary volumetric orange light source (follows cursor/touch smoothly) */}
        <div
          ref={primaryLightRef}
          className="absolute left-1/2 top-1/2 -ml-[38vw] -mt-[38vw] h-[76vw] w-[76vw] min-h-[420px] min-w-[420px] max-h-[820px] max-w-[820px] rounded-full will-change-transform"
          style={{
            background:
              "radial-gradient(circle at 46% 48%, rgba(254, 139, 3, 0.38) 0%, rgba(255, 143, 0, 0.22) 34%, rgba(255, 215, 168, 0.14) 62%, rgba(255, 249, 242, 0) 78%)",
            filter: "blur(44px)",
          }}
        />

        {/* Layer 2: Secondary translucent warm-peach halo (medium parallax speed) */}
        <div
          ref={secondaryLightRef}
          className="noura-light-breathe absolute left-1/2 top-1/2 -ml-[30vw] -mt-[28vw] h-[60vw] w-[60vw] min-h-[340px] min-w-[340px] max-h-[680px] max-w-[680px] rounded-full will-change-transform"
          style={{
            background:
              "radial-gradient(circle at 54% 46%, rgba(255, 183, 77, 0.34) 0%, rgba(254, 139, 3, 0.16) 44%, rgba(255, 234, 210, 0) 76%)",
            filter: "blur(56px)",
          }}
        />

        {/* Layer 3: Brand-anchor orange aura on the right (intensifies at Stage 2) */}
        <div
          ref={auraLightRef}
          className="absolute right-[-8%] top-[18%] h-[420px] w-[460px] rounded-full transition-opacity duration-1000 will-change-transform sm:right-[4%] sm:top-[16%] sm:h-[520px] sm:w-[560px]"
          style={{
            opacity: stage >= 2 ? 1 : 0.45,
            background:
              "radial-gradient(circle at 52% 48%, rgba(254, 139, 3, 0.44) 0%, rgba(255, 143, 0, 0.24) 38%, rgba(255, 244, 233, 0) 74%)",
            filter: "blur(48px)",
          }}
        />

        {/* Canvas 2D: Volumetric flowing waves + delicate luminous particles */}
        {!reducedMotion && (
          <canvas
            ref={canvasRef}
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          />
        )}
      </div>

      {/* ── STAGES 2, 3, 4: TYPOGRAPHY & BOTTOM WAITING INDICATOR ─────────── */}
      <div className="relative z-10 mx-auto flex h-full w-full max-w-[1440px] flex-col justify-between px-6 pb-8 pt-10 sm:px-12 sm:pb-10 lg:px-20">
        <div aria-hidden="true" />

        {/* Right-aligned on desktop, centered/slightly right-balanced on mobile */}
        <div className="flex w-full items-center justify-center sm:justify-start">
          <div className="relative max-w-xl text-center sm:text-right">
            {/* Warm amber-shadow halo directly behind the brand lockup so #FFFFFF subtitle has crisp contrast */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-8 -inset-y-6 -z-10 rounded-[3rem] transition-opacity duration-700"
              style={{
                opacity: stage >= 2 ? 0.96 : 0,
                background:
                  "radial-gradient(ellipse 85% 75% at 50% 62%, rgba(196, 98, 0, 0.36) 0%, rgba(254, 139, 3, 0.24) 48%, rgba(255, 244, 233, 0) 78%)",
                filter: "blur(24px)",
              }}
            />

            {/* Stage 2: Main Brand Title «نورا» */}
            <div
              className="font-persian text-[4.5rem] font-black leading-[1.05] sm:text-[5.5rem] lg:text-[6.5rem]"
              style={{
                color: "#FE8B03",
                textShadow:
                  "0 10px 38px rgba(254, 139, 3, 0.34), 0 2px 10px rgba(255, 255, 255, 0.55)",
                opacity: stage >= 2 ? 1 : 0,
                filter: stage >= 2 ? "blur(0px)" : "blur(10px)",
                transform:
                  stage >= 2
                    ? "translate3d(0, 0, 0)"
                    : "translate3d(-10px, 14px, 0)",
                transition: reducedMotion
                  ? "opacity 200ms ease"
                  : "opacity 780ms cubic-bezier(0.22, 1, 0.36, 1), filter 820ms cubic-bezier(0.22, 1, 0.36, 1), transform 820ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              نورا
            </div>

            {/* Stage 3: Pure White Subtitle «دستیار هوشمند سلامتی شما» with soft organic contrast halo */}
            <div className="relative mt-3 inline-block sm:mt-4">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-6 -inset-y-1.5 -z-10 rounded-full blur-lg transition-opacity duration-700"
                style={{
                  opacity: stage >= 3 ? 1 : 0,
                  background:
                    "radial-gradient(ellipse 92% 85% at 50% 50%, rgba(146, 62, 0, 0.72) 0%, rgba(214, 104, 0, 0.44) 55%, rgba(254, 139, 3, 0) 100%)",
                }}
              />
              <p
                className="font-persian text-base font-medium leading-relaxed sm:text-lg lg:text-xl"
                style={{
                  color: "#FFFFFF",
                  textShadow: "0 2px 14px rgba(96, 40, 0, 0.52)",
                  opacity: stage >= 3 ? 1 : 0,
                  transform: stage >= 3 ? "translate3d(0, 0, 0)" : "translate3d(0, 10px, 0)",
                  transition: reducedMotion
                    ? "opacity 200ms ease"
                    : "opacity 620ms cubic-bezier(0.22, 1, 0.36, 1), transform 620ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                دستیار هوشمند سلامتی شما
              </p>
            </div>
          </div>
        </div>

        {/* Stage 4: Minimal Bottom Waiting Indicator */}
        <div
          className="flex items-center justify-center gap-2.5 pb-[env(safe-area-inset-bottom)] text-xs font-medium sm:text-sm"
          style={{
            color: "#57534E",
            opacity: stage >= 4 ? 1 : 0,
            transform: stage >= 4 ? "translate3d(0, 0, 0)" : "translate3d(0, 6px, 0)",
            transition: reducedMotion
              ? "opacity 180ms ease"
              : "opacity 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <svg
            className="noura-preloader-spin h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="rgba(110, 106, 102, 0.25)"
              strokeWidth="2"
            />
            <path
              d="M21 12a9 9 0 0 0-9-9"
              stroke="#FE8B03"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span>لطفا منتظر بمانید....</span>
        </div>
      </div>
    </div>
  );
};
