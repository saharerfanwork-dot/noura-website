"use client";

import React, { useState } from "react";
import { Sparkles, X } from "lucide-react";

interface AnnotationPinProps {
  visible: boolean;
  code: string;
  title: string;
  reference: string;
  rationale: string;
  positionClass?: string;
}

/**
 * English UX rationale overlay pin toggled from the Wireframe Presentation Studio.
 * Lets stakeholders inspect which European design pattern & Noura product fact
 * informed each section without cluttering the authentic Persian UI.
 */
export const AnnotationPin: React.FC<AnnotationPinProps> = ({
  visible,
  code,
  title,
  reference,
  rationale,
  positionClass = "top-3 left-3",
}) => {
  const [open, setOpen] = useState(false);

  if (!visible) return null;

  return (
    <div
      dir="ltr"
      className={`font-studio absolute z-30 ${positionClass}`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-full border border-indigo-400/60 bg-slate-950/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-indigo-600"
        title={`UX Note ${code}: ${title}`}
      >
        <Sparkles className="h-3 w-3 text-amber-400" />
        <span>UX {code}</span>
      </button>

      {open && (
        <div className="mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-700/80 bg-slate-950/95 p-3.5 text-left text-xs text-slate-100 shadow-2xl backdrop-blur-xl">
          <div className="mb-1.5 flex items-start justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                {reference}
              </div>
              <div className="font-bold text-white">{title}</div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close annotation"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="leading-relaxed text-slate-300">{rationale}</p>
        </div>
      )}
    </div>
  );
};
