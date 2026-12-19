"use client";
import { assetPath } from "../lib/assetPath";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ExternalLink,
  Eye,
  Grid,
  Laptop,
  Layers,
  Maximize2,
  Monitor,
  Moon,
  PanelRightClose,
  PanelRightOpen,
  RotateCw,
  Sliders,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
} from "lucide-react";
import {
  BridgeMessage,
  FidelityMode,
  ForcedUiState,
  Orientation,
  PageId,
  StudioBridgeState,
  ThemeMode,
} from "../types/wireframe";
import { DEVICE_PRESETS, getBreakpointBadge } from "./devices";

const PAGES: { id: PageId; label: string; faLabel: string }[] = [
  { id: "home", label: "Home", faLabel: "خانه" },
  { id: "try-now", label: "Try Now", faLabel: "شروع کنید" },
  { id: "features", label: "Features", faLabel: "امکانات" },
  { id: "science", label: "Science & Diets", faLabel: "علم و تغذیه" },
  { id: "league", label: "League", faLabel: "لیگ" },
  { id: "privacy", label: "Privacy & FAQ", faLabel: "حریم خصوصی" },
  { id: "download", label: "Download", faLabel: "دریافت" },
];

const FORCED_STATES: {
  id: ForcedUiState;
  label: string;
  hint: string;
  targetPage?: PageId;
  preferredDevice?: string;
}[] = [
  { id: "default", label: "Default / Resting", hint: "Clean initial page state" },
  {
    id: "desktop-dropdown",
    label: "Desktop Mega-Dropdown",
    hint: "Inspects 6-item Features dropdown (≥1024px)",
    preferredDevice: "windows-desktop",
  },
  {
    id: "mobile-menu",
    label: "Mobile RTL Menu Drawer",
    hint: "Inspects slide-in drawer (<1024px)",
    preferredDevice: "android-standard",
  },
  {
    id: "download-modal",
    label: "Download Modal (Android/PWA)",
    hint: "Inspects OS-aware conversion overlay",
  },
  {
    id: "voice-listening",
    label: "Hero AI — Voice Listening",
    hint: "Live Persian speech wave state on Home",
    targetPage: "home",
  },
  {
    id: "photo-result",
    label: "Hero AI — Photo Scan Result",
    hint: "Dish scan + macro bars + portion slider",
    targetPage: "home",
  },
  {
    id: "diet-expanded",
    label: "Expanded Diet Accordion",
    hint: "DASH diet medical caution & macros on Science",
    targetPage: "science",
  },
];

export const StudioShell: React.FC = () => {
  const [deviceId, setDeviceId] = useState<string>("windows-desktop");
  const [orientation, setOrientation] = useState<Orientation>("landscape");
  const [zoomMode, setZoomMode] = useState<"fit" | "100">("fit");
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(true);
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 1100, h: 760 });

  const [siteState, setSiteState] = useState<StudioBridgeState>({
    page: "home",
    theme: "light",
    fidelity: "crafted",
    showAnnotations: false,
    forcedState: "default",
  });

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const siteStateRef = useRef<StudioBridgeState>(siteState);
  siteStateRef.current = siteState;

  const device = useMemo(
    () => DEVICE_PRESETS.find((d) => d.id === deviceId) ?? DEVICE_PRESETS[1],
    [deviceId]
  );

  // Compute effective logical viewport dimensions respecting rotation
  const viewport = useMemo(() => {
    if (!device.canRotate) {
      return { width: device.width, height: device.height };
    }
    const isPortrait = orientation === "portrait";
    const minDim = Math.min(device.width, device.height);
    const maxDim = Math.max(device.width, device.height);
    return isPortrait
      ? { width: minDim, height: maxDim }
      : { width: maxDim, height: minDim };
  }, [device, orientation]);

  const bp = getBreakpointBadge(viewport.width);

  // Measure stage container so "Auto-Fit" scales the iframe wrapper cleanly without touching iframe CSS media queries
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({ w: Math.max(320, rect.width - 40), h: Math.max(320, rect.height - 44) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [inspectorOpen]);

  const scale = useMemo(() => {
    if (zoomMode === "100") return 1;
    const sx = stageSize.w / viewport.width;
    const sy = stageSize.h / viewport.height;
    return Math.min(1, Number(Math.min(sx, sy).toFixed(3)));
  }, [zoomMode, stageSize, viewport]);

  // Push Studio state into the iframe without reloading
  const pushToIframe = (next: StudioBridgeState) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage({ type: "STUDIO_SYNC", payload: next } satisfies BridgeMessage, window.location.origin);
  };

  useEffect(() => {
    pushToIframe(siteState);
  }, [siteState]);

  // Listen for bidirectional events from inside the iframe website
  useEffect(() => {
    const onMessage = (event: MessageEvent<BridgeMessage>) => {
      if (event.origin !== window.location.origin) return;
      const msg = event.data;
      if (msg?.type === "SITE_READY") {
        pushToIframe(siteStateRef.current);
      } else if (msg?.type === "SITE_PAGE_CHANGED") {
        setSiteState((prev) => ({ ...prev, page: msg.payload.page }));
      } else if (msg?.type === "SITE_THEME_CHANGED") {
        setSiteState((prev) => ({ ...prev, theme: msg.payload.theme }));
      } else if (msg?.type === "SITE_FORCED_STATE_CLEARED") {
        setSiteState((prev) => ({ ...prev, forcedState: "default" }));
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const selectDevice = (id: string) => {
    const next = DEVICE_PRESETS.find((d) => d.id === id);
    if (!next) return;
    setDeviceId(id);
    setOrientation(next.defaultOrientation);
  };

  const jumpToQuestion = (sectionId: string) => {
    setSiteState((prev) => ({ ...prev, page: "home", forcedState: "default" }));
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage(
        { type: "STUDIO_JUMP_SECTION", payload: { sectionId } } satisfies BridgeMessage,
        window.location.origin
      );
    }
  };

  const applyForcedState = (item: (typeof FORCED_STATES)[number]) => {
    if (item.preferredDevice) {
      const target = DEVICE_PRESETS.find((d) => d.id === item.preferredDevice);
      if (target) {
        setDeviceId(target.id);
        setOrientation(target.defaultOrientation);
      }
    }
    setSiteState((prev) => ({
      ...prev,
      page: item.targetPage ?? prev.page,
      forcedState: item.id,
    }));
  };

  const getDeviceIcon = (cat: string, id: string) => {
    if (id === "windows-laptop") return <Laptop className="h-3.5 w-3.5" />;
    if (cat === "desktop") return <Monitor className="h-3.5 w-3.5" />;
    if (cat === "tablet") return <Tablet className="h-3.5 w-3.5" />;
    return <Smartphone className="h-3.5 w-3.5" />;
  };

  const isFramedHandheld = device.category === "mobile" || device.category === "tablet";

  return (
    <div
      dir="ltr"
      className="font-studio flex h-screen w-screen flex-col overflow-hidden bg-[#0F1316] text-slate-100"
    >
      {/* ── TOP PRESENTATION STUDIO TOOLBAR ─────────────────────────────────── */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#14191D] px-3 py-2 lg:px-4">
        {/* Studio Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF4E9] p-1.5 shadow-sm">
            <img src={assetPath("/brand/logo.svg")} alt="Noura" className="h-full w-full object-contain" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">Noura Website Wireframe</span>
              <span className="hidden rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-400 sm:inline">
                Review Checkpoint
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              Interactive React Prototype • Real Media-Query Viewport Isolation
            </div>
          </div>
        </div>

        {/* Device Preset Bar */}
        <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-white/10 bg-black/30 p-1">
          {DEVICE_PRESETS.map((d) => {
            const active = d.id === deviceId;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => selectDevice(d.id)}
                title={`${d.label} (${d.width}×${d.height}) — ${d.osHint}`}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  active
                    ? "bg-[#FF8F00] text-slate-950 shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {getDeviceIcon(d.category, d.id)}
                <span className="hidden md:inline">{d.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Right Controls: Rotate, Zoom, Fullscreen, Inspector Toggle */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!device.canRotate}
            onClick={() =>
              setOrientation((o) => (o === "portrait" ? "landscape" : "portrait"))
            }
            title={
              device.canRotate
                ? `Rotate to ${orientation === "portrait" ? "Landscape" : "Portrait"}`
                : "Rotation applies to tablet and mobile presets"
            }
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
              device.canRotate
                ? "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                : "cursor-not-allowed border-white/5 bg-white/[0.02] text-slate-600"
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">
              {orientation === "portrait" ? "Portrait" : "Landscape"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setZoomMode((z) => (z === "fit" ? "100" : "fit"))}
            title="Toggle Auto-Fit scaling vs 1:1 native pixels"
            className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:bg-white/10"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>{zoomMode === "fit" ? `Fit (${Math.round(scale * 100)}%)` : "100%"}</span>
          </button>

          <a
            href={assetPath("/site")}
            target="_blank"
            rel="noreferrer"
            title="Open live website directly in full browser tab"
            className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Fullscreen</span>
          </a>

          <button
            type="button"
            onClick={() => setInspectorOpen((v) => !v)}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
              inspectorOpen
                ? "border-teal-400/50 bg-teal-500/20 text-teal-200"
                : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
            }`}
          >
            {inspectorOpen ? (
              <PanelRightClose className="h-3.5 w-3.5" />
            ) : (
              <PanelRightOpen className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">Inspector</span>
          </button>
        </div>
      </header>

      {/* ── MAIN BODY: RESPONSIVE VIEWPORT STAGE + STATE INSPECTOR ──────────── */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Stage Canvas */}
        <div
          ref={stageRef}
          className="relative flex flex-1 flex-col items-center justify-start overflow-auto p-5"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        >
          {/* Live Device Metadata Strip */}
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2 text-[11px]">
            <span className="font-bold text-white">{device.label}</span>
            <span className="text-slate-500">•</span>
            <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-slate-200">
              {viewport.width} × {viewport.height}px
            </span>
            <span
              className="rounded px-2 py-0.5 font-bold text-white"
              style={{ backgroundColor: bp.color }}
            >
              {bp.code} ({bp.label})
            </span>
            <span className="hidden text-slate-400 lg:inline">— {device.note}</span>
          </div>

          {/* Scaled Frame Container (preserves exact layout space so scrollbars work cleanly) */}
          <div
            style={{
              width: viewport.width * scale,
              height: viewport.height * scale,
            }}
            className="relative shrink-0 transition-all duration-300"
          >
            <div
              style={{
                width: viewport.width,
                height: viewport.height,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
              }}
              className={`overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)] transition-all duration-300 ${
                isFramedHandheld
                  ? "rounded-[2.25rem] border-[8px] border-[#252B31] ring-1 ring-white/15"
                  : "rounded-xl border border-white/15"
              }`}
            >
              <iframe
                ref={iframeRef}
                src={assetPath("/site")}
                title="Noura Interactive Website Preview"
                style={{ width: viewport.width, height: viewport.height }}
                className="block border-0 bg-[#FFF4E9]"
              />
            </div>
          </div>
        </div>

        {/* Docked Interactive State & Page Inspector */}
        {inspectorOpen && (
          <aside className="flex w-72 shrink-0 flex-col gap-5 overflow-y-auto border-l border-white/10 bg-[#14191D] p-4 xl:w-80">
            {/* 4-Question Quick Inspector (from Reference) */}
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>4 Visitor Questions (Home)</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: "hero", label: "Q1: What is it?" },
                  { id: "walkthrough", label: "Q2: How it works" },
                  { id: "trust", label: "Q3: Why trust?" },
                  { id: "download", label: "Q4: Download" },
                ].map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => jumpToQuestion(q.id)}
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-2 text-left text-[11px] font-semibold text-slate-200 transition hover:border-amber-400/50 hover:bg-amber-500/15 hover:text-amber-200"
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Page Navigation */}
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Layers className="h-3.5 w-3.5 text-amber-400" />
                <span>Website Sitemap (5 Pages)</span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {PAGES.map((p) => {
                  const active = siteState.page === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        setSiteState((prev) => ({
                          ...prev,
                          page: p.id,
                          forcedState: "default",
                        }))
                      }
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? "border-amber-500/60 bg-amber-500/15 text-amber-200"
                          : "border-white/5 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07] hover:text-white"
                      }`}
                    >
                      <span>{p.label}</span>
                      <span className="font-persian text-[11px] text-slate-400">{p.faLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Theme & Fidelity Controls */}
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Eye className="h-3.5 w-3.5 text-teal-400" />
                <span>Theme & Wireframe Fidelity</span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setSiteState((prev) => ({ ...prev, theme: "light" as ThemeMode }))
                  }
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition ${
                    siteState.theme === "light"
                      ? "border-amber-400/60 bg-amber-500/15 text-amber-200"
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]"
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSiteState((prev) => ({ ...prev, theme: "dark" as ThemeMode }))
                  }
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition ${
                    siteState.theme === "dark"
                      ? "border-teal-400/60 bg-teal-500/20 text-teal-200"
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]"
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  <span>Dark</span>
                </button>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setSiteState((prev) => ({ ...prev, fidelity: "crafted" as FidelityMode }))
                  }
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition ${
                    siteState.fidelity === "crafted"
                      ? "border-white/30 bg-white/15 text-white"
                      : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Crafted</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSiteState((prev) => ({ ...prev, fidelity: "blueprint" as FidelityMode }))
                  }
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition ${
                    siteState.fidelity === "blueprint"
                      ? "border-sky-400/60 bg-sky-500/20 text-sky-200"
                      : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
                  }`}
                >
                  <Grid className="h-3.5 w-3.5" />
                  <span>Lo-Fi Grid</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSiteState((prev) => ({
                    ...prev,
                    showAnnotations: !prev.showAnnotations,
                  }))
                }
                className={`mt-2 flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  siteState.showAnnotations
                    ? "border-indigo-400/60 bg-indigo-500/20 text-indigo-200"
                    : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  UX Rationale Pins (EN)
                </span>
                <span className="text-[10px] font-bold uppercase">
                  {siteState.showAnnotations ? "ON" : "OFF"}
                </span>
              </button>
            </div>

            {/* Interactive UI State Inspector */}
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Sliders className="h-3.5 w-3.5 text-indigo-400" />
                <span>Inspect Interface States</span>
              </div>
              <div className="space-y-1.5">
                {FORCED_STATES.map((st) => {
                  const active = siteState.forcedState === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => applyForcedState(st)}
                      className={`flex w-full flex-col rounded-xl border px-3 py-2 text-left transition ${
                        active
                          ? "border-teal-400/60 bg-teal-500/15 text-white"
                          : "border-white/5 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
                      }`}
                    >
                      <span className="text-xs font-semibold">{st.label}</span>
                      <span className="mt-0.5 text-[10.5px] text-slate-400">{st.hint}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Palette & Asset Integrity Note */}
            <div className="mt-auto rounded-xl border border-white/10 bg-black/30 p-3 text-[11px] leading-relaxed text-slate-400">
              <div className="font-bold text-slate-200">Brand Identity Tokens Active</div>
              <div className="mt-2 flex items-center gap-1.5">
                <span className="h-4 w-4 rounded-full border border-white/20 bg-[#FFF4E9]" title="Cream #FFF4E9" />
                <span className="h-4 w-4 rounded-full bg-[#FF8F00]" title="Amber #FF8F00" />
                <span className="h-4 w-4 rounded-full bg-[#0D424D]" title="Deep Teal #0D424D" />
                <span className="h-4 w-4 rounded-full bg-[#C51E3A]" title="Protein Pomegranate" />
                <span className="h-4 w-4 rounded-full bg-[#FFD700]" title="Carb Saffron" />
                <span className="h-4 w-4 rounded-full bg-[#1B7FA8]" title="Fat Firoozeh" />
                <span className="h-4 w-4 rounded-full bg-[#5E7C4C]" title="Activity Sage" />
              </div>
              <p className="mt-2">
                Uses real <strong>Darbareh Pro FaNum</strong> font, <strong>NouraLogo.svg</strong>,
                and real Persian meal illustrations. Zero mascots.
              </p>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
