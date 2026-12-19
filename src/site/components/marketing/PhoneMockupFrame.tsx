"use client";

import React, { useEffect, useRef, useState } from "react";
import { assetPath } from "../../../lib/assetPath";

interface PhoneMockupFrameProps {
  src: string;
  alt: string;
  videoSrc?: string;
  posterSrc?: string;
  loopVideo?: boolean;
  isVisible?: boolean;
  onVideoEnded?: () => void;
  priority?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Clean, lightweight smartphone bezel displaying authentic Nora Android app screenshots
 * (`1080×2400` / `9:20` aspect ratio) or short screen recordings (`540×1200` MP4) with
 * automatic fallback to the static screenshot on error and visibility-aware playback.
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
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(true);
  const [videoError, setVideoError] = useState(false);

  // Reset error state whenever the video source switches
  useEffect(() => {
    setVideoError(false);
  }, [videoSrc]);

  // Pause video when scrolled out of the viewport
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

  // Manage play/pause safely on source change and visibility changes
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !videoSrc || videoError) return;

    if (isVisible && inView) {
      el.currentTime = 0;
      const p = el.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          // Ignore autoplay interruption or reduced-motion browser blocks
        });
      }
    } else {
      el.pause();
    }
  }, [videoSrc, videoError, isVisible, inView]);

  const widthClass =
    size === "sm"
      ? "w-[220px] sm:w-[240px]"
      : size === "lg"
      ? "w-[270px] sm:w-[300px] lg:w-[320px]"
      : "w-[250px] sm:w-[275px]";

  const showVideo = Boolean(videoSrc) && !videoError;

  return (
    <div
      ref={containerRef}
      className={`relative mx-auto ${widthClass} rounded-[2.4rem] border-[7px] border-[#1D1A18] bg-[#1D1A18] p-[2px] shadow-[0_28px_64px_-22px_rgba(29,26,24,0.38)] ${className}`}
    >
      {/* Subtle top speaker notch */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-2.5 z-10 h-1.5 w-16 -translate-x-1/2 rounded-full bg-black/75"
      />
      <div className="overflow-hidden rounded-[1.95rem] bg-[#FFF4E9]">
        {showVideo ? (
          <div className="relative aspect-[9/20] w-full overflow-hidden">
            <video
              key={videoSrc}
              ref={videoRef}
              src={assetPath(videoSrc!)}
              poster={assetPath(posterSrc ?? src)}
              muted
              playsInline
              autoPlay
              loop={loopVideo}
              preload="metadata"
              onEnded={onVideoEnded}
              onError={() => setVideoError(true)}
              aria-label={alt}
              className="block h-[104%] w-full -translate-y-[3.6%] object-cover object-top"
            />
          </div>
        ) : (
          <img
            src={assetPath(src)}
            alt={alt}
            className="block aspect-[9/20] w-full object-cover object-top"
          />
        )}
      </div>
    </div>
  );
};
