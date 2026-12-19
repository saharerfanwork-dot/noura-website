"use client";

import React, { useState } from "react";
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
import { PhoneMockupFrame } from "./PhoneMockupFrame";

interface FeaturesShowcaseSectionProps {
  onNavigate: (page: PageId) => void;
  onOpenDownload: () => void;
}

interface NoraFeatureCard {
  id: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  bullets: string[];
  screenshot: string;
  screenshotAlt: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

const NORA_FEATURES: NoraFeatureCard[] = [
  {
    id: "food-logging",
    title: "ثبت غذا",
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
    badge: "هسته اصلی",
    icon: Camera,
    accent: "#FE8B03",
  },
  {
    id: "nutrition-diets",
    title: "تغذیه و رژیم غذایی",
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
    badge: "مبتنی بر علم",
    icon: Utensils,
    accent: "#0D424D",
  },
  {
    id: "what-to-eat",
    title: "چه بخورم؟",
    shortDesc:
      "هر زمان نمی‌دانید چه غذایی انتخاب کنید، نورا بر اساس کالری باقی‌مانده‌ی امروز به شما پیشنهاد می‌دهد.",
    fullDesc:
      "ابزار «چه بخورم؟» در سه حالت کاربردی به شما کمک می‌کند: آشپزی با مواد داخل خانه، انتخاب هوشمندانه‌تر برای سفارش بیرون یا یک پیشنهاد سریع مطابق کالری و درشت‌مغذی‌های باقی‌مانده.",
    bullets: [
      "پیشنهاد آشپزی در خانه با مواد موجود شما",
      "راهنمای انتخاب غذای مناسب هنگام سفارش بیرون",
      "پیشنهاد سریع هماهنگ با کالری باقی‌مانده‌ی روز",
      "احترام به حساسیت‌ها و محدودیت‌های غذایی ثبت‌شده",
    ],
    screenshot: "/images/nora-app/what-to-eat.png",
    screenshotAlt: "صفحه‌ی چه بخورم در اپلیکیشن موبایل نورا",
    badge: "پیشنهاد هوشمند",
    icon: Sparkles,
    accent: "#E67800",
  },
  {
    id: "sleep",
    title: "خواب",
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
    badge: "ریتم شبانه",
    icon: Moon,
    accent: "#5A589C",
  },
  {
    id: "cycle",
    title: "چرخه‌ی قاعدگی",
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
    badge: "اختیاری و محرمانه",
    icon: HeartPulse,
    accent: "#B84D6F",
  },
  {
    id: "fasting",
    title: "فستینگ",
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
    badge: "منظم و انعطاف‌پذیر",
    icon: Clock,
    accent: "#0D424D",
  },
  {
    id: "water",
    title: "آب",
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
    badge: "ثبت سریع",
    icon: Droplets,
    accent: "#16839D",
  },
  {
    id: "activity",
    title: "فعالیت بدنی و ورزش",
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
    badge: "همگام با حرکت",
    icon: Activity,
    accent: "#2D8A68",
  },
  {
    id: "stats",
    title: "آمار و تحلیل سلامت",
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
    badge: "دید جامع",
    icon: BarChart3,
    accent: "#FE8B03",
  },
];

/**
 * Section B: Marketing showcase of Nora's 9 real capabilities.
 * Uses authentic Android screenshots + detail modal. Zero web trackers.
 */
export const FeaturesShowcaseSection: React.FC<FeaturesShowcaseSectionProps> = ({
  onNavigate,
  onOpenDownload,
}) => {
  const [selected, setSelected] = useState<NoraFeatureCard | null>(null);

  return (
    <section
      id="features"
      className="border-t border-[#1D1A18]/8 bg-[#FFF4E9] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-extrabold tracking-wide text-[#0D424D]">
            امکانات اپلیکیشن نورا
          </div>
          <h2 className="mt-3 text-[clamp(1.75rem,3.6vw,2.7rem)] font-black leading-tight text-[#1D1A18]">
            هر ابزاری که برای مراقبت روزانه از سلامتتان نیاز دارید
          </h2>
          <p className="mt-4 text-sm leading-7 text-[#1D1A18]/68 sm:text-base">
            روی هر بخش بزنید تا توضیح کامل و نمای واقعی آن در اپلیکیشن موبایل
            نورا را ببینید.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {NORA_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <article
                key={feat.id}
                className="group flex h-full flex-col overflow-hidden rounded-[1.8rem] border border-[#1D1A18]/8 bg-white shadow-[0_14px_40px_-28px_rgba(29,26,24,0.22)] transition hover:-translate-y-1 hover:shadow-[0_22px_50px_-24px_rgba(29,26,24,0.26)]"
              >
                <div className="flex items-start justify-between p-6 pb-4">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl"
                    style={{
                      backgroundColor: `${feat.accent}1A`,
                      color: feat.accent,
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-[#FFF4E9] px-3 py-1 text-[11px] font-bold text-[#1D1A18]/65">
                    {feat.badge}
                  </span>
                </div>

                <div className="px-6">
                  <h3 className="text-lg font-black text-[#1D1A18]">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#1D1A18]/68">
                    {feat.shortDesc}
                  </p>
                </div>

                <div className="mt-5 flex justify-center px-6 pt-2">
                  <div className="relative h-[230px] w-[224px] overflow-hidden rounded-t-[1.85rem] border-x-[6px] border-t-[6px] border-[#1D1A18] bg-[#1D1A18] shadow-inner">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-2 z-10 h-1.5 w-14 -translate-x-1/2 rounded-full bg-black/75"
                    />
                    <div className="h-full w-full overflow-hidden rounded-t-[1.45rem] bg-[#FFF4E9]">
                      <img
                        src={assetPath(feat.screenshot)}
                        alt={feat.screenshotAlt}
                        className="block h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-auto border-t border-[#1D1A18]/6 bg-white px-6 py-4">
                  <button
                    type="button"
                    onClick={() => setSelected(feat)}
                    className="inline-flex w-full items-center justify-between text-xs font-extrabold text-[#0D424D] transition group-hover:text-[#FE8B03]"
                  >
                    <span>اطلاعات بیشتر</span>
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Feature Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="feature-modal-title"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] bg-[#FFF4E9] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="بستن جزئیات"
              className="absolute left-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#1D1A18]/10 bg-white text-[#1D1A18] transition hover:border-[#FE8B03]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid items-center gap-8 md:grid-cols-12">
              <div className="md:col-span-7">
                <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-bold text-[#0D424D]">
                  {selected.badge}
                </span>
                <h3
                  id="feature-modal-title"
                  className="mt-3 text-2xl font-black text-[#1D1A18]"
                >
                  {selected.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#1D1A18]/75">
                  {selected.fullDesc}
                </p>

                <ul className="mt-5 space-y-2.5 text-sm leading-6 text-[#1D1A18]/85">
                  {selected.bullets.map((b) => (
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
                      setSelected(null);
                      onNavigate("try-now");
                    }}
                    className="rounded-full bg-[#FE8B03] px-6 py-3 text-xs font-black text-white transition hover:bg-[#E57D02]"
                  >
                    شروع کنید | Try Now
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(null);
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
                  src={selected.screenshot}
                  alt={selected.screenshotAlt}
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
