import { assetPath } from "../../lib/assetPath";
import React from "react";
import { PageId } from "../../types/wireframe";
import { Dotted } from "./Dotted";

interface FooterProps {
  onNavigate: (page: PageId) => void;
  onOpenDownload: () => void;
}

/**
 * Monograph-style minimal editorial footer (inspired by Bürocratik's stark
 * canvas footer with generous bottom clearance for the floating dock).
 */
export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenDownload }) => {
  return (
    <footer
      className="border-t pb-28 pt-12"
      style={{ borderColor: "var(--hairline)" }}
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <img src={assetPath("/brand/logo.svg")} alt="نشان نورا" className="h-5 w-6 object-contain" />
              <span className="text-lg font-black text-ink-1">نورا</span>
            </div>
            <p className="mt-3 max-w-xs text-xs leading-6 text-ink-3">
              دستیار شخصی سلامت برای سفره‌ی ایرانی — بدون تبلیغات، آفلاین‌محور و بر پایه‌ی منابع
              علمی تغذیه و تندرستی.
            </p>
          </div>

          {/* Editorial Vertical Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <div className="text-xs font-extrabold text-ink-4">صفحات</div>
              <ul className="mt-3 space-y-2 text-xs font-bold text-ink-2">
                <li>
                  <button type="button" onClick={() => onNavigate("home")} className="hover:text-teal-brand">
                    صفحه‌ی اصلی
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate("features")} className="hover:text-teal-brand">
                    امکانات واقعی
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate("science")} className="hover:text-teal-brand">
                    علم و ۹ الگوی غذایی
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate("download")} className="hover:text-teal-brand">
                    نسخه‌ها و دریافت
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-extrabold text-ink-4">اعتماد و شفافیت</div>
              <ul className="mt-3 space-y-2 text-xs font-bold text-ink-2">
                <li>
                  <button type="button" onClick={() => onNavigate("privacy")} className="hover:text-teal-brand">
                    سیاست حریم خصوصی
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate("science")} className="hover:text-teal-brand">
                    منابع علمی محاسبات
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenDownload} className="hover:text-teal-brand">
                    کافه‌بازار، مایکت و PWA
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <div className="text-xs font-extrabold text-ink-4">تذکر سلامت</div>
              <p className="mt-3 text-[11.5px] leading-6 text-ink-3">
                نورا ابزار پزشکی نیست، تشخیص یا درمان ارائه نمی‌دهد و جایگزین پزشک یا متخصص تغذیه
                نیست.
              </p>
            </div>
          </div>
        </div>

        <div
          className="mt-10 flex flex-col items-start justify-between gap-2 border-t pt-5 text-[11.5px] text-ink-4 sm:flex-row sm:items-center"
          style={{ borderColor: "var(--hairline)" }}
        >
          <Dotted parts={["نورا (behlife.com)", "تمام اطلاعات کاربران کاملاً محرمانه نگهداری می‌شود"]} />
          <div>وایرفریم تعاملی وب‌سایت نورا — مرحله‌ی بازبینی و تایید</div>
        </div>
      </div>
    </footer>
  );
};
