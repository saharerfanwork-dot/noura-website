import React from "react";
import { assetPath } from "../../lib/assetPath";
import { PageId } from "../../types/wireframe";

interface FooterProps {
  onNavigate: (page: PageId) => void;
  onOpenDownload: () => void;
}

/**
 * Clean editorial marketing footer for Nora.
 */
export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenDownload }) => {
  const scrollSection = (sectionId: string) => {
    onNavigate("home");
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  return (
    <footer className="border-t border-[#1D1A18]/8 bg-white pb-12 pt-14">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <img
                src={assetPath("/brand/icon-512.png")}
                alt="لوگوی نورا"
                className="h-8 w-8 rounded-lg object-contain"
              />
              <span className="text-lg font-black text-[#1D1A18]">نورا</span>
            </div>
            <p className="mt-3 max-w-xs text-xs leading-6 text-[#1D1A18]/65">
              همراه همیشگی سلامت شما — یک اپلیکیشن آرام، فارسی و علمی برای
              مدیریت تغذیه، خواب، چرخه، فستینگ، آب و فعالیت روزانه.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <div className="text-xs font-extrabold text-[#1D1A18]/45">
                بخش‌ها
              </div>
              <ul className="mt-3 space-y-2.5 text-xs font-bold text-[#1D1A18]/78">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollSection("features")}
                    className="hover:text-[#FE8B03]"
                  >
                    امکانات نورا
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollSection("how-it-works")}
                    className="hover:text-[#FE8B03]"
                  >
                    چگونه کار می‌کند؟
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollSection("app-preview")}
                    className="hover:text-[#FE8B03]"
                  >
                    پیش‌نمایش اپلیکیشن
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollSection("blog")}
                    className="hover:text-[#FE8B03]"
                  >
                    وبلاگ نورا
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollSection("short-facts")}
                    className="hover:text-[#FE8B03]"
                  >
                    دانستنی‌های کوتاه
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-extrabold text-[#1D1A18]/45">
                شروع و اعتماد
              </div>
              <ul className="mt-3 space-y-2.5 text-xs font-bold text-[#1D1A18]/78">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("try-now")}
                    className="hover:text-[#FE8B03]"
                  >
                    شروع کنید | Try Now
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("privacy")}
                    className="hover:text-[#FE8B03]"
                  >
                    حریم خصوصی
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollSection("faq")}
                    className="hover:text-[#FE8B03]"
                  >
                    سوالات متداول
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenDownload}
                    className="hover:text-[#FE8B03]"
                  >
                    دریافت اپلیکیشن
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <div className="text-xs font-extrabold text-[#1D1A18]/45">
                تذکر سلامت
              </div>
              <p className="mt-3 text-[11.5px] leading-6 text-[#1D1A18]/62">
                نورا ابزار پزشکی نیست، تشخیص یا درمان ارائه نمی‌دهد و جایگزین
                پزشک یا متخصص تغذیه نیست.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[#1D1A18]/8 pt-5 text-[11.5px] text-[#1D1A18]/48 sm:flex-row sm:items-center">
          <div>نورا — همراه همیشگی سلامت شما</div>
          <div>تمام محاسبات وب‌سایت به‌صورت محلی روی مرورگر شما انجام می‌شوند</div>
        </div>
      </div>
    </footer>
  );
};
