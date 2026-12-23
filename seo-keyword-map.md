# نقشه‌ی کلیدواژه‌ها و معماری خوشه‌ای محتوا (Keyword-to-Article Map) — مجله‌ی نورا

این نقشه بر پایه‌ی داده‌های واقعی Google Autocomplete فارسی (`hl=fa&gl=ir`) و تحلیل رقبا طراحی شده است تا از **هم‌نوع‌خواری کلیدواژه‌ها (Keyword Cannibalization)** جلوگیری کند. هر مقاله دقیقاً **یک قصد جستجوی اصلی و یک URL یکتا** دارد.

> **تصمیم معماری URL برای GitHub Pages:** با توجه به خروجی ایستای Next.js (`STATIC_EXPORT=true` با `trailingSlash: true`) و میزبانی روی GitHub Pages در سیستم‌های ویندوزی، نامک‌های (Slug) انگلیسی کوتاه و خوانا انتخاب شده‌اند تا از مشکلات رمزگذاری درصد (`%D9%88...`) در مسیرهای فایل و اشتراک‌گذاری لینک جلوگیری شود. عنوان، متا تایتل، متا دیسکریپشن، H1 و تمامی لینک‌های داخلی کاملاً فارسی هستند.

---

## دسته‌بندی‌های مجله‌ی نورا (۶ هاب اصلی)

| شناسه دسته (`category`) | نام فارسی | آدرس هاب دسته |
|---|---|---|
| `weight-management` | مدیریت وزن و متابولیسم | `/site/blog/category/weight-management/` |
| `nutrition` | تغذیه و سلامت غذایی | `/site/blog/category/nutrition/` |
| `diet-plans` | الگوهای غذایی و فستینگ | `/site/blog/category/diet-plans/` |
| `sleep` | خواب و ریتم شبانه‌روزی | `/site/blog/category/sleep/` |
| `menstrual-health` | سلامت زنان و چرخه قاعدگی | `/site/blog/category/menstrual-health/` |
| `exercise-hydration` | ورزش، حرکت و آبرسانی | `/site/blog/category/exercise-hydration/` |

---

## جدول جامع ۱۸ مقاله‌ی پیاده‌سازی‌شده (۵ ستون + ۱۳ مقاله‌ی پشتیبان و مقایسه‌ای)

> **راهنمای ستون «فرصت جستجو»:** چون ابزار حجم جستجوی عددی متصل نبود، این ستون **ارزیابی کیفی** است (بسیار بالا / بالا / متوسط رو به بالا) بر اساس گستردگی پیشنهادهای Google Autocomplete و حضور پررنگ رقبا.

| # | خوشه | نوع | کلیدواژه‌ی اصلی | کلیدواژه‌های فرعی | قصد جستجو | فرصت (کیفی) | رقابت (کیفی) | رقبای اصلی | نامک URL (`/site/blog/.../`) | اولویت | اتصال به قابلیت نورا |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ۱ | `weight-management` | **ستون (Pillar)** | کاهش وزن اصولی | کسری کالری چیست، کاهش وزن اصولی در ماه چقدر است، رژیم لاغری ایمن | اطلاعاتی جامع | بسیار بالا | بالا | kermany, limoome, ghafaridiet | `calorie-deficit-weight-loss-guide` | P1 | شروع کنید (محاسبه کالری)، ثبت غذا |
| ۲ | `weight-management` | پشتیبان | محاسبه BMR و TDEE | محاسبه bmr آنلاین، فرمول میفلین سن ژئور، محاسبه bmi و محدودیت‌های آن | ابزاری / اطلاعاتی | بسیار بالا | بالا | badanfit, pinobaby, darukade | `bmr-tdee-mifflin-st-jeor-guide` | P1 | شروع کنید (`/site/try-now/`) |
| ۳ | `weight-management` | پشتیبان / حل مسئله | استپ وزنی چیست | دلایل توقف کاهش وزن، سازگاری متابولیک، خروج از استپ وزنی | حل مسئله | بسیار بالا | متوسط-بالا | kermany, limoome, darukade | `weight-loss-plateau-causes-solutions` | P1 | نمودارهای آمار و روند وزن |
| ۴ | `weight-management` | پشتیبان | افزایش وزن سالم | چگونه افزایش وزن سالم داشته باشیم، رژیم چاقی اصولی | اطلاعاتی / راهنما | متوسط-بالا | متوسط | ghafaridiet, fitamin | `healthy-weight-gain-guide` | P2 | ثبت غذا و هدف مازاد کالری ایمن |
| ۵ | `nutrition` | **ستون (Pillar)** | رژیم غذایی سالم | پروتئین روزانه مورد نیاز، فیبر غذایی چیست، چربی سالم و کربوهیدرات | اطلاعاتی جامع | بسیار بالا | بالا | limoome, kermany, darukade | `balanced-nutrition-macronutrients-guide` | P1 | ثبت درشت‌مغذی‌ها و فیبر روزانه |
| ۶ | `nutrition` | کاربردی | شام رژیمی سیر کننده | صبحانه سالم برای لاغری، شام رژیمی چی بخورم، ایده‌ی غذای ایرانی سالم | کاربردی / وعده | بالا | متوسط | ghafaridiet, limoome | `satiety-breakfast-dinner-iranian-guide` | P1 | ابزار «چی بخورم؟» |
| ۷ | `nutrition` | حل مسئله / پرسش | خوردن احساسی | هوس شیرینی نشانه چیست، کنترل پرخوری عصبی، گرسنگی واقعی و احساسی | اطلاعاتی / حل مسئله | بالا | متوسط | doctoreto, paziresh24 | `emotional-eating-sugar-cravings-guide` | P2 | ثبت آگاهانه‌ی وعده‌ها |
| ۸ | `nutrition` | تخصصی / فرصت کشف‌شده | مقاومت به انسولین چیست | استرس و چاقی شکم، سلامت گوارش و فیبر، کورتیزول و متابولیسم | اطلاعاتی عمیق | بسیار بالا | متوسط | doctoreto, paziresh24 | `insulin-resistance-stress-gut-health-guide` | P1 | پایش تغذیه، خواب و فعالیت |
| ۹ | `diet-plans` | **ستون (Pillar)** | رژیم مدیترانه ای چیست | رژیم دش چیست، رژیم مایند چیست، مقایسه رژیم مدیترانه ای و دش | مقایسه‌ای جامع | بسیار بالا | متوسط-بالا | limoome, kermany | `mediterranean-dash-mind-diet-comparison` | P1 | بخش الگوهای غذایی / کشف |
| ۱۰ | `diet-plans` | پشتیبان عمیق | رژیم فستینگ چیست | روزه داری متناوب ۱۶:۸، فستینگ و خواب، فستینگ در زنان | اطلاعاتی جامع | بسیار بالا | بالا | doctoreto, paziresh24, limoome | `intermittent-fasting-scientific-guide` | P1 | پایشگر فستینگ نورا |
| ۱۱ | `diet-plans` | مقایسه‌ای | رژیم کم کربوهیدرات چیست | رژیم پرپروتئین، رژیم گیاهخواری، مقایسه رژیم‌های محبوب | مقایسه‌ای | بالا | بالا | kermany, ghafaridiet | `low-carb-high-protein-vegetarian-comparison` | P2 | انتخاب الگوی غذایی |
| ۱۲ | `sleep` | **ستون (Pillar)** | بهداشت خواب چیست | ریتم شبانه روزی چیست، راهکارهای خواب عمیق، تنظیم ساعت بیولوژیک | اطلاعاتی جامع | بالا | متوسط | paziresh24, actoverco, darukade | `sleep-hygiene-circadian-rhythm-guide` | P1 | پایشگر خواب نورا |
| ۱۳ | `sleep` | پرسش‌محور | کم خوابی و چاقی | کم خوابی باعث چاقی میشود، گرلین و لپتین، بی‌خوابی و اشتها | اطلاعاتی / علمی | بالا | متوسط | tebinja, doctoreto | `sleep-deprivation-weight-appetite-hormones` | P2 | همبستگی خواب و تغذیه |
| ۱۴ | `menstrual-health` | **ستون (Pillar)** | چرخه قاعدگی چند روز است | فازهای چرخه قاعدگی، تغذیه در دوران پریود، ورزش در دوران قاعدگی | اطلاعاتی جامع | بسیار بالا | بالا | impo.app, liom.app, helloclue | `menstrual-cycle-phases-complete-guide` | P1 | پایشگر چرخه قاعدگی |
| ۱۵ | `menstrual-health` | پرسش‌محور | سندرم پیش از قاعدگی چیست | نامنظمی قاعدگی نشانه چیست، علائم PMS، چه زمانی به پزشک مراجعه کنیم | اطلاعاتی / هشدار | بسیار بالا | بالا | impo.app, doctoreto | `pms-symptoms-irregular-periods-guide` | P1 | ثبت علائم در چرخه قاعدگی |
| ۱۶ | `exercise-hydration` | پرسش‌محور | تعداد قدم روزانه | پیاده روی برای لاغری، آیا ۱۰ هزار قدم لازم است، پیاده‌روی پس از غذا | اطلاعاتی / عددی | بسیار بالا | متوسط | fitamin, shafaqna | `walking-daily-steps-weight-loss-guide` | P1 | پایشگر فعالیت و قدم‌ها |
| ۱۷ | `exercise-hydration` | مقایسه‌ای | تمرین قدرتی یا هوازی | تمرین قدرتی در خانه، ریکاوری بعد از ورزش، پروتئین و عضله‌سازی | مقایسه‌ای / راهنما | بالا | متوسط-بالا | fitamin, gishasport | `strength-vs-cardio-exercise-recovery-guide` | P2 | پایشگر ورزش نورا |
| ۱۸ | `exercise-hydration` | کاربردی | میزان آب روزانه | علائم کم آبی بدن، الکترولیت چیست، باورهای نادرست آب | اطلاعاتی / کاربردی | بسیار بالا | متوسط | darukade, fitco, kermany | `daily-water-intake-hydration-electrolytes-guide` | P1 | پایشگر آب نورا |

---

## نقشه‌ی لینک‌سازی داخلی (Internal Linking Graph)

- **از مقالات ستون (Pillars) به مقالات پشتیبان:** هر ستون حداقل به ۲ تا ۴ مقاله‌ی هم‌خوشه و ۲ مقاله‌ی بین‌خوشه‌ای مرتبط لینک می‌دهد (مثال: `calorie-deficit-weight-loss-guide` → `bmr-tdee-mifflin-st-jeor-guide`، `weight-loss-plateau-causes-solutions`، `sleep-deprivation-weight-appetite-hormones`، `balanced-nutrition-macronutrients-guide`).
- **از ۲۰۰ دانستنی کوتاه به مقالات کامل:** داخل مودال هر دانستنی کوتاه در صفحه‌ی اصلی (`BlogPreviewSection.tsx`)، پیوند مستقیم به مقاله‌ی ستون/مرتبط آن دسته قرار گرفته است.
- **از مقالات به ابزارهای تبدیل (Conversion CTA):**
  - مقالات مدیریت وزن/متابولیسم → `/site/try-now/` (محاسبه‌گر رایگان مبتنی بر میفلین–سن‌ژئور)
  - مقالات سایر حوزه‌ها → `/site/#features` (آشنایی با امکانات اپلیکیشن نورا) و دانلود اپلیکیشن
- **عدم تداخل با `ScientificArticlesSection`:** ۴ خلاصه‌مقاله‌ی کوتاه صفحه‌ی اصلی (`PMID 15883556`, `30638909`, `26094921`, `29897866`) با پیوند مستقیم به مقالات کامل متناظر در مجله تقویت می‌شوند.
