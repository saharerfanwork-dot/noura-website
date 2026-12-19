"use client";

import React from "react";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  BookOpen,
  Calculator,
  Calendar,
  Camera,
  Clock,
  Droplets,
  GraduationCap,
  Moon,
  Sparkles,
  Trophy,
} from "lucide-react";
import { AnimatedContent } from "../../components/reactbits/AnimatedContent";
import { BlurText } from "../../components/reactbits/BlurText";
import { PageId } from "../../types/wireframe";

interface HeroFeaturesDirectoryProps {
  onJumpTo: (targetId: string) => void;
  onNavigate: (page: PageId) => void;
}

interface DirectoryFeatureItem {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
  action: { kind: "jump"; targetId: string } | { kind: "page"; page: PageId };
}

const FEATURES_LIST: DirectoryFeatureItem[] = [
  {
    id: "food-logging",
    title: "ثبت غذا",
    description:
      "با ثبت غذا به‌صورت عکس، صدا یا نوشتن، از کالری دریافتی و مقدار پروتئین، کربوهیدرات و چربی غذاهای خود مطلع شوید.",
    icon: Camera,
    accentColor: "#FE8B03",
    action: { kind: "jump", targetId: "dish-roster" },
  },
  {
    id: "what-to-eat",
    title: "چی بخورم؟",
    description:
      "با توجه به نیازها و هدف روزانه خود، برای انتخاب وعده‌های غذایی و ترکیب مناسب مواد غذایی راهنمایی بگیرید.",
    icon: Sparkles,
    accentColor: "#D97706",
    action: { kind: "jump", targetId: "discover-what-to-eat" },
  },
  {
    id: "diets",
    title: "انواع رژیم‌های غذایی",
    description:
      "با رژیم‌های غذایی مختلف آشنا شوید و الگوی متناسب با نیازها و سبک زندگی خود را بررسی کنید.",
    icon: BookOpen,
    accentColor: "#0D424D",
    action: { kind: "jump", targetId: "discover-diet" },
  },
  {
    id: "sleep",
    title: "پایش خواب",
    description:
      "مدت و نظم خواب خود را ثبت کنید، روند خواب شبانه را ببینید و عوامل مؤثر بر کیفیت استراحتتان را بررسی کنید.",
    icon: Moon,
    accentColor: "#1D4ED8",
    action: { kind: "jump", targetId: "spread-sleep" },
  },
  {
    id: "cycle",
    title: "پایش چرخه قاعدگی",
    description:
      "چرخه قاعدگی، فازهای مختلف، تاریخ‌های ثبت‌شده و پیش‌بینی‌های چرخه خود را دنبال کنید.",
    icon: Calendar,
    accentColor: "#B83B68",
    action: { kind: "jump", targetId: "spread-cycle" },
  },
  {
    id: "fasting",
    title: "فستینگ و روزه‌داری متناوب",
    description:
      "الگوی روزه‌داری متناوب خود را انتخاب کنید، زمان ناشتا و پنجره غذا را دنبال کنید و روند جلسات خود را ببینید.",
    icon: Clock,
    accentColor: "#0D424D",
    action: { kind: "jump", targetId: "spread-fasting" },
  },
  {
    id: "water",
    title: "پایش آب بدن",
    description:
      "میزان آب مصرفی روزانه خود را ثبت کنید، پیشرفتتان را ببینید و روند نوشیدن آب را دنبال کنید.",
    icon: Droplets,
    accentColor: "#1B7FA8",
    action: { kind: "jump", targetId: "spread-water" },
  },
  {
    id: "activity",
    title: "فعالیت بدنی و ورزش",
    description:
      "فعالیت‌ها و تمرین‌های ورزشی خود را ثبت کنید، مدت تمرین و کالری تخمینی مصرف‌شده را بررسی کنید و روند هفتگی خود را ببینید.",
    icon: Activity,
    accentColor: "#1B7FA8",
    action: { kind: "jump", targetId: "spread-activity" },
  },
  {
    id: "stats",
    title: "آمار و گزارش سلامت",
    description:
      "با مشاهده گزارش‌ها و نمودارهای روزانه و هفتگی، تغییرات و روند فعالیت‌های سلامت خود را بهتر بشناسید.",
    icon: BarChart3,
    accentColor: "#0D424D",
    action: { kind: "jump", targetId: "daily-summary" },
  },
  {
    id: "league",
    title: "لیگ و چالش‌ها",
    description:
      "پیشرفت خود را دنبال کنید و در صورت پشتیبانی برنامه، از طریق چالش‌ها و فعالیت‌های گروهی انگیزه بیشتری بگیرید.",
    icon: Trophy,
    accentColor: "#D97706",
    action: { kind: "page", page: "league" },
  },
  {
    id: "calorie-planner",
    title: "محاسبه‌گر علمی کالری",
    description:
      "نیاز انرژی روزانه، نسبت درشت‌مغذی‌ها و سرعت امن تغییر وزن خود را بر پایه‌ی معادله‌ی میفلین–سن‌ژئور محاسبه کنید.",
    icon: Calculator,
    accentColor: "#FE8B03",
    action: { kind: "jump", targetId: "planner" },
  },
  {
    id: "science-lessons",
    title: "مبانی علمی و درس‌های کوتاه",
    description:
      "با منابع معتبر تغذیه، الگوهای غذایی علمی و درس‌های کوتاه و کاربردی برای شناخت بهتر بدن خود آشنا شوید.",
    icon: GraduationCap,
    accentColor: "#0D424D",
    action: { kind: "page", page: "science" },
  },
];

/**
 * Clean Interactive Nora Features Directory positioned directly below the Hero video:
 * - Every feature title and description is immediately visible (zero click-to-reveal).
 * - Clicking any feature smoothly routes straight to its exact section, tab, or dedicated page.
 */
export const HeroFeaturesDirectory: React.FC<HeroFeaturesDirectoryProps> = ({
  onJumpTo,
  onNavigate,
}) => {
  const handleSelect = (item: DirectoryFeatureItem) => {
    if (item.action.kind === "page") {
      onNavigate(item.action.page);
    } else {
      onJumpTo(item.action.targetId);
    }
  };

  return (
    <section
      id="features-overview"
      data-features-directory="true"
      aria-label="امکانات نورا برای مراقبت از سلامت شما"
      className="scroll-mt-20 border-b py-14 sm:py-20 lg:py-24"
      style={{
        background: "var(--surface-page)",
        borderColor: "var(--hairline)",
      }}
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Short Explanatory Sentence */}
        <AnimatedContent distance={20} duration={500}>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-persian text-2xl font-black leading-[1.35] text-ink-1 sm:text-4xl lg:text-[2.6rem]">
              <BlurText text="امکانات نورا برای مراقبت از سلامت شما" delay={35} />
            </h2>
            <p className="mt-4 font-persian text-sm leading-7 text-ink-2 sm:text-base sm:leading-8">
              از تغذیه و فعالیت روزانه تا خواب و پایش سلامت؛ ابزارهای نورا به شما
              کمک می‌کنند وضعیت خود را بهتر بشناسید و آگاهانه‌تر از سلامتتان مراقبت
              کنید.
            </p>
          </div>
        </AnimatedContent>

        {/* Clean Responsive Grid of All Implemented Features */}
        <div className="mt-10 grid grid-cols-1 gap-3.5 sm:mt-12 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-5">
          {FEATURES_LIST.map((item, idx) => {
            const Icon = item.icon;
            return (
              <AnimatedContent
                key={item.id}
                distance={16}
                duration={420}
                delay={Math.min(idx * 35, 280)}
              >
                <button
                  type="button"
                  data-feature-card={item.id}
                  onClick={() => handleSelect(item)}
                  className="group flex h-full w-full flex-col items-start justify-between rounded-[1.5rem] border p-5 text-right transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#FE8B03]/45 hover:bg-white hover:shadow-[0_14px_34px_-18px_rgba(13,66,77,0.28)] active:translate-y-0 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FE8B03]/60 sm:p-6"
                  style={{
                    background: "var(--surface-card-solid)",
                    borderColor: "var(--hairline-strong)",
                  }}
                >
                  <div className="flex w-full items-start justify-between gap-3">
                    <span
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105"
                      style={{
                        backgroundColor: `${item.accentColor}16`,
                        color: item.accentColor,
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <ArrowLeft className="mt-1 h-4 w-4 shrink-0 text-ink-4 transition-all duration-200 group-hover:-translate-x-1 group-hover:text-[#FE8B03]" />
                  </div>

                  <div className="mt-4 w-full">
                    <h3 className="font-persian text-base font-black text-ink-1 transition-colors group-hover:text-[#0D424D] sm:text-[1.06rem]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 font-persian text-xs leading-6 text-ink-3 sm:text-[13px] sm:leading-6">
                      {item.description}
                    </p>
                  </div>
                </button>
              </AnimatedContent>
            );
          })}
        </div>
      </div>
    </section>
  );
};
