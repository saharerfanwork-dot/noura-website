"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Camera,
  Check,
  Clock,
  Droplets,
  HeartPulse,
  Moon,
  Sparkles,
  Utensils,
  X,
} from "lucide-react";
import { assetPath } from "../../../lib/assetPath";
import { PageId } from "../../../types/wireframe";
import { GlowingFeatureWheel } from "./GlowingFeatureWheel";
import { PhoneMockupFrame } from "./PhoneMockupFrame";

interface FeaturesShowcaseSectionProps {
  onNavigate: (page: PageId) => void;
  onOpenDownload: () => void;
}

export interface NoraFeatureCard {
  id: string;
  title: string;
  wheelLabel: string;
  shortDesc: string;
  fullDesc: string;
  bullets: string[];
  screenshot: string;
  screenshotAlt: string;
  videoSrc?: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

const NORA_FEATURES: NoraFeatureCard[] = [
  {
    id: "food-logging",
    title: "ثبت غذا",
    wheelLabel: "ثبت غذا",
    shortDesc:
      "وعده‌هایتان را در چند ثانیه با عکس، صدا یا نوشتن فارسی ثبت کنید و کالری و درشت‌مغذی‌ها را دقیق ببینید.",
    fullDesc:
      "ثبت غذا در نورا برای غذاهای واقعی و روزمره‌ی ایرانی طراحی شده است. می‌توانید عکس بشقاب را ثبت کنید، با گفتار فارسی توضیح دهید یا نام غذا را تایپ کنید و پیش از ذخیره، مقدار و واحد سرو را ویرایش کنید.",
    bullets: [
      "ثبت سریع با عکس، گفتار فارسی یا نوشتن متن",
      "نمایش فوری کالری، پروتئین، کربوهیدرات و چربی",
      "امکان اصلاح دستی مقدار و واحد سرو پیش از ذخیره",
      "ذخیره‌ی خودکار وعده‌های پرتکرار برای ثبت سریع‌تر",
    ],
    screenshot: "/images/nora-app/food-diary.png",
    screenshotAlt: "صفحه‌ی دفترچه‌ی غذا و ثبت وعده با عکس، صدا و متن در نورا",
    videoSrc: "/videos/nora-app/food-logging.mp4",
    badge: "هسته اصلی",
    icon: Camera,
    accent: "#FE8B03",
  },
  {
    id: "nutrition-diets",
    title: "تغذیه و رژیم غذایی",
    wheelLabel: "تغذیه و رژیم غذایی",
    shortDesc:
      "با الگوهای غذایی معتبر علمی آشنا شوید و برنامه‌ای متناسب با سبک زندگی و هدف خود انتخاب کنید.",
    fullDesc:
      "در بخش کشف اپلیکیشن نورا، الگوهای غذایی شناخته‌شده و علمی مثل WHO، USDA، DASH، مدیترانه‌ای و MIND با توضیح ساده، محدوده‌ی درشت‌مغذی‌ها و نکات کاربردی قرار گرفته‌اند.",
    bullets: [
      "معرفی الگوهای علمی از جمله DASH، مدیترانه‌ای و MIND",
      "یادآوری یک‌ماهه در صفحه‌ی اصلی با امکان تغییر آزادانه",
      "تذکرهای شفاف و احترام به شرایط پزشکی فردی",
      "همراه با درس‌های کوتاه ۲ دقیقه‌ای تغذیه",
    ],
    screenshot: "/images/nora-app/diet-plans.png",
    screenshotAlt: "صفحه‌ی برنامه‌های غذایی در اپلیکیشن نورا",
    videoSrc: "/videos/nora-app/nutrition-diets.mp4",
    badge: "مبتنی بر علم",
    icon: Utensils,
    accent: "#0D424D",
  },
  {
    id: "what-to-eat",
    title: "چی بخورم؟",
    wheelLabel: "چی بخورم؟",
    shortDesc:
      "هر زمان نمی‌دانید چه غذایی انتخاب کنید، نورا بر اساس کالری باقی‌مانده‌ی امروز به شما پیشنهاد می‌دهد.",
    fullDesc:
      "ابزار «چی بخورم؟» در سه حالت کاربردی به شما کمک می‌کند: آشپزی با مواد داخل خانه، انتخاب هوشمندانه‌تر برای سفارش بیرون یا یک پیشنهاد سریع مطابق کالری و درشت‌مغذی‌های باقی‌مانده.",
    bullets: [
      "پیشنهاد آشپزی در خانه با مواد موجود شما",
      "راهنمای انتخاب غذای مناسب هنگام سفارش بیرون",
      "پیشنهاد سریع هماهنگ با کالری باقی‌مانده‌ی روز",
      "احترام به حساسیت‌ها و محدودیت‌های غذایی ثبت‌شده",
    ],
    screenshot: "/images/nora-app/what-to-eat.png",
    screenshotAlt: "صفحه‌ی چه بخورم در اپلیکیشن موبایل نورا",
    videoSrc: "/videos/nora-app/what-to-eat.mp4",
    badge: "پیشنهاد هوشمند",
    icon: Sparkles,
    accent: "#E67800",
  },
  {
    id: "sleep",
    title: "پایش خواب",
    wheelLabel: "پایش خواب",
    shortDesc:
      "مدت، کیفیت و نظم خواب شبانه‌تان را کنار هدف روزانه دنبال کنید و اثر آن را بر انرژی و اشتها بشناسید.",
    fullDesc:
      "پایش خواب در نورا به شما کمک می‌کند الگوی استراحت خود را در تب‌های روز، روند و برنامه مرور کنید و ارتباط کم‌خوابی با خستگی یا نوسان اشتها را بهتر درک کنید.",
    bullets: [
      "نمایش درصد تحقق هدف خواب شبانه و ساعت واقعی",
      "مرور روند هفتگی و برنامه‌ی منظم خواب و بیداری",
      "ثبت عوامل موثر و یادداشت‌های شخصی شبانه",
      "محاسبه‌ی فاصله‌ی شام تا زمان خواب",
    ],
    screenshot: "/images/nora-app/sleep-tracker.png",
    screenshotAlt: "صفحه‌ی پایش خواب در اپلیکیشن نورا",
    videoSrc: "/videos/nora-app/sleep.mp4",
    badge: "ریتم شبانه",
    icon: Moon,
    accent: "#5A589C",
  },
  {
    id: "cycle",
    title: "چرخه قاعدگی",
    wheelLabel: "چرخه قاعدگی",
    shortDesc:
      "چرخه، فاز فعلی، علائم و پیش‌بینی دوره‌ی بعدی را در محیطی آرام، دقیق و کاملاً محرمانه دنبال کنید.",
    fullDesc:
      "بخش پایش چرخه در نورا به‌صورت کاملاً اختیاری و با محوریت حریم خصوصی طراحی شده است. می‌توانید وضعیت هر روز را در نماهای چرخه، تقویم و گزارش ببینید.",
    bullets: [
      "سه نمای کامل: چرخه، تقویم و گزارش",
      "نمایش روز چرخه، فاز فعلی و زمان تقریبی دوره‌ی بعدی",
      "ثبت علائم روزانه و یادآوری آرام",
      "ذخیره‌سازی محرمانه و اختیاری با احترام کامل به کاربر",
    ],
    screenshot: "/images/nora-app/cycle-tracker.png",
    screenshotAlt: "صفحه‌ی پایش چرخه‌ی قاعدگی در اپلیکیشن نورا",
    videoSrc: "/videos/nora-app/cycle.mp4",
    badge: "اختیاری و محرمانه",
    icon: HeartPulse,
    accent: "#B84D6F",
  },
  {
    id: "fasting",
    title: "فستینگ",
    wheelLabel: "فستینگ",
    shortDesc:
      "الگوی روزه‌داری متناوب مناسب خود را از ۱۲:۱۲ تا ۱۸:۶ انتخاب کنید و با ساعت ۲۴ ساعته پیش بروید.",
    fullDesc:
      "بخش فستینگ نورا با ساعت بصری ۲۴ ساعته، انتخاب الگوهای متداول روزه‌داری متناوب و ثبت حال عمومی، کمک می‌کند برنامه‌ی تغذیه‌تان منظم و قابل مدیریت بماند.",
    bullets: [
      "پشتیبانی از الگوهای ۱۲:۱۲، ۱۴:۱۰، ۱۶:۸ و ۱۸:۶",
      "نمایش واضح پنجره‌ی ناشتایی و پنجره‌ی غذا خوردن",
      "ثبت احساس و انرژی قبل، حین و بعد از فستینگ",
      "نمایش شفاف زمان شروع و پایان هر بازه",
    ],
    screenshot: "/images/nora-app/fasting-tracker.png",
    screenshotAlt: "صفحه‌ی فستینگ متناوب در اپلیکیشن نورا",
    videoSrc: "/videos/nora-app/fasting.mp4",
    badge: "منظم و انعطاف‌پذیر",
    icon: Clock,
    accent: "#0D424D",
  },
  {
    id: "water",
    title: "پایش آب بدن",
    wheelLabel: "پایش آب بدن",
    shortDesc:
      "هدف آب روزانه بر اساس وزن بدن شما تنظیم می‌شود تا با ثبت سریع، آبرسانی بدنتان را فراموش نکنید.",
    fullDesc:
      "در منوی ثبت سریع (+) اپلیکیشن نورا، مصرف آب با یک لمس اضافه می‌شود و میزان باقی‌مانده تا هدف علمی روزانه (۳۵ میلی‌لیتر به ازای هر کیلوگرم وزن) همیشه در دسترس است.",
    bullets: [
      "محاسبه‌ی خودکار هدف آب روزانه بر اساس وزن بدن",
      "ثبت سریع از طریق منوی مرکزی (+) در اپ",
      "امکان پیگیری بر حسب لیوان یا میلی‌لیتر",
      "همراهی آرام بدون اعلان‌های مزاحم",
    ],
    screenshot: "/images/nora-app/food-log-options.png",
    screenshotAlt: "منوی ثبت سریع شامل آب، خواب، چرخه، ورزش و غذا در نورا",
    videoSrc: "/videos/nora-app/water.mp4",
    badge: "ثبت سریع",
    icon: Droplets,
    accent: "#16839D",
  },
  {
    id: "activity",
    title: "فعالیت بدنی و ورزش",
    wheelLabel: "فعالیت بدنی و ورزش",
    shortDesc:
      "تمرین‌های روزانه را جست‌وجو و ثبت کنید و قدم‌ها را با اتصال اختیاری به Health Connect هماهنگ نگه دارید.",
    fullDesc:
      "نورا شامل مجموعه‌ی متنوعی از فعالیت‌های ورزشی است که کالری تقریبی آن‌ها را بر اساس وزن شما برآورد می‌کند و می‌تواند اطلاعات خواندنی را از Health Connect دریافت کند.",
    bullets: [
      "جست‌وجو و ثبت ساده انواع فعالیت‌های ورزشی",
      "محاسبه‌ی کالری تقریبی متناسب با وزن کاربر",
      "اتصال اختیاری به Health Connect برای قدم و تمرین",
      "نمایش هدف قدم و سوزاندن روزانه در کنار تغذیه",
    ],
    screenshot: "/images/nora-app/exercise-tracker.png",
    screenshotAlt: "صفحه‌ی ورزش امروز و اتصال Health Connect در اپلیکیشن نورا",
    videoSrc: "/videos/nora-app/activity.mp4",
    badge: "همگام با حرکت",
    icon: Activity,
    accent: "#2D8A68",
  },
  {
    id: "stats",
    title: "آمار و تحلیل سلامت",
    wheelLabel: "آمار و تحلیل سلامت",
    shortDesc:
      "روند هفتگی و ماهانه‌ی کالری، پیوستگی ثبت و امتیازهای انگیزشی را در یک نگاه شفاف بررسی کنید.",
    fullDesc:
      "صفحه‌ی آمار در نورا تمام داده‌های روزمره‌تان را به تصویر ساده و قابل فهم تبدیل می‌کند تا پیشرفت واقعی‌تان را در تقویم حلقه‌ای ماهانه و گزارش‌های هفتگی ببینید.",
    bullets: [
      "تقویم حلقه‌ای ماهانه با تقویم رسمی شمسی",
      "مرور روزهای پایبندی، میانگین کالری و روندها",
      "امتیاز، سطح و انگیزه‌سازی سالم بدون فشار",
      "تمرکز بر استمرار آرام به‌جای کمال‌گرایی",
    ],
    screenshot: "/images/nora-app/stats-reports.png",
    screenshotAlt: "صفحه‌ی آمار و تقویم ماهانه در اپلیکیشن نورا",
    videoSrc: "/videos/nora-app/stats.mp4",
    badge: "دید جامع",
    icon: BarChart3,
    accent: "#FE8B03",
  },
];

/**
 * Section B: Interactive glowing 9-segment rotating feature wheel paired with
 * real Android screen recordings playing inside the existing Nora phone mockup.
 */
export const FeaturesShowcaseSection: React.FC<FeaturesShowcaseSectionProps> = ({
  onNavigate,
  onOpenDownload,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoRotating, setAutoRotating] = useState(true);
  const [modalFeature, setModalFeature] = useState<NoraFeatureCard | null>(null);

  // Respect prefers-reduced-motion on initial mount
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAutoRotating(false);
    }
  }, []);

  const activeFeature = NORA_FEATURES[activeIndex];
  const nextFeature = NORA_FEATURES[(activeIndex + 1) % NORA_FEATURES.length];
  const ActiveIcon = activeFeature.icon;

  const handleWheelSelect = (idx: number, isManual: boolean) => {
    setActiveIndex(idx);
    if (isManual) {
      setAutoRotating(false);
    }
  };

  return (
    <section
      id="features"
      className="border-t border-[#1D1A18]/8 bg-[#FFF4E9] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-extrabold tracking-wide text-[#0D424D]">
            امکانات اپلیکیشن نورا
          </div>
          <h2 className="mt-3 text-[clamp(1.75rem,3.6vw,2.7rem)] font-black leading-tight text-[#1D1A18]">
            هر ابزاری که برای مراقبت روزانه از سلامتتان نیاز دارید
          </h2>
          <p className="mt-4 text-sm leading-7 text-[#1D1A18]/68 sm:text-base">
            چرخه‌ی امکانات را بچرخانید یا روی هر بخش بزنید تا ویدیوی واقعی آن را
            داخل گوشی نورا ببینید.
          </p>
        </div>

        {/* Interactive 2-Column Stage: Large Glowing Wheel + Live Phone Preview Card */}
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Column 1: Glowing 9-Segment Rotating Wheel */}
          <div className="flex justify-center lg:col-span-6">
            <GlowingFeatureWheel
              items={NORA_FEATURES.map((f) => ({
                id: f.id,
                label: f.title,
                shortLabel: f.wheelLabel,
              }))}
              activeIndex={activeIndex}
              autoRotating={autoRotating}
              onSelectIndex={handleWheelSelect}
              onToggleAutoRotate={() => setAutoRotating((v) => !v)}
            />
          </div>

          {/* Column 2: Active Feature Presentation Card with Phone Video */}
          <div className="lg:col-span-6">
            <article className="overflow-hidden rounded-[2rem] border border-[#1D1A18]/8 bg-white p-6 shadow-[0_24px_60px_-28px_rgba(29,26,24,0.22)] sm:p-8">
              <div className="grid items-center gap-8 md:grid-cols-12">
                {/* Text Summary */}
                <div className="flex flex-col md:col-span-7">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-2xl"
                      style={{
                        backgroundColor: `${activeFeature.accent}1A`,
                        color: activeFeature.accent,
                      }}
                    >
                      <ActiveIcon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-[#FFF4E9] px-3.5 py-1 text-xs font-bold text-[#1D1A18]/70">
                      {activeFeature.badge}
                    </span>
                  </div>

                  <h3 className="mt-5 text-2xl font-black text-[#1D1A18] sm:text-3xl">
                    {activeFeature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#1D1A18]/72 sm:text-base">
                    {activeFeature.shortDesc}
                  </p>

                  <ul className="mt-5 space-y-2 text-xs leading-6 text-[#1D1A18]/80 sm:text-sm">
                    {activeFeature.bullets.slice(0, 3).map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-[#FE8B03]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setModalFeature(activeFeature)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0D424D] px-6 py-3 text-xs font-black text-white transition hover:bg-[#FE8B03]"
                    >
                      <span>اطلاعات بیشتر</span>
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate("try-now")}
                      className="rounded-full border border-[#1D1A18]/12 bg-[#FFF4E9] px-5 py-3 text-xs font-extrabold text-[#1D1A18] transition hover:border-[#FE8B03]"
                    >
                      شروع کنید
                    </button>
                  </div>
                </div>

                {/* Live Phone Video Mockup */}
                <div className="flex justify-center md:col-span-5">
                  <PhoneMockupFrame
                    src={activeFeature.screenshot}
                    alt={activeFeature.screenshotAlt}
                    videoSrc={activeFeature.videoSrc}
                    posterSrc={activeFeature.screenshot}
                    loopVideo={true}
                    isVisible={!modalFeature}
                    size="sm"
                  />
                </div>
              </div>
            </article>
          </div>
        </div>

        {/* Lightweight metadata preload hint for the upcoming feature video */}
        {nextFeature.videoSrc && (
          <video
            key={nextFeature.videoSrc}
            src={assetPath(nextFeature.videoSrc)}
            preload="metadata"
            muted
            playsInline
            aria-hidden="true"
            className="hidden"
          />
        )}
      </div>

      {/* Feature Detail Modal */}
      {modalFeature && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="feature-modal-title"
          onClick={() => setModalFeature(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] bg-[#FFF4E9] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalFeature(null)}
              aria-label="بستن جزئیات"
              className="absolute left-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#1D1A18]/10 bg-white text-[#1D1A18] transition hover:border-[#FE8B03]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid items-center gap-8 md:grid-cols-12">
              <div className="md:col-span-7">
                <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-bold text-[#0D424D]">
                  {modalFeature.badge}
                </span>
                <h3
                  id="feature-modal-title"
                  className="mt-3 text-2xl font-black text-[#1D1A18]"
                >
                  {modalFeature.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#1D1A18]/75">
                  {modalFeature.fullDesc}
                </p>

                <ul className="mt-5 space-y-2.5 text-sm leading-6 text-[#1D1A18]/85">
                  {modalFeature.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-[#FE8B03]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setModalFeature(null);
                      onNavigate("try-now");
                    }}
                    className="rounded-full bg-[#FE8B03] px-6 py-3 text-xs font-black text-white transition hover:bg-[#E57D02]"
                  >
                    شروع کنید | Try Now
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModalFeature(null);
                      onOpenDownload();
                    }}
                    className="rounded-full border border-[#1D1A18]/15 bg-white px-5 py-3 text-xs font-extrabold text-[#1D1A18] transition hover:border-[#0D424D]"
                  >
                    دریافت اپلیکیشن
                  </button>
                </div>
              </div>

              <div className="flex justify-center md:col-span-5">
                <PhoneMockupFrame
                  src={modalFeature.screenshot}
                  alt={modalFeature.screenshotAlt}
                  videoSrc={modalFeature.videoSrc}
                  posterSrc={modalFeature.screenshot}
                  loopVideo={true}
                  size="sm"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
