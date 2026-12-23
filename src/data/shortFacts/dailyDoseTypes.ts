export type DailyDoseCategory =
  | "nutrition"
  | "vitamins"
  | "sleep"
  | "exercise"
  | "womens-health"
  | "hydration-general";

export type FactIllustrationId =
  | "calcium-bone"
  | "vitamin-d-sun"
  | "vitamin-b12"
  | "vitamin-c-citrus"
  | "iron-drop"
  | "magnesium-seed"
  | "potassium-banana"
  | "zinc-shield"
  | "folate-leaf"
  | "omega-fish"
  | "pill-timing"
  | "supplement-note"
  | "milk-sesame"
  | "egg-plate"
  | "fiber-bowl"
  | "avocado-fat"
  | "breakfast-apple"
  | "protein-bowl"
  | "salt-shaker"
  | "digestion-gut"
  | "coffee-moon"
  | "phone-night"
  | "sleep-pillow"
  | "nap-clock"
  | "sun-morning"
  | "walking-steps"
  | "post-meal-walk"
  | "dumbbell"
  | "chair-timer"
  | "stretch-body"
  | "cycle-lunar"
  | "period-care"
  | "water-glass"
  | "water-drop"
  | "urine-scale"
  | "thermo-heat"
  | "heart-pulse"
  | "bp-gauge"
  | "food-safety"
  | "stress-breath"
  | "brain-spark"
  | "checkup-steth"
  | "tooth-bone";

export interface DailyDoseFact {
  id: string;
  category: DailyDoseCategory;
  categoryLabelFa: string;
  headline: string;
  fact: string;
  explanation: string;
  practicalTip?: string;
  caution?: string;
  illustration: FactIllustrationId;
  sourceName: string;
  sourceOrg: string;
  sourceUrl: string;
  sourceTypeFa:
    | "راهنمای رسمی NHS"
    | "مرجع تغذیه‌ی NIH"
    | "مرجع عمومی MedlinePlus"
    | "منبع پزشکی Mayo Clinic"
    | "سازمان جهانی بهداشت (WHO)"
    | "مرکز کنترل بیماری‌ها (CDC)"
    | "پژوهش داوری‌شده PubMed";
  verifiedDate: string;
  keywords: string[];
  featured?: boolean;
}

export interface DailyDoseCategoryMeta {
  id: DailyDoseCategory;
  shortLabelFa: string;
  fullLabelFa: string;
  gradientCss: string;
  borderColor: string;
  accentColor: string;
  inkColor: string;
  badgeBg: string;
  blogSlug: string;
  blogLabel: string;
}

export const DAILY_DOSE_CATEGORIES: DailyDoseCategoryMeta[] = [
  {
    id: "nutrition",
    shortLabelFa: "تغذیه",
    fullLabelFa: "تغذیه و خوراکی‌های روزمره",
    gradientCss: "linear-gradient(165deg, #FFF7EE 0%, #FFE1C2 100%)",
    borderColor: "rgba(254, 139, 3, 0.28)",
    accentColor: "#D96B00",
    inkColor: "#3D2200",
    badgeBg: "rgba(255, 255, 255, 0.85)",
    blogSlug: "balanced-nutrition-macronutrients-guide",
    blogLabel: "راهنمای جامع تغذیه سالم و درشت‌مغذی‌ها",
  },
  {
    id: "vitamins",
    shortLabelFa: "ویتامین‌ها و مواد معدنی",
    fullLabelFa: "ویتامین‌ها، مواد معدنی و مکمل‌ها",
    gradientCss: "linear-gradient(165deg, #FFF4EF 0%, #FFD4C4 100%)",
    borderColor: "rgba(200, 75, 49, 0.25)",
    accentColor: "#C84B31",
    inkColor: "#24193E",
    badgeBg: "rgba(255, 255, 255, 0.86)",
    blogSlug: "balanced-nutrition-macronutrients-guide",
    blogLabel: "آشنایی با اصول تغذیه‌ی متعادل",
  },
  {
    id: "sleep",
    shortLabelFa: "خواب",
    fullLabelFa: "خواب و عادت‌های شبانه",
    gradientCss: "linear-gradient(165deg, #F5F3FF 0%, #DCD6FE 100%)",
    borderColor: "rgba(91, 91, 214, 0.25)",
    accentColor: "#4C46B6",
    inkColor: "#1F1D47",
    badgeBg: "rgba(255, 255, 255, 0.86)",
    blogSlug: "sleep-hygiene-circadian-rhythm-guide",
    blogLabel: "راهنمای کامل بهداشت خواب",
  },
  {
    id: "exercise",
    shortLabelFa: "ورزش و فعالیت بدنی",
    fullLabelFa: "ورزش، پیاده‌روی و حرکت روزانه",
    gradientCss: "linear-gradient(165deg, #F0FAF2 0%, #CDECD4 100%)",
    borderColor: "rgba(45, 122, 77, 0.25)",
    accentColor: "#2A7248",
    inkColor: "#163B25",
    badgeBg: "rgba(255, 255, 255, 0.86)",
    blogSlug: "walking-daily-steps-weight-loss-guide",
    blogLabel: "راهنمای علمی پیاده‌روی و ورزش",
  },
  {
    id: "womens-health",
    shortLabelFa: "سلامت زنان",
    fullLabelFa: "سلامت زنان و چرخه قاعدگی",
    gradientCss: "linear-gradient(165deg, #FFF3F7 0%, #FAD6E3 100%)",
    borderColor: "rgba(184, 50, 101, 0.24)",
    accentColor: "#B83265",
    inkColor: "#421427",
    badgeBg: "rgba(255, 255, 255, 0.86)",
    blogSlug: "menstrual-cycle-phases-complete-guide",
    blogLabel: "راهنمای کامل چرخه‌ی قاعدگی",
  },
  {
    id: "hydration-general",
    shortLabelFa: "آب و سلامت عمومی",
    fullLabelFa: "آب، قلب، پیشگیری و زندگی روزمره",
    gradientCss: "linear-gradient(165deg, #EEF8FC 0%, #CBE8F7 100%)",
    borderColor: "rgba(13, 106, 138, 0.24)",
    accentColor: "#0D6A8A",
    inkColor: "#0D424D",
    badgeBg: "rgba(255, 255, 255, 0.88)",
    blogSlug: "daily-water-intake-hydration-electrolytes-guide",
    blogLabel: "راهنمای علمی آبرسانی و سلامت عمومی",
  },
];

export function getDailyDoseCategory(
  id: DailyDoseCategory
): DailyDoseCategoryMeta {
  return (
    DAILY_DOSE_CATEGORIES.find((c) => c.id === id) ?? DAILY_DOSE_CATEGORIES[0]
  );
}
