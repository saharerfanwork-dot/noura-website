import type { DailyDoseFact } from "../dailyDoseTypes";

export const DAILY_SLEEP_FACTS: DailyDoseFact[] = [
  {
    id: "dd-sleep-01",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "بیشتر بزرگسالان به هفت ساعت خواب نیاز دارند",
    fact: "توصیه‌ی رسمی متخصصان خواب این است که بیشتر بزرگسالان برای سلامت جسم و تمرکز روزانه، دست‌کم ۷ ساعت در شب بخوابند.",
    explanation:
      "نیاز به خواب میان آدم‌ها کمی فرق می‌کند، اما خواب منظم کمتر از ۷ ساعت به‌تدریج روی حال‌وهوا، حافظه، سیستم دفاعی بدن و انرژی روزانه اثر می‌گذارد. خواب کافی کمک می‌کند بدن و مغز فرصت ترمیم و بازیابی واقعی پیدا کنند.",
    practicalTip:
      "اگر معمولاً ۶ ساعت می‌خوابید، فقط ۳۰ دقیقه زودتر به رختخواب بروید و بعد از یک هفته میزان سرحالی صبح خود را مقایسه کنید.",
    caution:
      "اگر با وجود ۷ تا ۹ ساعت خواب باز هم در طول روز خیلی خواب‌آلود هستید، بهتر است با پزشک مشورت کنید.",
    illustration: "sleep-pillow",
    sourceName: "Recommended Amount of Sleep for a Healthy Adult",
    sourceOrg: "AASM / SRS · PubMed",
    sourceUrl: "https://pubmed.ncbi.nlm.nih.gov/26039963/",
    sourceTypeFa: "پژوهش داوری‌شده PubMed",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["مدت خواب", "هفت ساعت خواب", "خواب بزرگسالان", "سلامت جسم"],
    featured: true,
  },
  {
    id: "dd-sleep-02",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "چرا قهوه‌ی عصر خواب شب را سبک می‌کند؟",
    fact: "کافئین با بستن موقت پیام‌های خستگی در مغز، شما را سرحال‌تر نگه می‌دارد و اثرش ممکن است ساعت‌ها در بدن باقی بماند.",
    explanation:
      "در طول روز ماده‌ای طبیعی در مغز جمع می‌شود که کم‌کم حس خواب‌آلودگی می‌آورد. کافئین جلوی حس‌شدن این پیام را می‌گیرد، پس حتی اگر شب به خواب بروید، ممکن است خوابتان سبک‌تر شود یا چند بار بیدار شوید.",
    practicalTip:
      "برای رفع خستگی عصر، به‌جای قهوه یک لیوان آب خنک، قدم‌زدن کوتاه یا چند دقیقه کشش سبک را امتحان کنید.",
    illustration: "coffee-moon",
    sourceName: "Caffeine",
    sourceOrg: "MedlinePlus",
    sourceUrl: "https://medlineplus.gov/caffeine.html",
    sourceTypeFa: "مرجع عمومی MedlinePlus",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["قهوه عصر", "کافئین", "خواب سبک", "بی‌خوابی شبانه"],
  },
  {
    id: "dd-sleep-03",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "کی باید کافئین را قبل از خواب قطع کنیم؟",
    fact: "بسیاری از راهنماها پیشنهاد می‌کنند حدود ۶ تا ۸ ساعت پیش از خواب کافئین را کنار بگذارید، هرچند حساسیت آدم‌ها متفاوت است.",
    explanation:
      "بدن بعضی‌ها کافئین را سریع‌تر دفع می‌کند و عده‌ای دیگر تا دیروقت اثرش را روی ضربان قلب و بی‌قراری حس می‌کنند. وقتی آخرین فنجان قهوه را به اوایل روز منتقل کنید، مغز فرصت بیشتری برای آرام‌شدن طبیعی در شب دارد.",
    practicalTip:
      "اگر ساعت ۱۱ شب می‌خوابید، آخرین قهوه یا چای پررنگ را حوالی ساعت ۲ تا ۴ عصر بنوشید و تغییر خواب‌تان را بسنجید.",
    caution:
      "اگر بعدازظهر دچار اضطراب یا تپش قلب می‌شوید، ممکن است لازم باشد کافئین را زودتر قطع یا مقدارش را کمتر کنید.",
    illustration: "coffee-moon",
    sourceName: "How to fall asleep faster and sleep better",
    sourceOrg: "NHS",
    sourceUrl:
      "https://www.nhs.uk/live-well/sleep-and-tiredness/how-to-get-to-sleep/",
    sourceTypeFa: "راهنمای رسمی NHS",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["زمان قطع کافئین", "قهوه قبل خواب", "بهداشت خواب", "ساعت خواب"],
    featured: true,
  },
  {
    id: "dd-sleep-04",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "سقف ایمن کافئین روزانه چقدر است؟",
    fact: "برای بیشتر بزرگسالان سالم، مصرف حداکثر ۴۰۰ میلی‌گرم کافئین در روز ایمن در نظر گرفته می‌شود؛ حدود ۳ تا ۴ فنجان قهوه‌ی معمولی.",
    explanation:
      "مقدار کافئین بسته به نوع دانه، روش دم‌کردن و اندازه‌ی لیوان خیلی فرق می‌کند و قهوه‌های کافه‌ای گاهی از یک فنجان خانگی بسیار قوی‌ترند. ماندن زیر این سقف کمک می‌کند احتمال بی‌خوابی، بی‌قراری و تپش قلب کمتر شود.",
    practicalTip:
      "به‌جای فقط شمردن فنجان‌ها، به اندازه‌ی لیوان و قوی‌بودن نوشیدنی در طول روز هم توجه کنید.",
    caution:
      "در دوران بارداری، شیردهی، بیماری‌های قلبی یا هنگام مصرف بعضی داروها، سقف مناسب کافئین کمتر است و باید با پزشک مشورت شود.",
    illustration: "coffee-moon",
    sourceName: "Caffeine",
    sourceOrg: "MedlinePlus",
    sourceUrl: "https://medlineplus.gov/caffeine.html",
    sourceTypeFa: "مرجع عمومی MedlinePlus",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["سقف کافئین", "۴۰۰ میلی‌گرم کافئین", "قهوه روزانه", "تپش قلب"],
  },
  {
    id: "dd-sleep-05",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "نور گوشی چطور وقت خواب را عقب می‌اندازد؟",
    fact: "نور روشن صفحه‌نمایش در شب به مغز پیام «هنوز روز است» می‌دهد و ممکن است ترشح هورمون خواب را به تأخیر بیندازد.",
    explanation:
      "علاوه بر نور آبی و روشن صفحه، خبرها، پیام‌ها و ویدیوهای پشت‌سرهم هم ذهن را فعال و هوشیار نگه می‌دارند. این دو عامل کنار هم باعث می‌شوند حتی وقتی جسم‌تان خسته است، دیرتر چشمانتان گرم شود.",
    practicalTip:
      "اگر می‌توانید، ۳۰ تا ۶۰ دقیقه پیش از خواب گوشی را در حالت بی‌صدا و کمی دورتر از تخت بگذارید.",
    illustration: "phone-night",
    sourceName: "How to fall asleep faster and sleep better",
    sourceOrg: "NHS",
    sourceUrl:
      "https://www.nhs.uk/live-well/sleep-and-tiredness/how-to-get-to-sleep/",
    sourceTypeFa: "راهنمای رسمی NHS",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["نور گوشی", "نور آبی", "هورمون خواب", "موبایل قبل خواب"],
  },
  {
    id: "dd-sleep-06",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "چرت کوتاه مفید است یا دشمن خواب شب؟",
    fact: "یک چرت کوتاه ۱۰ تا ۲۰ دقیقه‌ای زودتر در روز می‌تواند هوشیاری را برگرداند، اما چرت‌های طولانی و دیروقت خواب شب را برهم می‌زند.",
    explanation:
      "وقتی چرت از حدود نیم‌ساعت طولانی‌تر یا به عصر نزدیک‌تر شود، ممکن است با احساس گیجی بیدار شوید و شب هنگام خواب‌آلودگی کافی نداشته باشید. اگر شب‌ها راحت می‌خوابید، یک چرت سبک بعدازظهر معمولاً ایرادی ندارد.",
    practicalTip:
      "برای چرت روزانه ساعت زنگ‌دار را روی ۲۰ دقیقه بگذارید و آن را قبل از اواسط عصر تمام کنید.",
    caution:
      "اگر با بی‌خوابی شبانه درگیر هستید، بهتر است برای مدتی چرت روزانه را محدود یا حذف کنید.",
    illustration: "nap-clock",
    sourceName: "Healthy Sleep",
    sourceOrg: "MedlinePlus",
    sourceUrl: "https://medlineplus.gov/healthysleep.html",
    sourceTypeFa: "مرجع عمومی MedlinePlus",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["چرت روزانه", "خواب بعدازظهر", "بی‌خوابی", "انرژی روزانه"],
  },
  {
    id: "dd-sleep-07",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "ساعت ثابت بیدارشدن از دیرخوابیدن آخر هفته مهم‌تر است",
    fact: "بیدار شدن در یک ساعت نسبتاً ثابت در تمام روزهای هفته، کمک می‌کند ساعت داخلی بدن منظم‌تر کار کند و شب‌ها راحت‌تر بخوابید.",
    explanation:
      "وقتی آخر هفته چند ساعت دیرتر از روزهای کاری بیدار می‌شوید، بدن دچار سردرگمی زمانی می‌شود و بازگشت به برنامه‌ی اول هفته سخت‌تر می‌گردد. حفظ یک بازه‌ی بیداری نزدیک، آرام‌آرام کیفیت خواب را پایدارتر می‌کند.",
    practicalTip:
      "در روزهای تعطیل اگر نیاز به استراحت بیشتری دارید، ساعت بیداری را فقط حدود ۳۰ تا ۶۰ دقیقه جابه‌جا کنید.",
    illustration: "sun-morning",
    sourceName: "How to fall asleep faster and sleep better",
    sourceOrg: "NHS",
    sourceUrl:
      "https://www.nhs.uk/live-well/sleep-and-tiredness/how-to-get-to-sleep/",
    sourceTypeFa: "راهنمای رسمی NHS",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["ساعت بیداری", "نظم خواب", "آخر هفته", "ساعت داخلی بدن"],
  },
  {
    id: "dd-sleep-08",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "نور صبحگاهی ساعت داخلی بدن را کوک می‌کند",
    fact: "دیدن نور طبیعی در دقایق اول پس از بیداری به ساعت داخلی بدن یادآوری می‌کند که روز شروع شده و شب بهتر آماده خواب شود.",
    explanation:
      "مغز برای تنظیم زمان هوشیاری و ترشح هورمون خواب، بیشتر از هر چیز به نور و تاریکی تکیه می‌کند. نور روز در صبح کمک می‌کند کسل‌بودن اول وقت زودتر برطرف شود و زمان‌بندی خواب شبانه دقیق‌تر بماند.",
    practicalTip:
      "پس از بیدار شدن پرده را کنار بزنید یا ۵ تا ۱۰ دقیقه کنار پنجره و در فضای باز صبحانه یا نوشیدنی‌تان را میل کنید.",
    illustration: "sun-morning",
    sourceName: "Healthy Sleep",
    sourceOrg: "MedlinePlus",
    sourceUrl: "https://medlineplus.gov/healthysleep.html",
    sourceTypeFa: "مرجع عمومی MedlinePlus",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["نور صبحگاهی", "نور طبیعی", "ساعت داخلی بدن", "سحرخیزی"],
  },
  {
    id: "dd-sleep-09",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "اتاق خنک و تاریک چه کمکی به خواب می‌کند؟",
    fact: "محیط خواب آرام، تاریک، ساکت و کمی خنک باعث می‌شود بدن راحت‌تر وارد خواب شود و نیمه‌شب کمتر از خواب بپرید.",
    explanation:
      "دمای بدن به‌طور طبیعی نزدیک زمان خواب اندکی پایین می‌آید. اتاق بیش از حد گرم، نور چراغ‌های کوچک یا سر و صدای ناگهانی می‌تواند جلوی این آرامش طبیعی را بگیرد و خواب را سطحی کند.",
    practicalTip:
      "اگر نور خیابان یا صدا آزارتان می‌دهد، پرده‌ی ضخیم، چشم‌بند نرم یا گوش‌گیر ساده را امتحان کنید.",
    illustration: "sleep-pillow",
    sourceName: "How to fall asleep faster and sleep better",
    sourceOrg: "NHS",
    sourceUrl:
      "https://www.nhs.uk/live-well/sleep-and-tiredness/how-to-get-to-sleep/",
    sourceTypeFa: "راهنمای رسمی NHS",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["دمای اتاق خواب", "تاریکی اتاق", "محیط خواب", "خواب عمیق"],
  },
  {
    id: "dd-sleep-10",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "شام سنگین نزدیک خواب کیفیت استراحت را کم می‌کند",
    fact: "خوردن غذای حجیم، خیلی چرب یا تند درست پیش از خواب ممکن است با سنگینی معده، سوزش سردل و بیداری شبانه همراه شود.",
    explanation:
      "وقتی معده هنوز درگیر هضم یک وعده‌ی سنگین است، بدن به‌جای استراحت آرام مشغول کار می‌ماند. گذاشتن فاصله‌ی مناسب بین شام و خواب کمک می‌کند هم راحت‌تر به خواب بروید و هم صبح سبک‌تر بیدار شوید.",
    practicalTip:
      "سعی کنید شام را حدود ۲ تا ۳ ساعت قبل از خواب میل کنید؛ اگر دیرتر گرسنه شدید، یک میان‌وعده‌ی سبک انتخاب کنید.",
    illustration: "nap-clock",
    sourceName: "Healthy Sleep",
    sourceOrg: "MedlinePlus",
    sourceUrl: "https://medlineplus.gov/healthysleep.html",
    sourceTypeFa: "مرجع عمومی MedlinePlus",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["شام سنگین", "غذا قبل خواب", "سوزش معده", "کیفیت خواب"],
  },
  {
    id: "dd-sleep-11",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "کافئین پنهان فقط در قهوه پیدا نمی‌شود",
    fact: "چای سیاه و سبز، نوشابه‌های تیره، نوشیدنی‌های انرژی‌زا و حتی شکلات تیره هم کافئین دارند و ممکن است خواب را به‌هم بزنند.",
    explanation:
      "خیلی از افراد عصرها قهوه نمی‌خورند اما با یک لیوان نوشابه، دو فنجان چای پررنگ یا چند تکه شکلات تیره مقدار قابل‌توجهی کافئین دریافت می‌کنند. این منابع پنهان می‌توانند بی‌سر‌و‌صدا به خواب رفتن را عقب بیندازند.",
    practicalTip:
      "برای عصر و شب سراغ دمنوش‌های بدون کافئین مثل بابونه یا نعنا بروید و برچسب نوشیدنی‌های آماده را چک کنید.",
    illustration: "coffee-moon",
    sourceName: "Caffeine",
    sourceOrg: "MedlinePlus",
    sourceUrl: "https://medlineplus.gov/caffeine.html",
    sourceTypeFa: "مرجع عمومی MedlinePlus",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["کافئین پنهان", "چای سیاه", "نوشیدنی انرژی‌زا", "شکلات تیره"],
  },
  {
    id: "dd-sleep-12",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "کم‌خوابی کل هفته را می‌شود آخر هفته جبران کرد؟",
    fact: "بیشتر خوابیدن در روز تعطیل شاید بخشی از خستگی را کم کند، اما به‌تنهایی همه‌ی اثر کم‌خوابی چند روزه‌ی هفته را پاک نمی‌کند.",
    explanation:
      "خواب طولانیِ آخر هفته معمولاً ساعت خواب و بیداری را هم جابه‌جا می‌کند و باعث می‌شود شب شنبه یا یکشنبه دیرتر خوابتان ببرد. نتیجه این می‌شود که چرخه‌ی کم‌خوابی دوباره از اول شروع شود.",
    practicalTip:
      "به‌جای تکیه بر جبران آخر هفته، در طول هفته حتی ۱۵ تا ۲۰ دقیقه زودتر چراغ‌ها را خاموش کنید.",
    illustration: "nap-clock",
    sourceName: "Sleep and tiredness",
    sourceOrg: "NHS",
    sourceUrl: "https://www.nhs.uk/live-well/sleep-and-tiredness/",
    sourceTypeFa: "راهنمای رسمی NHS",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["جبران خواب", "کم‌خوابی", "خواب آخر هفته", "خستگی مزمن"],
  },
  {
    id: "dd-sleep-13",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "ورزش سبک روزانه راه آرام‌شدن شبانه را باز می‌کند",
    fact: "تحرک منظم در طول روز مثل پیاده‌روی تند کمک می‌کند تنش ذهنی کمتر شود و شب راحت‌تر به خواب عمیق برسید.",
    explanation:
      "فعالیت بدنی به بدن یادآوری می‌کند که در پایان روز به استراحت بیشتری نیاز دارد و می‌تواند کیفیت خواب را بهتر کند. فقط ورزش خیلی شدید درست قبل از خواب در بعضی افراد ممکن است ضربان قلب و هوشیاری را بالا ببرد.",
    practicalTip:
      "روزانه ۲۰ تا ۳۰ دقیقه پیاده‌روی یا حرکت سبک در صبح یا عصر بگنجانید و تمرین سنگین را تا حد ممکن نزدیک خواب انجام ندهید.",
    illustration: "stress-breath",
    sourceName: "Healthy Sleep",
    sourceOrg: "MedlinePlus",
    sourceUrl: "https://medlineplus.gov/healthysleep.html",
    sourceTypeFa: "مرجع عمومی MedlinePlus",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["ورزش و خواب", "پیاده‌روی روزانه", "کاهش تنش", "خواب آرام"],
  },
  {
    id: "dd-sleep-14",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "اگر ۲۰ دقیقه در تخت بیدار ماندیم چه کنیم؟",
    fact: "اگر پس از حدود ۲۰ دقیقه هنوز بیدار و کلافه هستید، ماندن طولانی در تخت و نگاه‌کردن به ساعت معمولاً استرس بی‌خوابی را بیشتر می‌کند.",
    explanation:
      "وقتی در تخت با خودتان کلنجار می‌روید، ذهن کم‌کم تختخواب را به جای خواب، با فکر و نگرانی پیوند می‌دهد. یک وقفه‌ی کوتاه و آرام کمک می‌کند فشار «باید الان بخوابم» از سرتان بیفتد.",
    practicalTip:
      "با نور کم از تخت بلند شوید، کار آرامی مثل ورق‌زدن یک کتاب ساده یا تنفس عمیق انجام دهید و وقتی خواب‌آلود شدید برگردید.",
    illustration: "stress-breath",
    sourceName: "How to fall asleep faster and sleep better",
    sourceOrg: "NHS",
    sourceUrl:
      "https://www.nhs.uk/live-well/sleep-and-tiredness/how-to-get-to-sleep/",
    sourceTypeFa: "راهنمای رسمی NHS",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["بی‌خوابی شبانه", "بیست دقیقه", "نگاه به ساعت", "آرام‌سازی ذهن"],
  },
  {
    id: "dd-sleep-15",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "کم‌خوابی چرا هوس خوراکی شیرین را زیاد می‌کند؟",
    fact: "خواب کوتاه می‌تواند تعادل هورمون‌های گرسنگی و سیری را برهم بزند و میل به خوراکی‌های شیرین و پرکالری را بالاتر ببرد.",
    explanation:
      "پژوهش‌ها نشان داده‌اند بعد از چند شب کم‌خوابی، علامت گرسنگی در بدن قوی‌تر و پیام سیری ضعیف‌تر می‌شود. در چنین حالتی مغز خسته بیشتر به سراغ انرژی سریع مثل شیرینی، نان سفید و تنقلات می‌رود.",
    practicalTip:
      "در روزهایی که بد خوابیده‌اید، میان‌وعده‌های ساده و پروتئین‌دار یا میوه در دسترس بگذارید تا تصمیم غذایی راحت‌تر شود.",
    illustration: "brain-spark",
    sourceName:
      "Brief communication: Sleep curtailment in healthy young men is associated with decreased leptin levels, elevated ghrelin levels, and increased hunger and appetite",
    sourceOrg: "Ann Intern Med · PubMed",
    sourceUrl: "https://pubmed.ncbi.nlm.nih.gov/15583226/",
    sourceTypeFa: "پژوهش داوری‌شده PubMed",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["کم‌خوابی و اشتها", "هوس شیرینی", "گرسنگی شبانه", "تغذیه سالم"],
  },
  {
    id: "dd-sleep-16",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "ساختن یک روتین کوتاه و آرام قبل از خواب",
    fact: "تکرار چند کار ساده و آرام در ۳۰ دقیقه پیش از خواب به مغز نشانه می‌دهد که وقت کم‌کردن سرعت و استراحت رسیده است.",
    explanation:
      "ذهن مثل چراغ با کلید یک‌لحظه‌ای خاموش نمی‌شود؛ یک روتین شبانه‌ی کوتاه کمک می‌کند از فضای شلوغ کار و پیام‌ها فاصله بگیرید. همین پیش‌بینی‌پذیری ساده می‌تواند به خواب رفتن را راحت‌تر کند.",
    practicalTip:
      "هر شب سه کار ثابت انتخاب کنید: کم‌کردن نور اتاق، کنارگذاشتن گوشی، و یک دوش ولرم، مطالعه‌ی سبک یا نوشتن کارهای فردا.",
    illustration: "phone-night",
    sourceName: "How to fall asleep faster and sleep better",
    sourceOrg: "NHS",
    sourceUrl:
      "https://www.nhs.uk/live-well/sleep-and-tiredness/how-to-get-to-sleep/",
    sourceTypeFa: "راهنمای رسمی NHS",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["روتین شبانه", "آرامش قبل خواب", "دوش ولرم", "عادت خواب"],
  },
  {
    id: "dd-sleep-17",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "خواب باکیفیت با ماندن طولانی در تخت فرق دارد",
    fact: "مهم فقط این نیست که ۸ ساعت در رختخواب باشید؛ خوابی که پیوسته، عمیق و بی‌وقفه باشد روز بعد سرحال‌تان می‌کند.",
    explanation:
      "گاهی فرد ساعت‌ها زیر پتو می‌ماند اما به دلیل بیداری‌های مکرر، گرمای اتاق یا استرس، بخش زیادی از شب را بیدار یا در خواب سبک می‌گذراند. صبحِ بعد از چنین شبی معمولاً با سنگینی و کسالت همراه است.",
    practicalTip:
      "اگر چند روز پشت‌سرهم با وجود زمان کافی در تخت خسته بیدار می‌شوید، یادداشت‌کردن زمان خواب، بیداری و کافئین کمکتان می‌کند علت را پیدا کنید.",
    illustration: "sleep-pillow",
    sourceName: "Sleep and tiredness",
    sourceOrg: "NHS",
    sourceUrl: "https://www.nhs.uk/live-well/sleep-and-tiredness/",
    sourceTypeFa: "راهنمای رسمی NHS",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["کیفیت خواب", "بیداری شبانه", "خواب عمیق", "کسالت صبحگاهی"],
  },
  {
    id: "dd-sleep-18",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "اثر کم‌خوابی بر تمرکز، حوصله و ایمنی رانندگی",
    fact: "کم‌خوابی مداوم سرعت واکنش، دقت و صبوری را پایین می‌آورد و خطر خطا در کار یا حوادث رانندگی را بیشتر می‌کند.",
    explanation:
      "وقتی خواب کافی نباشد، مغز برای حفظ توجه و کنترل هیجان انرژی بیشتری مصرف می‌کند. نتیجه معمولاً فراموشی‌های کوچک، زود عصبانی شدن و افت هوشیاری هنگام کارهایی است که دقت بالا می‌خواهند.",
    practicalTip:
      "اگر در رانندگی خمیازه‌های پی‌درپی می‌کشید یا چشمانتان سنگین می‌شود، در جای امن توقف کنید و کمی استراحت کنید.",
    caution:
      "نوشیدن قهوه یا بازکردن پنجره را جایگزین استراحت کافی برای رانندگی در حالت خواب‌آلودگی نکنید.",
    illustration: "brain-spark",
    sourceName: "Recommended Amount of Sleep for a Healthy Adult",
    sourceOrg: "AASM / SRS · PubMed",
    sourceUrl: "https://pubmed.ncbi.nlm.nih.gov/26039963/",
    sourceTypeFa: "پژوهش داوری‌شده PubMed",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["تمرکز", "خواب‌آلودگی رانندگی", "حوصله", "ایمنی روزانه"],
  },
  {
    id: "dd-sleep-19",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "خروپف بلند و وقفه‌ی تنفسی کی بررسی لازم دارد؟",
    fact: "خروپف بلند و مداوم، به‌ویژه اگر با ایست لحظه‌ای نفس یا خواب‌آلودگی شدید روزانه همراه باشد، باید توسط پزشک ارزیابی شود.",
    explanation:
      "گاهی این نشانه‌ها به مشکل تنفسی در خواب مربوط است که بدون اینکه خود فرد کامل متوجه شود، خواب را بارها تکه‌تکه می‌کند. بررسی به‌موقع کمک می‌کند هم کیفیت خواب بهتر شود و هم از فشار اضافی به قلب پیشگیری شود.",
    practicalTip:
      "اگر هم‌اتاقی شما خفه‌نفس‌شدن یا مکث کوتاه تنفس را در خوابتان دید، آن را یادداشت کرده و در ویزیت پزشکی بازگو کنید.",
    caution:
      "برچسب ضدخروپف یا تغییر بالش جایگزین بررسی پزشکی برای احتمال وقفه‌ی تنفسی در خواب نیست.",
    illustration: "checkup-steth",
    sourceName: "Healthy Sleep",
    sourceOrg: "MedlinePlus",
    sourceUrl: "https://medlineplus.gov/healthysleep.html",
    sourceTypeFa: "مرجع عمومی MedlinePlus",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["خروپف بلند", "وقفه‌ی تنفسی", "مراجعه به پزشک", "آپنه خواب"],
  },
  {
    id: "dd-sleep-20",
    category: "sleep",
    categoryLabelFa: "خواب",
    headline: "کی بی‌خوابی فقط با نکته‌های خانگی حل نمی‌شود؟",
    fact: "اگر بی‌خوابی بیش از چند هفته طول بکشد یا با خواب‌آلودگی شدید روزانه همراه شود، نکته‌های خانگی به‌تنهایی معمولاً کافی نیستند.",
    explanation:
      "اصلاح عادت‌های خواب پایه‌ی بسیار خوبی است، اما پژوهش‌ها نشان می‌دهند در بی‌خوابی‌های طولانی‌مدت، راهنمایی تخصصی و روش‌های ساختاریافته‌ی رفتاری اثر بسیار بیشتری دارند. همچنین پزشک می‌تواند عوامل زمینه‌ای مثل اضطراب یا تداخل داروها را بررسی کند.",
    practicalTip:
      "پیش از ملاقات با پزشک، برای یک هفته ساعت خوابیدن، بیدارشدن و میزان خستگی روزانه‌تان را کوتاه یادداشت کنید.",
    caution:
      "قرص یا مکمل خواب‌آور را بدون مشورت پزشک یا داروساز و به‌صورت خودسرانه شروع نکنید.",
    illustration: "checkup-steth",
    sourceName:
      "Effectiveness of sleep hygiene education for insomnia: A systematic review and meta-analysis",
    sourceOrg: "Sleep Med Rev · PubMed",
    sourceUrl: "https://pubmed.ncbi.nlm.nih.gov/40449065/",
    sourceTypeFa: "پژوهش داوری‌شده PubMed",
    verifiedDate: "۱ دی ۱۴۰۵",
    keywords: ["بی‌خوابی مزمن", "درمان بی‌خوابی", "مشورت با پزشک", "بهداشت خواب"],
  },
];
