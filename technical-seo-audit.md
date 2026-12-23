# گزارش ممیزی سئوی فنی (Technical SEO Audit) — وب‌سایت و مجله‌ی نورا

> **تاریخ ممیزی و پیاده‌سازی:** ۱ دی ۱۴۰۵ (22 دسامبر 2026)  
> **دامنه‌ی هدف:** `https://saharerfanwork-dot.github.io/noura-website` (`STATIC_EXPORT=true`, `trailingSlash: true`)  
> **وضعیت:** تمامی اصلاحات پیاده‌سازی شده و در انتظار تأیید نهایی شما برای commit/deploy هستند.

---

## ۱. یافته‌های اولیه‌ی پیش از اصلاح

| بخش | وضعیت قبلی | ریسک / محدودیت سئو |
|---|---|---|
| **معماری وبلاگ** | تنها ۴ خلاصه‌ی مودال (`ScientificArticlesSection`) و ۲۰۰ دانستنی کوتاه در مودال صفحه‌ی اصلی وجود داشت | نبود URL مستقل قابل ایندکس برای هر مقاله و دسته‌بندی |
| **متادیتای صفحات `/site/*`** | `app/site/page.tsx` و `try-now/page.tsx` فاقد `title`/`description`/`canonical`/`openGraph` اختصاصی بودند و عنوان پیش‌فرض wireframe از `app/layout.tsx` به ارث می‌رسید | نمایش عنوان «Interactive Website Wireframe & Device Studio» در نتایج جستجو |
| **جهت زبان اولیه (`dir="rtl"`)** | تنها از طریق `useEffect` سمت کلاینت اعمال می‌شد | عدم حضور صفت `dir="rtl"` در HTML اولیه‌ی تحویلی به خزنده‌ها |
| **داده‌های ساخت‌یافته (JSON-LD)** | وجود نداشت | از دست دادن فرصت درک ساختار مقاله، FAQ، مسیر صفحه و سازمان توسط گوگل |
| **نقشه سایت (`sitemap.xml`)** | وجود نداشت | کشف کندتر یا ناقص صفحات در موتورهای جستجو |
| **فایل `robots.txt`** | وجود نداشت | نبود ارجاع رسمی به `sitemap.xml` |
| **لینک‌سازی داخلی** | پیوندهای ناوبری صفحه‌ی اصلی همگی دکمه‌های جاوااسکریپتی اسکرول (`<button>`) بودند | دشواری کشف مسیرهای مستقل برای خزنده‌های موتور جستجو |
| **اتصال به Google Search Console و Analytics** | هیچ تگ `google-site-verification`، `gtag` یا `GTM` در مخزن وجود ندارد | نبود داده‌ی واقعی Impression / CTR / Core Web Vitals میدانی |

---

## ۲. اصلاحات فنی پیاده‌سازی‌شده

### الف) معماری کامل مجله با خروجی ایستای Next.js
- `src/data/blog/types.ts` و `src/data/blog/index.ts` + ۶ فایل داده‌ی خوشه‌ای (`weightManagement.ts`، `nutrition.ts`، `dietPlans.ts`، `sleep.ts`، `menstrualHealth.ts`، `exerciseHydration.ts`) برای **۱۸ مقاله‌ی کامل و مستند**
- `/site/blog/` (`app/site/blog/page.tsx` + `BlogIndexClient.tsx`) — صفحه‌ی اصلی مجله با جستجوی فارسی زنده (نرمال‌سازی `ي/ی`، `ك/ک` و نیم‌فاصله)، فیلتر دسته، مقاله‌ی ویژه و لینک‌های واقعی `<Link>`
- `/site/blog/category/[category]/` (`app/site/blog/category/[category]/page.tsx`) — ۶ هاب دسته‌بندی ایستا با `generateStaticParams()`
- `/site/blog/[slug]/` (`app/site/blog/[slug]/page.tsx`) — ۱۸ صفحه‌ی مقاله‌ی مستقل با `generateStaticParams()` و فهرست مطالب، جداول ریسپانسیو، FAQ دسترس‌پذیر (`<details>/<summary>`)، بخش منابع علمی و لینک‌های مرتبط
- **تصمیم معماری URL:** نامک‌های انگلیسی کوتاه و توصیفی با `trailingSlash: true` انتخاب شدند تا در خروجی ایستای Next.js روی Windows و GitHub Pages از مشکلات `%D9%88...` جلوگیری شود؛ تمامی متاها، عنوان‌ها، H1 و لینک‌های داخلی فارسی هستند.

### ب) متادیتا، Canonical و Open Graph
- ایجاد ماژول متمرکز `src/lib/seo.ts` با ثابت `SITE_URL` (قابل تغییر از طریق متغیر محیطی `NEXT_PUBLIC_SITE_URL` هنگام اتصال دامنه‌ی اختصاصی) و توابع `canonicalUrl()` و `absoluteAssetUrl()`
- ایجاد `app/site/layout.tsx` با پوشش `dir="rtl" lang="fa"` سمت سرور، متادیتای پیش‌فرض فارسی و اسکریپت‌های `Organization` و `WebSite`
- افزودن متادیتای یکتا (`title`، `description`، `canonical`، `openGraph`، `twitter`، `robots`) برای:
  - `/site/`
  - `/site/try-now/`
  - `/site/blog/`
  - تمام ۶ صفحه‌ی دسته‌بندی
  - تمام ۱۸ صفحه‌ی مقاله

### پ) داده‌های ساخت‌یافته (JSON-LD) معتبر و صادقانه
- `Organization` و `WebSite` در `app/site/layout.tsx`
- `Blog` و `BreadcrumbList` در `/site/blog/`
- `CollectionPage` و `BreadcrumbList` در `/site/blog/category/[category]/`
- `BlogPosting` (با `citation` به لینک‌های واقعی PubMed و نویسنده‌ی سازمانی واقعی `تیم تحریریه علمی نورا` بدون هیچ نام پزشک جعلی یا امتیاز ساختگی!) + `BreadcrumbList` + `FAQPage` (دقیقاً منطبق با پرسش‌وپاسخ‌های قابل مشاهده در صفحه) در `/site/blog/[slug]/`

### ت) نقشه سایت XML و `robots.txt`
- ایجاد `scripts/generate-sitemap.mjs` متصل به اسکریپت `npm run build` (`node scripts/generate-sitemap.mjs && next build`) تا `public/sitemap.xml` همواره به‌صورت خودکار با **۲۷ آدرس ایندکس‌پذیر** (۳ صفحه‌ی اصلی/مجله/شروع + ۶ دسته + ۱۸ مقاله) به‌روز باشد
- ایجاد `public/robots.txt` با مجوز ایندکس، منع مسیرهای فیلتر پارامتری (`/site/?*`) و معرفی `Sitemap`

### ث) لینک‌سازی داخلی و دسترس‌پذیری
- افزودن پیوند `<Link href="/site/blog/">` در `Header.tsx` (دسکتاپ و موبایل)، `Footer.tsx`، `ScientificArticlesSection.tsx` و `BlogPreviewSection.tsx`
- اتصال متقابل داخل مودال هر یک از ۲۰۰ دانستنی کوتاه به مقاله‌ی مرجع متناظر در مجله
- نمایش ۳ دانستنی کوتاه مرتبط در پایین هر مقاله‌ی مجله با لینک مستقیم به PubMed
- رعایت سلسله‌مراتب درست `<h1>` → `<h2>` → `<h3>`، `alt` توصیفی روی تمام تصاویر، `loading="lazy"` روی تصاویر غیربحرانی، ابعاد ثابت `aspect-[16/10]` / `aspect-[16/9]` برای جلوگیری از CLS و `overflow-x-auto` روی جداول موبایل

---

## ۳. محدودیت‌های باقی‌مانده و گام‌های پیشنهادی پس از استقرار

1. **Google Search Console و Analytics:** هیچ اکانت یا تگی در حال حاضر متصل نیست. پس از تأیید نهایی و استقرار روی GitHub Pages (یا دامنه‌ی اختصاصی):
   - مالکیت دامنه را در Google Search Console از طریق HTML tag (`verification.google`) یا رکورد DNS تأیید کنید.
   - آدرس `sitemap.xml` را ثبت کنید تا ایندکس ۲۷ صفحه رصد شود.
   - برای پایش Core Web Vitals میدانی، یک ابزار سبک مانند Plausible/Umami یا GA4 (مطابق سیاست حریم خصوصی نورا) اضافه کنید.
2. **بازبینی بالینی مستقل:** مقالات با استناد مستقیم به منابع اولیه PubMed/WHO تهیه شده‌اند؛ برای بیشترین امتیاز E-E-A-T توصیه می‌شود پیش از اتصال دامنه‌ی تجاری، یک متخصص تغذیه یا پزشک دارای پروانه‌ی واقعی متن‌ها را بازبینی و امضا کند.
3. **اتصال دامنه‌ی اختصاصی:** در حال حاضر آدرس canonical برابر `https://saharerfanwork-dot.github.io/noura-website/` است؛ هنگام خرید دامنه‌ی نهایی (مثلاً `noura.ir`) تنها کافی است `NEXT_PUBLIC_SITE_URL` در GitHub Actions تنظیم و `public/robots.txt` به‌روزرسانی شود.
4. **تصاویر اختصاصی مقالات:** برای حفظ یکپارچگی بصری و سرعت لود، مقالات از مجموعه‌ی ۱۸ تصویر ادیتوریال بهینه‌شده‌ی موجود (`800×500`) استفاده می‌کنند. در مراحل بعد می‌توان برای هر ۵ مقاله‌ی مرجع تصویر اختصاصی با نسبت `16:9` جایگزین کرد.
5. **اتصال به صفحات فرعی موجود:** صفحات `/site/features/`، `/site/science/`، `/site/league/`، `/site/privacy/` و `/site/download/` خارج از محدوده‌ی تغییر این تسک نگه داشته شدند و پس از جداسازی کامل از `SiteApp` می‌توانند در فاز بعد به `sitemap.xml` اضافه شوند.
