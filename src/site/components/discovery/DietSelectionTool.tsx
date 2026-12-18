"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarRange,
  Check,
  CheckCircle2,
  ChevronLeft,
  MinusCircle,
  RotateCcw,
  Stethoscope,
} from "lucide-react";
import { DIET_PLANS, DietPlanItem } from "../../../data/nouraData";
import { faNum } from "../../../lib/format";

export const DIET_STORAGE_KEY = "cy-diet-v1";
export const DIET_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

export interface ActiveDietState {
  id: string;
  startedAt: number;
  daysLeft: number;
}

/**
 * Reads the persisted 30-day active diet choice (`cy-diet-v1`) on the client.
 * Returns null if none is stored, malformed, or older than 30 days.
 */
export function readActiveDiet(): ActiveDietState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DIET_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { id?: unknown; startedAt?: unknown };
    if (typeof parsed.id !== "string" || typeof parsed.startedAt !== "number") {
      return null;
    }
    const exists = DIET_PLANS.some((d) => d.id === parsed.id);
    if (!exists) return null;
    const elapsed = Math.max(0, Date.now() - parsed.startedAt);
    if (elapsed >= DIET_DURATION_MS) return null;
    const daysLeft = Math.max(1, Math.ceil((DIET_DURATION_MS - elapsed) / (24 * 60 * 60 * 1000)));
    return {
      id: parsed.id,
      startedAt: parsed.startedAt,
      daysLeft,
    };
  } catch {
    return null;
  }
}

/**
 * Persists or clears the 30-day active diet selection in `localStorage["cy-diet-v1"]`.
 */
export function saveActiveDiet(id: string | null): ActiveDietState | null {
  if (typeof window === "undefined") return null;
  try {
    if (!id) {
      window.localStorage.removeItem(DIET_STORAGE_KEY);
      return null;
    }
    const payload = { id, startedAt: Date.now() };
    window.localStorage.setItem(DIET_STORAGE_KEY, JSON.stringify(payload));
    return { id, startedAt: payload.startedAt, daysLeft: 30 };
  } catch {
    return null;
  }
}

type FocusFilterId = "all" | "general" | "heart-brain" | "weight-glucose" | "plant";

const FOCUS_FILTERS: { id: FocusFilterId; labelFa: string; matchIds: string[] }[] = [
  { id: "all", labelFa: "همه (۹ الگو)", matchIds: DIET_PLANS.map((d) => d.id) },
  { id: "general", labelFa: "سلامت عمومی", matchIds: ["who", "myplate"] },
  { id: "heart-brain", labelFa: "قلب و مغز", matchIds: ["dash", "med", "mind"] },
  { id: "weight-glucose", labelFa: "وزن و قند خون", matchIds: ["highprotein", "lowcarb"] },
  { id: "plant", labelFa: "گیاه‌محور", matchIds: ["veg", "vegan"] },
];

interface DietSelectionToolProps {
  selectedDietId: string | null;
  activeDiet: ActiveDietState | null;
  onOpenDiet: (id: string) => void;
  onBackToList: () => void;
  onBackToDiscovery: () => void;
  onChooseDiet: (id: string | null) => void;
}

/**
 * Full interactive Diet Selection experience (`انتخاب رژیم غذایی`) grounded in
 * Nora mobile app's `diets.dart`, `diet_page.dart`, and `diets.json`.
 */
export const DietSelectionTool: React.FC<DietSelectionToolProps> = ({
  selectedDietId,
  activeDiet,
  onOpenDiet,
  onBackToList,
  onBackToDiscovery,
  onChooseDiet,
}) => {
  const [focusFilter, setFocusFilter] = useState<FocusFilterId>("all");
  const [justSelectedId, setJustSelectedId] = useState<string | null>(null);

  const selectedDiet: DietPlanItem | null = useMemo(
    () => (selectedDietId ? DIET_PLANS.find((d) => d.id === selectedDietId) ?? null : null),
    [selectedDietId]
  );

  const activeDietPlan: DietPlanItem | null = useMemo(
    () => (activeDiet ? DIET_PLANS.find((d) => d.id === activeDiet.id) ?? null : null),
    [activeDiet]
  );

  const filteredDiets = useMemo(() => {
    const activeFilter = FOCUS_FILTERS.find((f) => f.id === focusFilter) ?? FOCUS_FILTERS[0];
    const allow = new Set(activeFilter.matchIds);
    return DIET_PLANS.filter((d) => allow.has(d.id));
  }, [focusFilter]);

  const handleSelectDiet = (id: string) => {
    onChooseDiet(id);
    setJustSelectedId(id);
  };

  if (selectedDiet) {
    const isActive = activeDiet?.id === selectedDiet.id;
    const ruleSections: {
      key: string;
      titleFa: string;
      items: string[];
      accent: string;
      tint: string;
      Icon: React.ComponentType<{ className?: string }>;
    }[] = [
      {
        key: "daily",
        titleFa: "هر روز",
        items: selectedDiet.daily,
        accent: "#0D424D",
        tint: "rgba(13, 66, 77, 0.08)",
        Icon: CheckCircle2,
      },
      {
        key: "weekly",
        titleFa: "در طول هفته",
        items: selectedDiet.weekly,
        accent: "#FE8B03",
        tint: "rgba(254, 139, 3, 0.10)",
        Icon: CalendarRange,
      },
      {
        key: "limit",
        titleFa: "کاهش دهید",
        items: selectedDiet.limit,
        accent: "#B9382C",
        tint: "rgba(185, 56, 44, 0.08)",
        Icon: MinusCircle,
      },
    ];

    return (
      <div className="noura-tab-panel-enter space-y-6" data-diet-view="detail">
        {/* Top Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToList}
              data-discovery-back="diet-list"
              className="inline-flex items-center gap-2 rounded-full border px-4 py-2 font-persian text-xs font-extrabold text-ink-1 transition-colors hover:border-[#0D424D]/40 hover:bg-white sm:text-sm"
              style={{
                background: "var(--surface-page)",
                borderColor: "var(--hairline-strong)",
              }}
            >
              <ArrowRight className="h-4 w-4 text-[#0D424D]" />
              <span>بازگشت به فهرست رژیم‌ها</span>
            </button>

            <button
              type="button"
              onClick={onBackToDiscovery}
              data-discovery-back="landing"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-persian text-xs font-bold text-ink-3 transition-colors hover:text-ink-1"
            >
              <span>بازگشت به کشف</span>
            </button>
          </div>

          <span
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-persian text-xs font-extrabold"
            style={{
              background: `${selectedDiet.accentColor}14`,
              borderColor: `${selectedDiet.accentColor}38`,
              color: selectedDiet.accentColor,
            }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: selectedDiet.accentColor }}
            />
            {selectedDiet.focusFa}
          </span>
        </div>

        {/* Main Detail Sheet */}
        <div
          className="overflow-hidden rounded-[1.75rem] border p-5 sm:p-8"
          style={{
            background: "var(--surface-page)",
            borderColor: "var(--hairline-strong)",
          }}
        >
          {/* Diet Title & Tagline */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--hairline)" }}>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="inline-block h-3.5 w-3.5 shrink-0 rounded-full"
                  style={{ background: selectedDiet.accentColor }}
                />
                <h3 className="font-persian text-2xl font-black text-ink-1 sm:text-3xl">
                  {selectedDiet.nameFa}
                </h3>
                {isActive && activeDiet && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#0D424D]/10 px-3 py-1 font-persian text-xs font-extrabold text-[#0D424D]">
                    <Check className="h-3.5 w-3.5" />
                    <span>برنامه‌ی فعلی ({faNum(activeDiet.daysLeft)} روز باقی‌مانده)</span>
                  </span>
                )}
              </div>
              <p className="font-persian text-sm font-semibold leading-relaxed text-ink-2 sm:text-base">
                {selectedDiet.tagline}
              </p>
            </div>
          </div>

          {/* Inset Macros & Best For Summary (matching Flutter diet_page.dart) */}
          <div
            className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border p-4 sm:grid-cols-2 sm:p-5"
            style={{
              background: "var(--surface-card, #FFF8F0)",
              borderColor: "var(--hairline)",
            }}
          >
            <div className="space-y-1">
              <span className="block font-persian text-xs font-extrabold text-ink-3">
                ترکیب درشت‌مغذی‌ها
              </span>
              <p className="font-persian text-sm font-bold leading-relaxed text-ink-1">
                {selectedDiet.macrosFa}
              </p>
            </div>
            <div className="space-y-1">
              <span className="block font-persian text-xs font-extrabold text-ink-3">
                مناسب برای
              </span>
              <p className="font-persian text-sm font-bold leading-relaxed text-ink-1">
                {selectedDiet.bestForFa}
              </p>
            </div>
          </div>

          {/* Scientific Source Citation */}
          <div className="mt-4 flex items-start gap-2.5 px-1 font-persian text-xs font-semibold leading-relaxed text-ink-3 sm:text-[13px]">
            <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#0D424D]" />
            <span>منبع: {selectedDiet.sourceFa}</span>
          </div>

          {/* Three Structured Guidelines: هر روز / در طول هفته / کاهش دهید */}
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {ruleSections.map(({ key, titleFa, items, accent, tint, Icon }) => (
              <div
                key={key}
                className="flex flex-col rounded-2xl border p-4 sm:p-5"
                style={{
                  background: "#FFFDF9",
                  borderColor: "var(--hairline)",
                }}
              >
                <div className="mb-3 flex items-center gap-2">
                  <span
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl"
                    style={{ background: tint, color: accent }}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <h4 className="font-persian text-sm font-black text-ink-1 sm:text-base">
                    {titleFa}
                  </h4>
                </div>
                <ul className="space-y-2.5">
                  {items.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 font-persian text-xs font-semibold leading-relaxed text-ink-2 sm:text-[13px]"
                    >
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ background: accent }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Medical Caution (only when present in diets.json) */}
          {selectedDiet.cautionFa && (
            <div
              className="mt-5 flex items-start gap-3 rounded-2xl border p-4"
              style={{
                background: "rgba(254, 139, 3, 0.08)",
                borderColor: "rgba(254, 139, 3, 0.28)",
              }}
              data-diet-caution="true"
            >
              <Stethoscope className="mt-0.5 h-5 w-5 shrink-0 text-[#C76A1A]" />
              <div className="space-y-0.5">
                <span className="block font-persian text-xs font-black text-[#9A4E0B]">
                  نکته‌ی احتیاطی پزشکی
                </span>
                <p className="font-persian text-xs font-bold leading-relaxed text-ink-1 sm:text-[13px]">
                  {selectedDiet.cautionFa}
                </p>
              </div>
            </div>
          )}

          {/* General Medical Disclaimer (verbatim from diet_page.dart) */}
          <p className="mt-4 font-persian text-xs font-medium leading-relaxed text-ink-3">
            این برنامه‌ها عمومی هستند و جایگزین برنامه‌ی تنظیم‌شده توسط پزشک یا متخصص تغذیه نیستند.
          </p>

          {/* Selection Action Bar */}
          <div
            className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-5"
            style={{ borderColor: "var(--hairline)" }}
          >
            {isActive && activeDiet ? (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-persian text-sm font-black text-white"
                    style={{ background: "#0D424D" }}
                    data-diet-active-status="true"
                  >
                    <Check className="h-4 w-4" />
                    <span>این برنامه‌ی فعلی شماست</span>
                  </span>
                  <span className="font-persian text-xs font-bold text-ink-2">
                    یادآوری ۳۰ روزه فعال است ({faNum(activeDiet.daysLeft)} روز باقی‌مانده)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onChooseDiet(null);
                    setJustSelectedId(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-persian text-xs font-extrabold text-ink-2 transition-colors hover:border-[#B9382C]/40 hover:text-[#B9382C]"
                  style={{ borderColor: "var(--hairline-strong)" }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>لغو انتخاب برنامه</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleSelectDiet(selectedDiet.id)}
                  data-diet-choose-btn={selectedDiet.id}
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-persian text-sm font-black text-white transition-transform hover:-translate-y-0.5 active:translate-y-0"
                  style={{ background: "#FE8B03" }}
                >
                  <Check className="h-4 w-4" />
                  <span>انتخاب این برنامه</span>
                </button>
                <span className="font-persian text-xs font-semibold text-ink-3">
                  {justSelectedId === selectedDiet.id
                    ? "برنامه ذخیره شد"
                    : "پس از انتخاب، این الگو به مدت ۳۰ روز در مرورگر شما فعال می‌ماند."}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="noura-tab-panel-enter space-y-6" data-diet-view="list">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToDiscovery}
            data-discovery-back="landing"
            className="inline-flex items-center gap-2 rounded-full border px-4 py-2 font-persian text-xs font-extrabold text-ink-1 transition-colors hover:border-[#0D424D]/40 hover:bg-white sm:text-sm"
            style={{
              background: "var(--surface-page)",
              borderColor: "var(--hairline-strong)",
            }}
          >
            <ArrowRight className="h-4 w-4 text-[#0D424D]" />
            <span>بازگشت به کشف</span>
          </button>
          <span className="font-persian text-xs font-bold text-ink-3">
            بخش اول از کشف
          </span>
        </div>

        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 font-persian text-xs font-extrabold text-[#0D424D]"
          style={{
            background: "rgba(13, 66, 77, 0.07)",
            borderColor: "rgba(13, 66, 77, 0.18)",
          }}
        >
          {faNum(DIET_PLANS.length)} الگوی غذایی علمی
        </span>
      </div>

      {/* Main Title & Real App Intro Copy */}
      <div className="space-y-2">
        <h3 className="font-persian text-2xl font-black text-ink-1 sm:text-3xl">
          انتخاب رژیم غذایی
        </h3>
        <p className="max-w-3xl font-persian text-sm font-semibold leading-relaxed text-ink-2 sm:text-base">
          یک برنامه انتخاب کنید؛ این برنامه به مدت یک ماه فعال می‌ماند و در صفحه‌ی اصلی یادآوری می‌شود. پس از یک ماه می‌توانید آن را ادامه دهید یا تغییر دهید.
        </p>
      </div>

      {/* Active Diet Status Banner (when user already selected one) */}
      {activeDiet && activeDietPlan && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 sm:px-5"
          style={{
            background: "rgba(13, 66, 77, 0.06)",
            borderColor: "rgba(13, 66, 77, 0.22)",
          }}
          data-active-diet-banner={activeDietPlan.id}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="h-3 w-3 rounded-full"
              style={{ background: activeDietPlan.accentColor }}
            />
            <span className="font-persian text-sm font-black text-[#0D424D]">
              برنامه‌ی فعلی شما: {activeDietPlan.nameFa}
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 font-persian text-xs font-extrabold text-[#0D424D]">
              {faNum(activeDiet.daysLeft)} روز باقی‌مانده از ۳۰ روز
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenDiet(activeDietPlan.id)}
              className="rounded-full bg-[#0D424D] px-3.5 py-1.5 font-persian text-xs font-extrabold text-white transition-opacity hover:opacity-90"
            >
              مشاهده جزئیات
            </button>
            <button
              type="button"
              onClick={() => onChooseDiet(null)}
              className="rounded-full px-3 py-1.5 font-persian text-xs font-bold text-ink-3 transition-colors hover:text-[#B9382C]"
            >
              لغو
            </button>
          </div>
        </div>
      )}

      {/* Focus Filter Bar */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="فیلتر الگوهای غذایی"
      >
        {FOCUS_FILTERS.map((f) => {
          const isSelected = focusFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFocusFilter(f.id)}
              data-diet-filter={f.id}
              className="rounded-full border px-3.5 py-1.5 font-persian text-xs font-extrabold transition-colors sm:text-[13px]"
              style={{
                background: isSelected ? "#0D424D" : "var(--surface-page)",
                borderColor: isSelected ? "#0D424D" : "var(--hairline-strong)",
                color: isSelected ? "#FFFFFF" : "var(--ink-2)",
              }}
            >
              {f.labelFa}
            </button>
          );
        })}
      </div>

      {/* 9-Diet Catalog Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredDiets.map((diet) => {
          const isCurrent = activeDiet?.id === diet.id;
          return (
            <button
              key={diet.id}
              type="button"
              onClick={() => onOpenDiet(diet.id)}
              data-diet-card={diet.id}
              className="group flex flex-col justify-between rounded-[1.5rem] border p-5 text-right transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D424D]/40"
              style={{
                background: "var(--surface-page)",
                borderColor: isCurrent ? "#0D424D" : "var(--hairline-strong)",
              }}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ background: diet.accentColor }}
                    />
                    <span
                      className="rounded-full px-2.5 py-0.5 font-persian text-[11px] font-extrabold"
                      style={{
                        background: `${diet.accentColor}16`,
                        color: diet.accentColor,
                      }}
                    >
                      {diet.focusFa}
                    </span>
                  </div>

                  {isCurrent && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#0D424D]/10 px-2.5 py-0.5 font-persian text-[11px] font-black text-[#0D424D]">
                      <Check className="h-3 w-3" />
                      <span>برنامه‌ی فعلی</span>
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <h4 className="font-persian text-lg font-black text-ink-1 transition-colors group-hover:text-[#0D424D]">
                    {diet.nameFa}
                  </h4>
                  <p className="font-persian text-xs font-semibold leading-relaxed text-ink-2 sm:text-[13px]">
                    {diet.tagline}
                  </p>
                </div>
              </div>

              <div
                className="mt-4 flex items-center justify-between border-t pt-3"
                style={{ borderColor: "var(--hairline)" }}
              >
                <span className="font-persian text-xs font-extrabold text-[#0D424D]">
                  بررسی جزئیات و انتخاب
                </span>
                <ChevronLeft className="h-4 w-4 text-ink-3 transition-transform group-hover:-translate-x-0.5 group-hover:text-[#0D424D]" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
