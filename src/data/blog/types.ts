import { ShortFactCategory } from "../shortFacts/types";

export type BlogCategoryId =
  | "weight-management"
  | "nutrition"
  | "diet-plans"
  | "sleep"
  | "menstrual-health"
  | "exercise-hydration";

export interface BlogCategoryMeta {
  id: BlogCategoryId;
  nameFa: string;
  shortNameFa: string;
  descriptionFa: string;
  metaTitle: string;
  metaDescription: string;
  accentColor: string;
  linkedFactCategories: ShortFactCategory[];
  featuredImage: string;
  featuredImageAlt: string;
}

export interface BlogReference {
  title: string;
  authorsOrOrg: string;
  journalOrPublisher: string;
  year: number;
  pmid?: string;
  doi?: string;
  url: string;
}

export interface BlogTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface BlogCallout {
  type: "tip" | "evidence" | "warning";
  title: string;
  body: string;
}

export interface BlogSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: BlogTable;
  callout?: BlogCallout;
  subsections?: {
    id: string;
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
}

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogArticle {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  category: BlogCategoryId;
  articleType: "pillar" | "guide" | "comparison" | "faq";
  articleTypeLabelFa: "مقاله‌ی مرجع" | "راهنمای کاربردی" | "مقایسه‌ی علمی" | "پاسخ به پرسش‌ها";
  featured?: boolean;
  popular?: boolean;
  primaryKeyword: string;
  keywords: string[];
  publishedAt: string; // ISO YYYY-MM-DD
  updatedAt: string;   // ISO YYYY-MM-DD
  publishedJalali: string;
  updatedJalali: string;
  readingTimeMinutes: number;
  readingTimeFa: string;
  coverImage: string;
  coverAlt: string;
  authorLabel: string;
  reviewNotice: string;
  quickAnswer: string;
  keyTakeaways: string[];
  sections: BlogSection[];
  faqs: BlogFaqItem[];
  references: BlogReference[];
  medicalDisclaimer: string;
  relatedSlugs: string[];
  relatedFactCategory: ShortFactCategory;
  noraFeatureCta: {
    badge: string;
    title: string;
    description: string;
    buttonLabel: string;
    href: string;
  };
}

export const BLOG_CATEGORIES: BlogCategoryMeta[] = [
  {
    id: "weight-management",
    nameFa: "مدیریت وزن و متابولیسم",
    shortNameFa: "مدیریت وزن",
    descriptionFa:
      "راهنماهای علمی پیرامون کسری کالری، محاسبه‌ی BMR و TDEE، عبور از استپ وزنی و افزایش وزن سالم.",
    metaTitle: "مقالات مدیریت وزن و متابولیسم | مجله سلامت نورا",
    metaDescription:
      "مجموعه مقالات مستند فارسی درباره‌ی کاهش وزن اصولی، کسری کالری، محاسبه BMR و TDEE، محدودیت‌های BMI و استپ وزنی بر پایه‌ی منابع PubMed.",
    accentColor: "#FE8B03",
    linkedFactCategories: ["nutrition", "exercise"],
    featuredImage: "/images/short-facts/nutrition-1.jpg",
    featuredImageAlt: "بشقاب غذایی متعادل و سالم برای مدیریت وزن اصولی",
  },
  {
    id: "nutrition",
    nameFa: "تغذیه و سلامت غذایی",
    shortNameFa: "تغذیه",
    descriptionFa:
      "اصول علمی تغذیه روزمره، درشت‌مغذی‌ها، فیبر، کنترل خوردن احساسی، هوس شیرینی و مقاومت به انسولین.",
    metaTitle: "مقالات تغذیه و سلامت غذایی | مجله سلامت نورا",
    metaDescription:
      "راهنماهای علمی تغذیه سالم برای سفره‌ی ایرانی: پروتئین و فیبر روزانه، صبحانه و شام سیرکننده، کنترل خوردن احساسی و مقاومت به انسولین.",
    accentColor: "#0D424D",
    linkedFactCategories: ["nutrition", "general"],
    featuredImage: "/images/short-facts/nutrition-2.jpg",
    featuredImageAlt: "مواد غذایی تازه، سبزیجات و حبوبات در آشپزخانه",
  },
  {
    id: "diet-plans",
    nameFa: "الگوهای غذایی و فستینگ",
    shortNameFa: "الگوهای غذایی",
    descriptionFa:
      "بررسی و مقایسه‌ی علمی رژیم‌های مدیترانه‌ای، DASH، MIND، فستینگ ۱۶:۸، کم‌کربوهیدرات و گیاهخواری.",
    metaTitle: "الگوهای غذایی و فستینگ | مجله سلامت نورا",
    metaDescription:
      "مقایسه‌ی علمی رژیم مدیترانه‌ای، دش، مایند، روزه‌داری متناوب (فستینگ ۱۶:۸)، کم‌کربوهیدرات و گیاهخواری بر اساس کارآزمایی‌های بالینی.",
    accentColor: "#FE8B03",
    linkedFactCategories: ["nutrition", "general"],
    featuredImage: "/images/short-facts/nutrition-3.jpg",
    featuredImageAlt: "سفره‌ی غذای مدیترانه‌ای با روغن زیتون، سبزیجات و مغزها",
  },
  {
    id: "sleep",
    nameFa: "خواب و ریتم شبانه‌روزی",
    shortNameFa: "خواب",
    descriptionFa:
      "بهداشت خواب، تنظیم ساعت بیولوژیک بدن و تأثیر کم‌خوابی بر هورمون‌های اشتها، وزن و سلامت عمومی.",
    metaTitle: "مقالات خواب و ریتم شبانه‌روزی | مجله سلامت نورا",
    metaDescription:
      "راهنماهای علمی بهداشت خواب بزرگسالان، ریتم شبانه‌روزی و ارتباط کم‌خوابی با چاقی، گرلین و لپتین بر پایه‌ی اجماع AASM و PubMed.",
    accentColor: "#5B5BD6",
    linkedFactCategories: ["sleep"],
    featuredImage: "/images/short-facts/sleep-1.jpg",
    featuredImageAlt: "فضای آرام و نور ملایم شبانه مناسب بهداشت خواب",
  },
  {
    id: "menstrual-health",
    nameFa: "سلامت زنان و چرخه قاعدگی",
    shortNameFa: "سلامت زنان",
    descriptionFa:
      "شناخت فازهای چرخه قاعدگی، تغذیه و ورزش در دوران پریود، مدیریت PMS و علائم هشدار نامنظمی.",
    metaTitle: "مقالات سلامت زنان و چرخه قاعدگی | مجله سلامت نورا",
    metaDescription:
      "مقالات مستند و بی‌اغراق فارسی درباره فازهای چرخه قاعدگی، تغذیه و ورزش در پریود، سندرم پیش از قاعدگی (PMS) و نامنظمی قاعدگی.",
    accentColor: "#D6457A",
    linkedFactCategories: ["menstrual"],
    featuredImage: "/images/short-facts/menstrual-1.jpg",
    featuredImageAlt: "تصویرسازی ملایم و هنری نماد چرخه‌ی قاعدگی و سلامت زنان",
  },
  {
    id: "exercise-hydration",
    nameFa: "ورزش، حرکت و آبرسانی",
    shortNameFa: "ورزش و آب",
    descriptionFa:
      "تعداد قدم روزانه، مقایسه‌ی تمرین قدرتی و هوازی، ریکاوری، میزان نیاز واقعی به آب و نقش الکترولیت‌ها.",
    metaTitle: "مقالات ورزش، پیاده‌روی و آبرسانی | مجله سلامت نورا",
    metaDescription:
      "راهنماهای علمی درباره‌ی پیاده‌روی برای لاغری، تعداد قدم روزانه، تمرین قدرتی و هوازی، ریکاوری، میزان آب روزانه و الکترولیت‌ها.",
    accentColor: "#1B7FA8",
    linkedFactCategories: ["exercise", "hydration"],
    featuredImage: "/images/short-facts/hydration-1.jpg",
    featuredImageAlt: "لیوان آب شفاف و نور طبیعی نماد آبرسانی روزانه",
  },
];

export function getBlogCategory(id: BlogCategoryId): BlogCategoryMeta {
  return BLOG_CATEGORIES.find((c) => c.id === id) ?? BLOG_CATEGORIES[0];
}
