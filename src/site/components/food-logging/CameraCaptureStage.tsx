"use client";
import { assetPath } from "../../../lib/assetPath";

import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  Edit3,
  Image as ImageIcon,
  RefreshCw,
  RotateCcw,
  Sparkles,
  X,
  Zap,
  ZapOff,
} from "lucide-react";
import { BorderGlow } from "../../../components/reactbits/BorderGlow";
import { ClickSpark } from "../../../components/reactbits/ClickSpark";
import { faNum } from "../../../lib/format";
import {
  FOOD_CATALOG,
  FoodCatalogItem,
  MEAL_LABELS,
  MEAL_ORDER,
  MealSlot,
  recomputeFoodTotals,
} from "./foodData";
import { UnitQuantityPicker } from "./UnitQuantityPicker";

interface CameraCaptureStageProps {
  onAddToDiary: (payload: {
    meal: MealSlot;
    food: FoodCatalogItem;
    unitFa: string;
    count: number;
    grams: number;
    sourceMethod: "photo";
  }) => void;
}

type StageStep = "viewfinder" | "review" | "scanning" | "gate" | "adjust";
type FlashMode = "off" | "auto" | "on";

const ZOOM_LEVELS: { label: string; value: number }[] = [
  { label: "۰٫۵×", value: 0.88 },
  { label: "۱×", value: 1 },
  { label: "۲×", value: 1.32 },
];

export const CameraCaptureStage: React.FC<CameraCaptureStageProps> = ({
  onAddToDiary,
}) => {
  const [step, setStep] = useState<StageStep>("viewfinder");
  const [flash, setFlash] = useState<FlashMode>("auto");
  const [zoomIdx, setZoomIdx] = useState(1);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [focusPulse, setFocusPulse] = useState(false);

  // Live camera state — NEVER requested on initial page load
  const [liveCameraActive, setLiveCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const liveVideoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Captured/uploaded image state
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);
  const [isUploadedImage, setIsUploadedImage] = useState(false);

  // Post-capture food recognition & food-specific unit state
  const [foodIdx, setFoodIdx] = useState(4); // کباب کوبیده (matches plated lunch preview)
  const selectedFood = FOOD_CATALOG[foodIdx];
  const [unitFa, setUnitFa] = useState(selectedFood.units[0].unitFa);
  const [count, setCount] = useState(selectedFood.units[0].quickCounts[0] ?? 1);
  const [grams, setGrams] = useState(
    Math.round((selectedFood.units[0].quickCounts[0] ?? 1) * selectedFood.units[0].gramsPerUnit)
  );
  const [manualGrams, setManualGrams] = useState<number | null>(null);
  const [mealSlot, setMealSlot] = useState<MealSlot>("lunch");
  const [savedToast, setSavedToast] = useState(false);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopLiveCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setLiveCameraActive(false);
  };

  const handleToggleLiveCamera = async () => {
    if (liveCameraActive) {
      stopLiveCamera();
      return;
    }
    setCameraError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraError(
        "دوربین زنده در این مرورگر در دسترس نیست؛ می‌توانید از دکمه گالری یا شاتر پیش‌نمایش استفاده کنید."
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode },
        audio: false,
      });
      streamRef.current = stream;
      setLiveCameraActive(true);
      window.requestAnimationFrame(() => {
        if (liveVideoRef.current) {
          liveVideoRef.current.srcObject = stream;
        }
      });
    } catch {
      setCameraError(
        "دسترسی به دوربین تایید نشد؛ می‌توانید عکس غذا را از گالری انتخاب کنید یا با شاتر نمونه ادامه دهید."
      );
    }
  };

  const handleSwitchFacing = async () => {
    const nextFacing = facingMode === "environment" ? "user" : "environment";
    setFacingMode(nextFacing);
    if (liveCameraActive) {
      stopLiveCamera();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: nextFacing },
          audio: false,
        });
        streamRef.current = stream;
        setLiveCameraActive(true);
        window.requestAnimationFrame(() => {
          if (liveVideoRef.current) {
            liveVideoRef.current.srcObject = stream;
          }
        });
      } catch {
        setCameraError("تغییر دوربین در این دستگاه پشتیبانی نشد.");
      }
    }
  };

  const handleShutterCapture = () => {
    if (liveCameraActive && liveVideoRef.current) {
      const video = liveVideoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 800;
      canvas.height = video.videoHeight || 600;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        setCapturedUrl(canvas.toDataURL("image/jpeg", 0.85));
        setIsUploadedImage(false);
        stopLiveCamera();
        setStep("review");
        return;
      }
    }
    // Interactive viewfinder capture using the staged plated meal preview
    setCapturedUrl(assetPath("/meals/lunch.png"));
    setIsUploadedImage(false);
    setStep("review");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        stopLiveCamera();
        setCapturedUrl(reader.result);
        setIsUploadedImage(true);
        setCameraError(null);
        setStep("review");
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleStartAnalysis = () => {
    setStep("scanning");
    setSavedToast(false);
    window.setTimeout(() => {
      setStep("gate");
    }, 820);
  };

  const handleSelectFood = (idx: number) => {
    const nextFood = FOOD_CATALOG[idx];
    const u = nextFood.units[0];
    const c = u.quickCounts[0] ?? 1;
    setFoodIdx(idx);
    setUnitFa(u.unitFa);
    setCount(c);
    setGrams(Math.round(c * u.gramsPerUnit));
    setManualGrams(null);
    setMealSlot(nextFood.defaultMeal);
    setSavedToast(false);
  };

  const handleResetToViewfinder = () => {
    setCapturedUrl(null);
    setIsUploadedImage(false);
    setSavedToast(false);
    setStep("viewfinder");
  };

  const liveTotals = recomputeFoodTotals(selectedFood.per100g, grams);

  return (
    <div className="w-full">
      {/* ── VIEWFINDER MODE: IPHONE-INSPIRED SMARTPHONE CAMERA FRAME ────────── */}
      {step === "viewfinder" && (
        <div className="flex justify-center">
          <BorderGlow className="w-full max-w-[312px] rounded-[3rem] sm:max-w-[336px]">
            <div
              className="relative flex flex-col overflow-hidden rounded-[3rem] border-[6px] border-[#2C2825] bg-[#141210] text-[#FFF9F2] shadow-[0_28px_72px_-20px_rgba(29,26,24,0.5)]"
            >
              {/* Smartphone Top Bezel & Dynamic Island */}
              <div className="relative z-20 flex items-center justify-between px-5 pb-2 pt-3">
                <button
                  type="button"
                  onClick={() =>
                    setFlash((f) =>
                      f === "auto" ? "on" : f === "on" ? "off" : "auto"
                    )
                  }
                  aria-label="تنظیم فلاش دوربین"
                  title={
                    flash === "auto"
                      ? "فلاش خودکار"
                      : flash === "on"
                      ? "فلاش روشن"
                      : "فلاش خاموش"
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/8 text-white/90 transition hover:border-[#FE8B03]/70"
                >
                  {flash === "off" ? (
                    <ZapOff className="h-3.5 w-3.5 text-white/60" />
                  ) : (
                    <Zap
                      className={`h-3.5 w-3.5 ${
                        flash === "on" ? "text-[#FE8B03]" : "text-amber-300"
                      }`}
                    />
                  )}
                </button>

                {/* Dynamic Island Notch */}
                <div
                  aria-hidden="true"
                  className="flex h-5 w-24 items-center justify-end rounded-full bg-black px-2 ring-1 ring-white/10"
                >
                  <span className="h-2 w-2 rounded-full bg-[#1C2A30] ring-1 ring-white/15" />
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleSwitchFacing}
                    aria-label="تغییر دوربین جلو و پشت"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/8 text-white/85 transition hover:border-[#FE8B03]/70"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                  {liveCameraActive && (
                    <button
                      type="button"
                      onClick={stopLiveCamera}
                      aria-label="بستن دوربین زنده"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/8 text-white/85 transition hover:border-red-400"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Portrait Camera Viewfinder */}
              <div
                onClick={() => {
                  setFocusPulse(true);
                  window.setTimeout(() => setFocusPulse(false), 500);
                }}
                className="relative flex h-[360px] w-full cursor-crosshair items-center justify-center overflow-hidden bg-[#191614] sm:h-[395px]"
              >
                {/* Live video stream OR Transparent Orange Cloche Lid Opening to Roasted Whole Chicken */}
                {liveCameraActive ? (
                  <video
                    ref={liveVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full object-cover transition-transform duration-300"
                    style={{ transform: `scale(${ZOOM_LEVELS[zoomIdx].value})` }}
                  />
                ) : (
                  <div
                    className="relative flex h-full w-full items-center justify-center transition-transform duration-300"
                    style={{
                      transform: `scale(${ZOOM_LEVELS[zoomIdx].value})`,
                      background:
                        "radial-gradient(circle at 50% 50%, #241F1B 0%, #161311 66%, #0F0D0C 100%)",
                    }}
                  >
                    {/* Transparent Background Animated Serving Cloche -> Roasted Whole Chicken Reveal */}
                    <svg
                      viewBox="0 0 140 140"
                      fill="none"
                      aria-label="کادر تشخیص غذا با باز شدن درپوش و نمایش مرغ بریان"
                      className="h-44 w-44 sm:h-48 sm:w-48"
                    >
                      <defs>
                        <radialGradient id="nouraChickenBody" cx="46%" cy="38%" r="60%">
                          <stop offset="0%" stopColor="#FBBF24" />
                          <stop offset="52%" stopColor="#D97706" />
                          <stop offset="100%" stopColor="#92400E" />
                        </radialGradient>
                        <linearGradient id="nouraChickenWing" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#F59E0B" />
                          <stop offset="100%" stopColor="#B45309" />
                        </linearGradient>
                      </defs>

                      {/* Warm Rising Steam Wisps (fade in while lid is open) */}
                      <g className="noura-roast-steam" stroke="#FE8B03" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.72">
                        <path d="M56 54C54 49 58 46 56 41" />
                        <path d="M70 50C68 45 72 41 70 36" />
                        <path d="M84 54C82 49 86 46 84 41" />
                      </g>

                      {/* Roasted Whole Chicken Revealed on the Platter */}
                      <g className="noura-roast-chicken-reveal">
                        {/* Subtle fresh herb garnish under roast */}
                        <ellipse cx="47" cy="91" rx="7" ry="2.6" fill="#4D7C0F" opacity="0.85" />
                        <ellipse cx="93" cy="91" rx="7" ry="2.6" fill="#4D7C0F" opacity="0.85" />
                        {/* Main golden roasted body */}
                        <path
                          d="M44 90C44 73 56 63 72 63C87 63 98 73 98 87C98 90 95 92 90 92H49C46 92 44 91 44 90Z"
                          fill="url(#nouraChickenBody)"
                          stroke="#7C2D12"
                          strokeWidth="1.2"
                        />
                        {/* Roasted glossy breast highlight */}
                        <path
                          d="M57 70C63 66.5 72 66 79 68.5"
                          stroke="#FEF3C7"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeOpacity="0.6"
                        />
                        {/* Crispy drumstick + bone tip */}
                        <path
                          d="M78 86C84 85 90 80 95 75C97 73 99 75 97 78C93 84 87 89 80 90Z"
                          fill="url(#nouraChickenWing)"
                          stroke="#7C2D12"
                          strokeWidth="1.1"
                        />
                        <path
                          d="M96 76L103 71"
                          stroke="#FEF3C7"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                        <circle cx="104.5" cy="69.5" r="2.2" fill="#FEF3C7" />
                        <circle cx="103" cy="72.5" r="2.1" fill="#FEF3C7" />
                        {/* Subtle wing tuck */}
                        <path
                          d="M52 84C56 78 65 77 71 81C67 86 58 88 52 84Z"
                          fill="url(#nouraChickenWing)"
                          stroke="#7C2D12"
                          strokeWidth="1"
                        />
                      </g>

                      {/* Serving Platter Rim & Base (Nora Orange Outline — stays stationary) */}
                      <path
                        d="M24 92H116"
                        stroke="#FE8B03"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M32 99H108"
                        stroke="#FE8B03"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />

                      {/* Animated Cloche Lid (lifts & tilts open smoothly to reveal the chicken) */}
                      <g className="noura-cloche-lid-open">
                        {/* Top handle knob */}
                        <circle
                          cx="70"
                          cy="45"
                          r="4.5"
                          stroke="#FE8B03"
                          strokeWidth="2.2"
                        />
                        {/* Cloche dome */}
                        <path
                          d="M31 92C31 68.5 48.5 50.5 70 50.5C91.5 50.5 109 68.5 109 92"
                          stroke="#FE8B03"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          fill="#191614"
                          fillOpacity="0.82"
                        />
                        {/* Subtle inner dome gleam */}
                        <path
                          d="M45 74C50 65.5 58.5 60.5 68 59.5"
                          stroke="#FE8B03"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeOpacity="0.65"
                        />
                      </g>
                    </svg>
                  </div>
                )}

                {/* Subtle Lens Vignette */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 50%, transparent 48%, rgba(12,10,9,0.52) 100%)",
                  }}
                />

                {/* Four Nora Orange Corner Framing Brackets */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute h-52 w-52 transition-transform duration-300 sm:h-56 sm:w-56 ${
                    focusPulse ? "scale-95" : "scale-100"
                  }`}
                >
                  <span className="absolute right-0 top-0 h-7 w-7 rounded-tr-xl border-r-[3px] border-t-[3px] border-[#FE8B03]" />
                  <span className="absolute left-0 top-0 h-7 w-7 rounded-tl-xl border-l-[3px] border-t-[3px] border-[#FE8B03]" />
                  <span className="absolute bottom-0 right-0 h-7 w-7 rounded-br-xl border-b-[3px] border-r-[3px] border-[#FE8B03]" />
                  <span className="absolute bottom-0 left-0 h-7 w-7 rounded-bl-xl border-b-[3px] border-l-[3px] border-[#FE8B03]" />
                </div>

                {/* Zoom Controls (0.5x, 1x, 2x) */}
                <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-black/55 p-1 backdrop-blur-md">
                  {ZOOM_LEVELS.map((z, idx) => (
                    <button
                      key={z.label}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setZoomIdx(idx);
                      }}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-black transition ${
                        zoomIdx === idx
                          ? "bg-[#FE8B03] text-[#1D1A18]"
                          : "text-white/80 hover:text-white"
                      }`}
                    >
                      {z.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Camera Permission Denial / Fallback Message */}
              {cameraError && (
                <div className="border-t border-[#FE8B03]/30 bg-[#FE8B03]/12 px-4 py-2 text-center text-[11px] font-bold text-[#FFD8A8]">
                  {cameraError}
                </div>
              )}

              {/* Smartphone Bottom Circular Control Bar */}
              <div className="flex flex-col items-center border-t border-white/10 bg-[#110F0E] px-5 pb-3 pt-4">
                <div className="flex w-full items-center justify-between">
                  {/* Gallery Upload */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="انتخاب عکس از گالری"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:border-[#FE8B03]"
                  >
                    <ImageIcon className="h-4 w-4 text-[#FE8B03]" />
                  </button>

                  {/* Prominent Smartphone Shutter Button */}
                  <button
                    type="button"
                    onClick={handleShutterCapture}
                    aria-label="ثبت عکس غذا"
                    className="group relative flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-white bg-white/10 p-1 transition active:scale-95"
                  >
                    <span className="h-full w-full rounded-full bg-[#FE8B03] transition group-hover:scale-95" />
                  </button>

                  {/* Live Camera Permission Trigger */}
                  <button
                    type="button"
                    onClick={handleToggleLiveCamera}
                    aria-label={liveCameraActive ? "توقف دوربین زنده" : "فعال‌سازی دوربین زنده"}
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition ${
                      liveCameraActive
                        ? "border-[#FE8B03] bg-[#FE8B03] text-[#1D1A18]"
                        : "border-white/20 bg-white/10 text-white hover:border-[#FE8B03]"
                    }`}
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                </div>

                {/* Subtle Labels Under Circular Controls */}
                <div className="mt-2 flex w-full items-center justify-between px-1 text-[10px] font-bold text-white/65">
                  <span>گالری</span>
                  <span>{liveCameraActive ? "دوربین فعال" : "دوربین زنده"}</span>
                </div>

                {/* iPhone Home Indicator Pill */}
                <span
                  aria-hidden="true"
                  className="mt-3 h-1 w-28 rounded-full bg-white/25"
                />
              </div>
            </div>
          </BorderGlow>
        </div>
      )}

      {/* ── POST-CAPTURE / UPLOADED IMAGE REVIEW, SCAN & FOOD-SPECIFIC ADJUSTMENT ── */}
      {step !== "viewfinder" && (
        <BorderGlow className="rounded-[2.25rem]">
          <div
            className="overflow-hidden rounded-[2.25rem] border bg-[var(--surface-card-solid)] p-5 text-ink-1 sm:p-7"
            style={{ borderColor: "var(--hairline-strong)" }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4" style={{ borderColor: "var(--hairline)" }}>
              <div className="flex items-center gap-2 text-xs font-extrabold text-teal-brand">
                <Sparkles className="h-4 w-4 text-[#FE8B03]" />
                <span>
                  {step === "review"
                    ? "بررسی تصویر ثبت‌شده"
                    : step === "scanning"
                    ? "در حال تحلیل و تطبیق با جدول غذایی نورا..."
                    : step === "gate"
                    ? "نتیجه‌ی تشخیص (پیش‌نمایش تعاملی)"
                    : "تنظیم واحد خانگی و ثبت در دفترچه"}
                </span>
              </div>

              <button
                type="button"
                onClick={handleResetToViewfinder}
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold text-ink-2 transition hover:border-[#FE8B03]"
                style={{ borderColor: "var(--hairline-strong)" }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>بازگشت به دوربین</span>
              </button>
            </div>

            {/* Captured Image Preview + Analysis Status */}
            <div className="mt-5 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
              <div
                className="relative flex h-44 items-center justify-center overflow-hidden rounded-2xl border p-3 sm:col-span-5"
                style={{
                  background: "var(--surface-inset)",
                  borderColor: "var(--hairline)",
                }}
              >
                {step === "scanning" && (
                  <div
                    aria-hidden="true"
                    className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r from-transparent via-[#FE8B03] to-transparent"
                  />
                )}
                {capturedUrl && (
                  <img
                    src={capturedUrl}
                    alt="تصویر ثبت‌شده‌ی غذا"
                    className={`max-h-full max-w-full rounded-xl object-contain transition-all duration-300 ${
                      step === "scanning" ? "scale-95 opacity-60 blur-[2px]" : "scale-100 opacity-100"
                    }`}
                  />
                )}
              </div>

              <div className="space-y-4 sm:col-span-7">
                {step === "review" && (
                  <>
                    <p className="text-xs leading-6 text-ink-2">
                      {isUploadedImage
                        ? "تصویر شما از گالری انتخاب شد. در اپلیکیشن واقعی نورا، این تصویر به سرویس تحلیل غذا ارسال می‌شود؛ در این پیش‌نمایش می‌توانید روند تشخیص و انتخاب واحد را امتحان کنید."
                        : "عکس غذا ثبت شد. برای مشاهده‌ی روند واقعی تشخیص، تایید و انتخاب واحد خانگی ادامه دهید."}
                    </p>
                    <button
                      type="button"
                      onClick={handleStartAnalysis}
                      className="inline-flex items-center gap-2 rounded-full bg-[#FE8B03] px-5 py-2.5 text-xs font-black text-[#1D1A18] transition hover:opacity-95"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>تحلیل غذا (پیش‌نمایش)</span>
                    </button>
                  </>
                )}

                {step === "scanning" && (
                  <div className="space-y-1.5">
                    <div className="text-sm font-black text-amber-brand">
                      شناسایی نوع غذا و تطبیق با جدول بومی...
                    </div>
                    <p className="text-xs leading-6 text-ink-3">
                      فشرده‌سازی تصویر (حداکثر ۱۰۲۴ پیکسل) • بدون ذخیره‌ی عکس خام روی سرور
                    </p>
                  </div>
                )}

                {step === "gate" && (
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs font-bold text-teal-brand">
                        برآورد نمونه: {selectedFood.nameFa}
                      </div>
                      <div className="mt-0.5 text-sm font-black text-ink-1">
                        درست حدس زدم؟
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setStep("adjust")}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0D424D] px-4 py-2 text-xs font-black text-white transition hover:opacity-95"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>آره، درسته</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep("adjust")}
                        className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold text-ink-2 transition hover:border-[#FE8B03]"
                        style={{ borderColor: "var(--hairline-strong)" }}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>تغییر غذا</span>
                      </button>
                    </div>
                  </div>
                )}

                {step === "adjust" && (
                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor="camera-food-select"
                        className="mb-1 block text-[11px] font-bold text-ink-3"
                      >
                        غذای شناسایی‌شده / انتخابی:
                      </label>
                      <select
                        id="camera-food-select"
                        value={foodIdx}
                        onChange={(e) => handleSelectFood(Number(e.target.value))}
                        className="w-full rounded-xl border bg-transparent px-3 py-2 text-xs font-black text-ink-1 outline-none focus:border-[#FE8B03]"
                        style={{ borderColor: "var(--hairline-strong)" }}
                      >
                        {FOOD_CATALOG.map((f, idx) => (
                          <option key={f.id} value={idx} className="text-black">
                            {f.nameFa}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs font-black text-amber-brand">
                      <span>{faNum(liveTotals.kcal)} کالری</span>
                      <span className="text-ink-4">•</span>
                      <span className="text-macro-protein">پ {faNum(liveTotals.protein_g)}گ</span>
                      <span className="text-ink-2">ک {faNum(liveTotals.carb_g)}گ</span>
                      <span className="text-macro-fat">چ {faNum(liveTotals.fat_g)}گ</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Food-Specific Unit Picker & Save to Diary */}
            {step === "adjust" && (
              <div className="mt-5 space-y-4 border-t pt-5" style={{ borderColor: "var(--hairline)" }}>
                <UnitQuantityPicker
                  food={selectedFood}
                  selectedUnitFa={unitFa}
                  count={count}
                  manualGrams={manualGrams}
                  onSelectUnit={(u, defaultCount, g) => {
                    setUnitFa(u);
                    setCount(defaultCount);
                    setGrams(g);
                    setManualGrams(u === "گرم" ? g : null);
                    setSavedToast(false);
                  }}
                  onChangeCount={(c, g) => {
                    setCount(c);
                    setGrams(g);
                    setSavedToast(false);
                  }}
                  onChangeManualGrams={(g) => {
                    setManualGrams(g);
                    setGrams(g);
                    setSavedToast(false);
                  }}
                />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap gap-1.5">
                    {MEAL_ORDER.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => {
                          setMealSlot(slot);
                          setSavedToast(false);
                        }}
                        className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                          mealSlot === slot
                            ? "bg-[#0D424D] text-white"
                            : "bg-ink-1/[0.06] text-ink-2 hover:bg-ink-1/[0.1]"
                        }`}
                      >
                        {MEAL_LABELS[slot]}
                      </button>
                    ))}
                  </div>

                  <ClickSpark sparkColor="#FE8B03" sparkCount={8}>
                    <button
                      type="button"
                      onClick={() => {
                        onAddToDiary({
                          meal: mealSlot,
                          food: selectedFood,
                          unitFa,
                          count: unitFa === "گرم" ? grams : count,
                          grams,
                          sourceMethod: "photo",
                        });
                        setSavedToast(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#FE8B03] px-5 py-2.5 text-xs font-black text-[#1D1A18] transition hover:opacity-95"
                    >
                      <Check className="h-4 w-4" />
                      <span>
                        {savedToast
                          ? `به صفحه‌ی ${MEAL_LABELS[mealSlot]} اضافه شد`
                          : `افزودن به صفحه‌ی ${MEAL_LABELS[mealSlot]}`}
                      </span>
                    </button>
                  </ClickSpark>
                </div>
              </div>
            )}
          </div>
        </BorderGlow>
      )}
    </div>
  );
};
