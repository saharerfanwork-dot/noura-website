"use client";

import React from "react";
import { assetPath } from "../../../lib/assetPath";

interface PhoneMockupFrameProps {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Clean, lightweight smartphone bezel displaying authentic Nora Android app screenshots
 * (`1080×2400` / `9:20` aspect ratio) with zero distortion or cropping of key UI.
 */
export const PhoneMockupFrame: React.FC<PhoneMockupFrameProps> = ({
  src,
  alt,
  className = "",
  size = "md",
}) => {
  const widthClass =
    size === "sm"
      ? "w-[220px] sm:w-[240px]"
      : size === "lg"
      ? "w-[270px] sm:w-[300px] lg:w-[320px]"
      : "w-[250px] sm:w-[275px]";

  return (
    <div
      className={`relative mx-auto ${widthClass} rounded-[2.4rem] border-[7px] border-[#1D1A18] bg-[#1D1A18] p-[2px] shadow-[0_28px_64px_-22px_rgba(29,26,24,0.38)] ${className}`}
    >
      {/* Subtle top speaker notch */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-2.5 z-10 h-1.5 w-16 -translate-x-1/2 rounded-full bg-black/75"
      />
      <div className="overflow-hidden rounded-[1.95rem] bg-[#FFF4E9]">
        <img
          src={assetPath(src)}
          alt={alt}
          className="block aspect-[9/20] w-full object-cover object-top"
          loading="lazy"
        />
      </div>
    </div>
  );
};
