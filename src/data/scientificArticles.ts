export interface ScientificArticleReference {
  label: string;
  journal: string;
  url: string;
  pmid?: string;
  doi?: string;
}

export interface ScientificArticle {
  id: string;
  category: string;
  title: string;
  summary: string;
  publishedJalali: string;
  readingTimeFa: string;
  coverImage: string;
  coverAlt: string;
  primarySourceLabel: string;
  keywords: string[];
  sections: {
    heading: string;
    body: string;
  }[];
  keyFindings: string[];
  disclaimer: string;
  references: ScientificArticleReference[];
}

/**
 * Curated evidence-based Persian articles grounded strictly in verified,
 * peer-reviewed publications indexed on PubMed / NCBI.
 */
export const SCIENTIFIC_ARTICLES: ScientificArticle[] = [
  {
    id: "mifflin-st-jeor-rmr",
    category: "متابولیسم و انرژی",
    title: "چرا معادله‌ی میفلین–سن‌ژئور دقیق‌ترین تخمین سوخت‌وساز پایه است؟",
    summary:
      "مرور سیستماتیک مقایسه‌ی معادله‌های پیش‌بینی نرخ سوخت‌وساز استراحت (RMR) در بزرگسالان سالم با وزن طبیعی و اضافه‌وزن.",
    publishedJalali: "۲۴ آذر ۱۴۰۵",
    readingTimeFa: "۴ دقیقه مطالعه",
    coverImage: "/meals/breakfast.png",
    coverAlt: "بشقاب صبحانه‌ی متعادل برای شروع انرژی روزانه",
    primarySourceLabel: "J Am Diet Assoc · PubMed PMID 15883556",
    keywords: ["کالری", "سوخت‌وساز", "متابولیسم", "میفلین", "BMR", "RMR", "انرژی", "وزن"],
    sections: [
      {
        heading: "خلاصه‌ی پژوهش",
        body: "در این مرور سیستماتیک که توسط دیوید فرانکنفیلد و همکاران در مجله‌ی انجمن رژیم‌درمانی آمریکا منتشر شد، چند معادله‌ی رایج برای تخمین مصرف انرژی در حالت استراحت (مانند هریس–بندیکت، اوون، سازمان جهانی بهداشت و میفلین–سن‌ژئور) با اندازه‌گیری مستقیم کالری‌سنجی غیرمستقیم مقایسه شدند.",
      },
      {
        heading: "کاربرد عملی در نورا",
        body: "از آنجا که تعیین نیاز روزانه‌ی کالری بدون ابزار آزمایشگاهی نیازمند تخمین مطمئن است، اپلیکیشن نورا از معادله‌ی میفلین–سن‌ژئور به‌عنوان نقطه‌ی شروع علمی استفاده می‌کند و سپس آن را با ضریب تحرک روزانه، هدف کاربر و سقف‌های ایمن کاهش کالری تنظیم می‌نماید.",
      },
    ],
    keyFindings: [
      "معادله‌ی میفلین–سن‌ژئور بیشترین احتمال را برای برآورد RMR در محدوده‌ی ±۱۰٪ مقدار واقعی اندازه‌گیری‌شده داشت.",
      "دقت آن در هر دو گروه بزرگسالان غیرچاق و چاق نسبت به سایر معادله‌های بررسی‌شده پایدارتر گزارش شد.",
      "در تمام معادله‌ها خطای فردی وجود دارد؛ بنابراین پایش روند وزن واقعی در طول زمان اهمیت کلیدی دارد.",
    ],
    disclaimer:
      "این مطلب صرفاً جهت آگاهی علمی ارائه شده و جایگزین ارزیابی بالینی، آزمایش متابولیک یا مشاوره‌ی متخصص تغذیه نیست.",
    references: [
      {
        label:
          "Frankenfield D, Roth-Yousey L, Compher C. Comparison of predictive equations for resting metabolic rate in healthy nonobese and obese adults: a systematic review.",
        journal: "Journal of the American Dietetic Association, 2005;105(5):775-789",
        url: "https://pubmed.ncbi.nlm.nih.gov/15883556/",
        pmid: "15883556",
        doi: "10.1016/j.jada.2005.02.005",
      },
    ],
  },
  {
    id: "dietary-fibre-lancet",
    category: "تغذیه و سلامت گوارش",
    title: "کیفیت کربوهیدرات و فیبر روزانه چه اثری بر طول عمر و بیماری‌ها دارد؟",
    summary:
      "یافته‌های فراتحلیل‌های سفارشی سازمان جهانی بهداشت (WHO) در نشریه‌ی The Lancet پیرامون مصرف روزانه‌ی فیبر و غلات کامل.",
    publishedJalali: "۱۹ آذر ۱۴۰۵",
    readingTimeFa: "۵ دقیقه مطالعه",
    coverImage: "/meals/dinner.png",
    coverAlt: "وعده‌ی غذایی سالم سرشار از سبزیجات، حبوبات و فیبر",
    primarySourceLabel: "The Lancet · WHO · PubMed PMID 30638909",
    keywords: ["فیبر", "کربوهیدرات", "غلات کامل", "گوارش", "تغذیه", "قند", "WHO", "Lancet"],
    sections: [
      {
        heading: "خلاصه‌ی پژوهش",
        body: "اندرو رینولدز و همکاران به سفارش سازمان جهانی بهداشت مجموعه‌ای از مرورهای سیستماتیک و فراتحلیل‌ها را روی داده‌های مشاهده‌ای و کارآزمایی‌های بالینی انجام دادند تا ارتباط میان کیفیت کربوهیدرات، مصرف فیبر غذایی و سلامت عمومی انسان را بسنجند.",
      },
      {
        heading: "چگونه در سفره‌ی ایرانی اجرا کنیم؟",
        body: "افزودن حبوبات (عدس، نخود، لوبیا)، جایگزینی بخشی از نان و برنج تصفیه‌شده با غلات کامل و قرار دادن یک کاسه سالاد یا سبزی خوردن کنار وعده‌های اصلی، ساده‌ترین راه برای نزدیک شدن به بازه‌ی پیشنهادی روزانه است.",
      },
    ],
    keyFindings: [
      "بالاترین میزان مصرف فیبر در مقایسه با کمترین میزان با ۱۵ تا ۳۰ درصد کاهش مرگ‌ومیر کل و مرگ قلبی‌عروقی همراه بود.",
      "بیشترین کاهش خطر در بازه‌ی مصرف روزانه‌ی ۲۵ تا ۲۹ گرم فیبر غذایی مشاهده شد.",
      "در کارآزمایی‌های کنترل‌شده، مصرف بیشتر فیبر با کاهش وزن بدن، فشار خون سیستولیک و کلسترول کل همراه بود.",
    ],
    disclaimer:
      "افراد دارای بیماری‌های خاص گوارشی مانند سندرم روده‌ی تحریک‌پذیر فعال یا بیماری‌های التهابی روده باید افزایش فیبر را با نظر پزشک تنظیم کنند.",
    references: [
      {
        label:
          "Reynolds A, Mann J, Cummings J, Winter N, Mete E, Te Morenga L. Carbohydrate quality and human health: a series of systematic reviews and meta-analyses.",
        journal: "The Lancet, 2019;393(10170):434-445",
        url: "https://pubmed.ncbi.nlm.nih.gov/30638909/",
        pmid: "30638909",
      },
    ],
  },
  {
    id: "sleep-duration-aasm-srs",
    category: "خواب و بازیابی",
    title: "حداقل نیاز خواب بزرگسالان چقدر است و کم‌خوابی چه پیامی دارد؟",
    summary:
      "بیانیه‌ی اجماع مشترک آکادمی پزشکی خواب آمریکا (AASM) و انجمن پژوهش خواب (SRS) درباره‌ی مدت خواب توصیه‌شده برای بزرگسالان.",
    publishedJalali: "۱۲ آذر ۱۴۰۵",
    readingTimeFa: "۴ دقیقه مطالعه",
    coverImage: "/meals/snack.png",
    coverAlt: "میان وعده‌ی سبک و آرام مناسب ریتم شبانه",
    primarySourceLabel: "AASM / SRS · PubMed PMID 26094921",
    keywords: ["خواب", "کم‌خوابی", "استراحت", "بازیابی", "شبانه", "بزرگسالان", "AASM", "SRS"],
    sections: [
      {
        heading: "خلاصه‌ی اجماع علمی",
        body: "گروه تخصصی آکادمی پزشکی خواب آمریکا و انجمن پژوهش خواب پس از بررسی گسترده‌ی مطالعات علمی، توافق کردند که بزرگسالان برای حفظ سلامت مطلوب جسمی و روانی باید به‌طور منظم ۷ ساعت یا بیشتر در شب بخوابند.",
      },
      {
        heading: "نقش نظم خواب در کنار تغذیه",
        body: "کم‌خوابی مزمن نه‌تنها تمرکز و انرژی روزانه را کاهش می‌دهد، بلکه با پیامدهای متابولیک و قلبی‌عروقی مرتبط است. به همین دلیل نورا پایش خواب را در کنار تغذیه و فعالیت بدنی قرار داده است.",
      },
    ],
    keyFindings: [
      "توصیه‌ی پایه برای بزرگسالان: دست‌کم ۷ ساعت خواب منظم در هر شب.",
      "خواب کوتاهِ مداوم (کمتر از ۷ ساعت) با افزایش خطر اضافه‌وزن، دیابت، فشار خون بالا، بیماری قلبی و افسردگی مرتبط است.",
      "نیاز دقیق خواب می‌تواند بر اساس شرایط فردی، سن و وضعیت سلامت کمی متفاوت باشد.",
    ],
    disclaimer:
      "در صورت خروپف شدید، وقفه‌ی تنفسی حین خواب یا بی‌خوابی طولانی‌مدت، مراجعه به پزشک متخصص خواب ضروری است.",
    references: [
      {
        label:
          "Watson NF, Badr MS, Belenky G, et al. Joint Consensus Statement of the American Academy of Sleep Medicine and Sleep Research Society on the Recommended Amount of Sleep for a Healthy Adult.",
        journal: "Sleep, 2015",
        url: "https://pubmed.ncbi.nlm.nih.gov/26094921/",
        pmid: "26094921",
      },
    ],
  },
  {
    id: "mediterranean-diet-predimed",
    category: "الگوهای غذایی و قلب",
    title: "رژیم مدیترانه‌ای و پیشگیری از حوادث قلبی‌عروقی در کارآزمایی PREDIMED",
    summary:
      "نتایج بازتحلیل رسمی کارآزمایی تصادفی‌شده‌ی چندمرکزی روی ۷٬۴۴۷ شرکت‌کننده با روغن زیتون فرابکر و مغزها.",
    publishedJalali: "۵ آذر ۱۴۰۵",
    readingTimeFa: "۵ دقیقه مطالعه",
    coverImage: "/meals/lunch.png",
    coverAlt: "وعده‌ی ناهار مدیترانه‌ای با تعادل پروتئین و سبزیجات",
    primarySourceLabel: "N Engl J Med · PubMed PMID 29897866",
    keywords: ["مدیترانه‌ای", "رژیم", "قلب", "روغن زیتون", "مغزها", "PREDIMED", "NEJM", "تغذیه"],
    sections: [
      {
        heading: "خلاصه‌ی کارآزمایی بالینی",
        body: "مطالعه‌ی چندمرکزی PREDIMED در اسپانیا روی ۷٬۴۴۷ نفر (۵۵ تا ۸۰ ساله) با خطر بالای قلبی‌عروقی و بدون سابقه‌ی بیماری قلبی انجام شد. شرکت‌کنندگان به سه گروه تقسیم شدند: رژیم مدیترانه‌ای با روغن زیتون فرابکر، رژیم مدیترانه‌ای با مغزها و گروه کنترل با توصیه‌ی رژیم کم‌چرب.",
      },
      {
        heading: "اهمیت بازتحلیل سال ۲۰۱۸",
        body: "نسخه‌ی ۲۰۱۸ در نشریه‌ی پزشکی نیوانگلند پس از اصلاح جزئیات آماری و تصادفی‌سازی منتشر شد و نشان داد نتیجه‌ی اصلی پژوهش درباره کاهش حوادث بزرگ قلبی‌عروقی همچنان پایدار است.",
      },
    ],
    keyFindings: [
      "رژیم مدیترانه‌ای همراه با روغن زیتون فرابکر با کاهش ۳۱ درصدی خطر حوادث اصلی قلبی‌عروقی همراه بود (HR: 0.69).",
      "رژیم مدیترانه‌ای همراه با مغزهای خوراکی با کاهش ۲۸ درصدی خطر همراه بود (HR: 0.72).",
      "میانه‌ی پیگیری شرکت‌کنندگان در این مطالعه ۴٫۸ سال بوده است.",
    ],
    disclaimer:
      "نتایج این پژوهش در افراد دارای خطر بالای قلبی‌عروقی ثبت شده و تنظیم رژیم درمانی همیشه باید زیر نظر پزشک یا متخصص تغذیه انجام شود.",
    references: [
      {
        label:
          "Estruch R, Ros E, Salas-Salvadó J, et al. Primary Prevention of Cardiovascular Disease with a Mediterranean Diet Supplemented with Extra-Virgin Olive Oil or Nuts.",
        journal: "New England Journal of Medicine, 2018;378(25):e34",
        url: "https://pubmed.ncbi.nlm.nih.gov/29897866/",
        pmid: "29897866",
      },
    ],
  },
];
