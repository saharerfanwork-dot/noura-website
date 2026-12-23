import React from "react";
import Link from "next/link";
import { assetPath } from "../../../lib/assetPath";

interface BlogHeaderProps {
  activeSection?: "blog" | "category";
}

export const BlogHeader: React.FC<BlogHeaderProps> = ({ activeSection = "blog" }) => {
  return (
    <header className="sticky top-0 z-40 border-b border-[#1D1A18]/8 bg-[#FFF4E9]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <Link
          href="/site/"
          className="flex items-center gap-2.5 text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FE8B03] rounded-xl"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1D1A18]/8 bg-white p-1 shadow-sm">
            <img
              src={assetPath("/brand/icon-512.png")}
              alt="لوگوی نورا"
              width={36}
              height={36}
              className="h-full w-full rounded-lg object-contain"
            />
          </span>
          <span className="text-lg font-black tracking-tight text-[#1D1A18]">
            نورا
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="ناوبری اصلی مجله نورا">
          <Link
            href="/site/#features"
            className="rounded-full px-3.5 py-2 text-sm font-bold text-[#1D1A18]/75 transition hover:bg-[#1D1A18]/5 hover:text-[#1D1A18]"
          >
            امکانات
          </Link>
          <Link
            href="/site/#how-it-works"
            className="rounded-full px-3.5 py-2 text-sm font-bold text-[#1D1A18]/75 transition hover:bg-[#1D1A18]/5 hover:text-[#1D1A18]"
          >
            چگونه کار می‌کند
          </Link>
          <Link
            href="/site/#blog"
            className={`rounded-full px-3.5 py-2 text-sm font-bold transition ${
              activeSection === "blog" || activeSection === "category"
                ? "bg-[#0D424D]/10 text-[#0D424D]"
                : "text-[#1D1A18]/75 hover:bg-[#1D1A18]/5 hover:text-[#1D1A18]"
            }`}
          >
            وبلاگ
          </Link>
          <Link
            href="/site/#short-facts"
            className="rounded-full px-3.5 py-2 text-sm font-bold text-[#1D1A18]/75 transition hover:bg-[#1D1A18]/5 hover:text-[#1D1A18]"
          >
            دانستنی‌های کوتاه
          </Link>
          <Link
            href="/site/#faq"
            className="rounded-full px-3.5 py-2 text-sm font-bold text-[#1D1A18]/75 transition hover:bg-[#1D1A18]/5 hover:text-[#1D1A18]"
          >
            سوالات متداول
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/site/#blog"
            className="rounded-full border border-[#1D1A18]/12 bg-white px-3.5 py-2 text-xs font-extrabold text-[#0D424D] transition hover:border-[#FE8B03] md:hidden"
          >
            وبلاگ
          </Link>
          <Link
            href="/site/try-now/"
            className="rounded-full bg-[#FE8B03] px-4 py-2 text-xs font-black text-white shadow-[0_10px_24px_-10px_rgba(254,139,3,0.65)] transition hover:bg-[#E57D02] sm:px-5 sm:py-2.5 sm:text-sm"
          >
            شروع کنید
          </Link>
        </div>
      </div>
    </header>
  );
};

export const BlogFooter: React.FC = () => {
  return (
    <footer className="border-t border-[#1D1A18]/8 bg-white pb-12 pt-14">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/site/" className="flex items-center gap-2.5 w-fit">
              <img
                src={assetPath("/brand/icon-512.png")}
                alt="لوگوی نورا"
                width={32}
                height={32}
                className="h-8 w-8 rounded-lg object-contain"
              />
              <span className="text-lg font-black text-[#1D1A18]">نورا</span>
            </Link>
            <p className="mt-3 max-w-xs text-xs leading-6 text-[#1D1A18]/65">
              وبلاگ نورا — مقالات علمی، کاربردی و فارسی بر پایه‌ی پژوهش‌های
              داوری‌شده‌ی PubMed، WHO و راهنماهای معتبر بین‌المللی.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <div className="text-xs font-extrabold text-[#1D1A18]/45">
                دسته‌بندی‌های وبلاگ
              </div>
              <ul className="mt-3 space-y-2.5 text-xs font-bold text-[#1D1A18]/78">
                <li>
                  <Link href="/site/blog/category/weight-management/" className="hover:text-[#FE8B03]">
                    مدیریت وزن و متابولیسم
                  </Link>
                </li>
                <li>
                  <Link href="/site/blog/category/nutrition/" className="hover:text-[#FE8B03]">
                    تغذیه و سلامت غذایی
                  </Link>
                </li>
                <li>
                  <Link href="/site/blog/category/diet-plans/" className="hover:text-[#FE8B03]">
                    الگوهای غذایی و فستینگ
                  </Link>
                </li>
                <li>
                  <Link href="/site/blog/category/sleep/" className="hover:text-[#FE8B03]">
                    خواب و ریتم شبانه‌روزی
                  </Link>
                </li>
                <li>
                  <Link href="/site/blog/category/menstrual-health/" className="hover:text-[#FE8B03]">
                    سلامت زنان و چرخه
                  </Link>
                </li>
                <li>
                  <Link href="/site/blog/category/exercise-hydration/" className="hover:text-[#FE8B03]">
                    ورزش، حرکت و آبرسانی
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-extrabold text-[#1D1A18]/45">
                دسترسی سریع
              </div>
              <ul className="mt-3 space-y-2.5 text-xs font-bold text-[#1D1A18]/78">
                <li>
                  <Link href="/site/#blog" className="hover:text-[#FE8B03]">
                    وبلاگ نورا (صفحه‌ی اصلی)
                  </Link>
                </li>
                <li>
                  <Link href="/site/#short-facts" className="hover:text-[#FE8B03]">
                    ۲۰۰ دانستنی کوتاه علمی
                  </Link>
                </li>
                <li>
                  <Link href="/site/try-now/" className="hover:text-[#FE8B03]">
                    محاسبه‌ی نیاز کالری (شروع کنید)
                  </Link>
                </li>
                <li>
                  <Link href="/site/#features" className="hover:text-[#FE8B03]">
                    معرفی اپلیکیشن نورا
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <div className="text-xs font-extrabold text-[#1D1A18]/45">
                تذکر سلامت و شفافیت
              </div>
              <p className="mt-3 text-[11.5px] leading-6 text-[#1D1A18]/62">
                محتوای مجله‌ی نورا صرفاً آموزشی است، تشخیص یا درمان پزشکی ارائه
                نمی‌دهد و جایگزین پزشک یا متخصص تغذیه نیست.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[#1D1A18]/8 pt-5 text-[11.5px] text-[#1D1A18]/48 sm:flex-row sm:items-center">
          <div>نورا — همراه همیشگی سلامت شما</div>
          <div>تدوین‌شده بر پایه‌ی منابع اولیه و داوری‌شده (PubMed / WHO)</div>
        </div>
      </div>
    </footer>
  );
};
