export type ShortFactCategory =
  | "nutrition"
  | "sleep"
  | "exercise"
  | "menstrual"
  | "hydration"
  | "general";

export type EvidenceTypeFa =
  | "مرور سیستماتیک و متاآنالیز"
  | "مرور سیستماتیک"
  | "کارآزمایی بالینی تصادفی‌شده (RCT)"
  | "مطالعه‌ی کوهورت و مشاهده‌ای"
  | "راهنمای بالینی و توصیه‌ی رسمی"
  | "مرور علمی داوری‌شده";

export interface ShortHealthFact {
  id: string;
  title: string;
  fact: string;
  category: ShortFactCategory;
  categoryLabelFa: string;
  keywords: string[];
  explanation: string;
  sourceTitle: string;
  authorsOrOrg: string;
  journalOrPublisher: string;
  year: number;
  identifier: string;
  pmid: string;
  sourceUrl: string;
  evidenceType: EvidenceTypeFa;
  whatSourceSupports: string;
  verifiedDate: string;
  image: string;
  imageAlt: string;
}

export interface ShortFactCategoryMeta {
  id: ShortFactCategory | "all";
  shortLabelFa: string;
  fullLabelFa: string;
}

export const SHORT_FACT_CATEGORIES: ShortFactCategoryMeta[] = [
  { id: "all", shortLabelFa: "همه", fullLabelFa: "همه‌ی دسته‌ها" },
  {
    id: "nutrition",
    shortLabelFa: "تغذیه",
    fullLabelFa: "تغذیه و سلامت مواد غذایی",
  },
  {
    id: "sleep",
    shortLabelFa: "خواب",
    fullLabelFa: "خواب و ریتم شبانه‌روزی",
  },
  {
    id: "exercise",
    shortLabelFa: "ورزش",
    fullLabelFa: "فعالیت بدنی و ورزش",
  },
  {
    id: "menstrual",
    shortLabelFa: "قاعدگی",
    fullLabelFa: "سلامت قاعدگی و چرخه هورمونی",
  },
  {
    id: "hydration",
    shortLabelFa: "آب",
    fullLabelFa: "آب و هیدراتاسیون",
  },
  {
    id: "general",
    shortLabelFa: "سلامت عمومی",
    fullLabelFa: "سلامت عمومی و پیشگیری",
  },
];
