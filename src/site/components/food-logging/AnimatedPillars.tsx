"use client";

import React from "react";

interface StandalonePhrase {
  lead: string;
  accent: string;
  tail?: string;
  accentColor: string;
  driftClass: string;
}

const PHRASES: StandalonePhrase[] = [
  {
    lead: "تحلیل ",
    accent: "هوشمند",
    tail: " غذا",
    accentColor: "#FE8B03",
    driftClass: "noura-phrase-drift-1",
  },
  {
    lead: "محاسبه ",
    accent: "کالری",
    tail: " غذا",
    accentColor: "#0D424D",
    driftClass: "noura-phrase-drift-2",
  },
  {
    lead: "شناخت ",
    accent: "ارزش غذایی",
    accentColor: "#FE8B03",
    driftClass: "noura-phrase-drift-3",
  },
];

/**
 * Three standalone animated Persian capability phrases rendered directly on the page
 * with zero pill, oval, card, border, or circular dot containers.
 * Each phrase uses its own restrained continuous float + micro-drift timing.
 */
export const AnimatedPillars: React.FC = () => {
  return (
    <div
      className="flex flex-wrap items-center justify-start gap-x-7 gap-y-3 sm:gap-x-9 lg:flex-nowrap lg:justify-end"
      aria-label="قابلیت‌های کلیدی ثبت غذا در نورا"
    >
      {PHRASES.map((phrase) => (
        <span
          key={`${phrase.lead}${phrase.accent}${phrase.tail ?? ""}`}
          className={`${phrase.driftClass} inline-block whitespace-nowrap font-persian text-sm font-black tracking-normal text-ink-1 sm:text-[15px] lg:text-base`}
        >
          <span>{phrase.lead}</span>
          <span style={{ color: phrase.accentColor }}>{phrase.accent}</span>
          {phrase.tail && <span>{phrase.tail}</span>}
        </span>
      ))}
    </div>
  );
};
