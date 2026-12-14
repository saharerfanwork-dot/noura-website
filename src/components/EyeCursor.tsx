"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * Custom animated two-eye cursor for desktop fine-pointer devices.
 * - Tracks pointer smoothly with requestAnimationFrame (zero per-frame React re-renders).
 * - Pupils follow movement direction with subtle independent micro-motion.
 * - Blinks cleanly on every click/pointerdown.
 * - Widens with a subtle #FE8B03 accent glow over interactive elements.
 * - Automatically disabled on touch/mobile devices and prefers-reduced-motion.
 */
export const EyeCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const leftEyeRef = useRef<HTMLDivElement | null>(null);
  const rightEyeRef = useRef<HTMLDivElement | null>(null);
  const leftPupilRef = useRef<HTMLDivElement | null>(null);
  const rightPupilRef = useRef<HTMLDivElement | null>(null);

  const stateRef = useRef({
    tx: -100,
    ty: -100,
    cx: -100,
    cy: -100,
    visible: false,
    hovering: false,
    blinking: false,
    px: 0,
    py: 0,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return;

    const checkDesktopWidth = () => {
      const wideEnough = window.innerWidth >= 768;
      setEnabled(wideEnough);
      if (!wideEnough) {
        stateRef.current.visible = false;
        document.documentElement.classList.remove("noura-eye-cursor-active");
      }
    };
    checkDesktopWidth();
    window.addEventListener("resize", checkDesktopWidth);

    let rafId = 0;
    let blinkTimer: number | undefined;
    const start = performance.now();

    const setCursorClass = (active: boolean) => {
      document.documentElement.classList.toggle("noura-eye-cursor-active", active);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        stateRef.current.visible = false;
        setCursorClass(false);
        return;
      }
      const s = stateRef.current;
      if (!s.visible) {
        s.cx = e.clientX;
        s.cy = e.clientY;
        s.visible = true;
        setCursorClass(true);
      }
      s.tx = e.clientX;
      s.ty = e.clientY;

      const target = e.target as HTMLElement | null;
      s.hovering = Boolean(
        target?.closest('a, button, [role="button"], input, select, summary, [data-eye-hover]')
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      stateRef.current.blinking = true;
      if (blinkTimer) window.clearTimeout(blinkTimer);
      blinkTimer = window.setTimeout(() => {
        stateRef.current.blinking = false;
      }, 190);
    };

    const onMouseLeave = () => {
      stateRef.current.visible = false;
      setCursorClass(false);
    };

    const onTouchStart = () => {
      stateRef.current.visible = false;
      setCursorClass(false);
    };

    const tick = (now: number) => {
      const t = (now - start) * 0.001;
      const s = stateRef.current;

      const prevX = s.cx;
      const prevY = s.cy;
      s.cx += (s.tx - s.cx) * 0.26;
      s.cy += (s.ty - s.cy) * 0.26;

      const vx = s.cx - prevX;
      const vy = s.cy - prevY;
      const targetPx = Math.max(-3.2, Math.min(3.2, vx * 0.45));
      const targetPy = Math.max(-3.2, Math.min(3.2, vy * 0.45));
      s.px += (targetPx - s.px) * 0.22;
      s.py += (targetPy - s.py) * 0.22;

      if (rootRef.current) {
        rootRef.current.style.opacity = s.visible ? "1" : "0";
        rootRef.current.style.transform = `translate3d(${s.cx.toFixed(1)}px, ${s.cy.toFixed(
          1
        )}px, 0) translate(-50%, -50%)`;
      }

      const scaleY = s.blinking ? 0.1 : s.hovering ? 1.14 : 1;
      const scaleX = s.blinking ? 1.06 : s.hovering ? 1.14 : 1;
      const borderColor = s.hovering ? "#FE8B03" : "rgba(29, 26, 24, 0.72)";
      const boxShadow = s.hovering
        ? "0 0 14px rgba(254, 139, 3, 0.45), 0 2px 6px rgba(29, 26, 24, 0.16)"
        : "0 2px 6px rgba(29, 26, 24, 0.14)";

      if (leftEyeRef.current) {
        leftEyeRef.current.style.transform = `scale(${scaleX}, ${scaleY})`;
        leftEyeRef.current.style.borderColor = borderColor;
        leftEyeRef.current.style.boxShadow = boxShadow;
      }
      if (rightEyeRef.current) {
        rightEyeRef.current.style.transform = `scale(${scaleX}, ${scaleY})`;
        rightEyeRef.current.style.borderColor = borderColor;
        rightEyeRef.current.style.boxShadow = boxShadow;
      }

      // Subtle independent micro-drift per pupil for organic look
      const microLx = Math.sin(t * 2.1) * 0.45;
      const microLy = Math.cos(t * 1.7) * 0.35;
      const microRx = Math.sin(t * 2.1 + 0.35) * 0.45;
      const microRy = Math.cos(t * 1.7 + 0.35) * 0.35;

      if (leftPupilRef.current) {
        leftPupilRef.current.style.transform = `translate3d(${(s.px + microLx).toFixed(2)}px, ${(
          s.py + microLy
        ).toFixed(2)}px, 0)`;
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.style.transform = `translate3d(${(s.px + microRx).toFixed(2)}px, ${(
          s.py + microRy
        ).toFixed(2)}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (blinkTimer) window.clearTimeout(blinkTimer);
      window.removeEventListener("resize", checkDesktopWidth);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("touchstart", onTouchStart);
      setCursorClass(false);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={rootRef}
      data-testid="noura-eye-cursor"
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[200] flex items-center gap-1 opacity-0 will-change-transform"
      style={{ transition: "opacity 160ms ease" }}
    >
      {[
        { eyeRef: leftEyeRef, pupilRef: leftPupilRef, key: "left" },
        { eyeRef: rightEyeRef, pupilRef: rightPupilRef, key: "right" },
      ].map(({ eyeRef, pupilRef, key }) => (
        <div
          key={key}
          ref={eyeRef}
          className="relative flex h-[18px] w-[18px] items-center justify-center rounded-full border bg-[#FFF9F2] transition-[transform,border-color,box-shadow] duration-150 ease-out"
        >
          <div
            ref={pupilRef}
            className="relative h-[8px] w-[8px] rounded-full bg-[#1D1A18] will-change-transform"
          >
            <span className="absolute right-[1.5px] top-[1.5px] h-[2.5px] w-[2.5px] rounded-full bg-white" />
          </div>
        </div>
      ))}
    </div>
  );
};
