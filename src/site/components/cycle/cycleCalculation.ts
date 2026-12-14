export type CyclePhaseId = "menstrual" | "follicular" | "ovulation" | "luteal";
export type CycleStatusPhase = CyclePhaseId | "late";

export interface JalaliDateValue {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

export const JALALI_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
] as const;

export function jalaliMonthMaxDay(month: number): number {
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  return 29;
}

export function jalaliToDayNumber(j: JalaliDateValue): number {
  let days = j.year * 365 + Math.floor(j.year / 4);
  for (let m = 1; m < j.month; m++) {
    days += jalaliMonthMaxDay(m);
  }
  return days + j.day;
}

export function addDaysToJalali(
  j: JalaliDateValue,
  addDays: number
): JalaliDateValue {
  let year = j.year;
  let month = j.month;
  let day = j.day + addDays;
  while (day > jalaliMonthMaxDay(month)) {
    day -= jalaliMonthMaxDay(month);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  while (day < 1) {
    month -= 1;
    if (month < 1) {
      month = 12;
      year -= 1;
    }
    day += jalaliMonthMaxDay(month);
  }
  return { year, month, day };
}

/**
 * Exact Gregorian -> Jalali conversion (Borkowski / Kazemi algorithm)
 * so client-side "today" always resolves accurately in Jalali.
 */
export function gregorianToJalali(date: Date): JalaliDateValue {
  const gy = date.getFullYear();
  const gm = date.getMonth() + 1;
  const gd = date.getDate();

  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    355666 +
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) +
    gd +
    gdm[gm - 1];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm =
    days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return { year: jy, month: jm, day: jd };
}

export function faPlainDigits(value: number): string {
  return String(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

export function formatJalali(j: JalaliDateValue): string {
  return `${faPlainDigits(j.day)} ${JALALI_MONTHS[j.month - 1]} ${faPlainDigits(j.year)}`;
}

export interface CyclePhaseGuide {
  id: CyclePhaseId;
  label: string;
  englishLabel: string;
  color: string;
  approxPosition: string;
  summary: string;
  helpful: string[];
  moderate: string[];
  why: string;
}

/**
 * Grounded directly in NouraFlutterApp (`lib/data/cycle.dart` lines 455–525).
 */
export const CYCLE_PHASE_GUIDES: Record<CyclePhaseId, CyclePhaseGuide> = {
  menstrual: {
    id: "menstrual",
    label: "قاعدگی",
    englishLabel: "Menstruation",
    color: "#B83B68",
    approxPosition: "آغاز چرخه (معمولاً روز ۱ تا ۵)",
    summary:
      "در روزهای قاعدگی، بدن با خونریزی آهن از دست می‌دهد؛ غذاهای سرشار از آهن را در وعده‌ها بگنجانید.",
    helpful: [
      "منابع آهن: گوشت قرمز کم‌چرب، مرغ، ماهی، عدس، لوبیا، نخود و سبزی‌های برگ‌سبز مانند اسفناج",
      "یک منبع ویتامین C در همان وعده (مانند لیمو، پرتقال، گوجه‌فرنگی یا فلفل دلمه‌ای) برای جذب بهتر آهن گیاهی",
      "آب کافی و وعده‌های منظم",
    ],
    moderate: [
      "چای و قهوه را بهتر است همراه وعده‌های غنی از آهن ننوشید؛ فاصله‌ی حدود یک ساعت جذب آهن را بهتر می‌کند",
    ],
    why: "کمبود آهن در زنانی که قاعده می‌شوند شایع است و خونریزی ماهانه نیاز به آهن را بالا می‌برد. ویتامین C جذب آهن گیاهی را افزایش می‌دهد و ترکیبات چای و قهوه آن را کاهش می‌دهند. اگر خونریزی شدید یا درد زیاد دارید، با پزشک مشورت کنید.",
  },
  follicular: {
    id: "follicular",
    label: "فولیکولار",
    englishLabel: "Follicular Phase",
    color: "#2F9E7E",
    approxPosition: "پس از پایان خونریزی تا پیش از تخمک‌گذاری",
    summary:
      "نیاز تغذیه‌ای ویژه‌ای برای این مرحله ثابت نشده است؛ برنامه‌ی معمول و متعادل خود را ادامه دهید.",
    helpful: [
      "پروتئین کافی در هر وعده و سبزی و میوه‌ی متنوع",
      "اگر در روزهای قاعدگی آهن کمتری خورده‌اید، منابع آهن را همچنان در برنامه نگه دارید",
    ],
    moderate: [],
    why: "پژوهش‌ها برای توصیه‌ی غذای خاصی در مرحله‌ی فولیکولار شواهد کافی ندارند؛ به همین دلیل نورا در این مرحله توصیه‌ی ویژه‌ای نمی‌دهد.",
  },
  ovulation: {
    id: "ovulation",
    label: "تخمک‌گذاری",
    englishLabel: "Ovulation",
    color: "#FE8B03",
    approxPosition: "حدود ۱۴ روز پیش از شروع چرخه‌ی بعدی (تخمینی)",
    summary:
      "در حوالی تخمک‌گذاری نیز نیاز تغذیه‌ای ویژه‌ای ثابت نشده است؛ برنامه‌ی معمول خود را ادامه دهید.",
    helpful: ["وعده‌های منظم با پروتئین، فیبر و آب کافی"],
    moderate: [],
    why: "تاریخ تخمک‌گذاری در اینجا تنها از روی طول چرخه برآورد می‌شود؛ تخمک‌گذاری در روز ثابتی قطعی نیست و این برآورد برای پیشگیری یا اقدام به بارداری قابل اتکا نیست.",
  },
  luteal: {
    id: "luteal",
    label: "لوتئال",
    englishLabel: "Luteal Phase",
    color: "#6D59B8",
    approxPosition: "از پس از تخمک‌گذاری تا پیش از قاعدگی بعدی",
    summary:
      "در مرحله‌ی لوتئال، مصرف انرژی بدن اندکی بالا می‌رود و اشتها یا میل به شیرینی در برخی افراد بیشتر می‌شود؛ میان‌وعده‌های سیرکننده را از پیش آماده کنید.",
    helpful: [
      "میان‌وعده‌های پرفیبر و پروتئین‌دار مانند ماست، میوه با چند مغز، یا نان سبوس‌دار با پنیر",
      "منابع کلسیم مانند شیر، ماست و پنیر",
      "وعده‌های منظم برای پیشگیری از گرسنگی شدید",
    ],
    moderate: [
      "غذاهای بسیار شور، اگر نفخ یا احتباس آب و نوسان موقت وزن (حدود ۰٫۵ تا ۱٫۵ کیلوگرم) را در این روزها تجربه می‌کنید",
      "نوشیدنی‌های کافئین‌دار، اگر احساس می‌کنید علائم پیش از قاعدگی را بیشتر می‌کنند",
    ],
    why: "مطالعات افزایش اندکی در سوخت‌وساز پایه در این مرحله نشان داده‌اند که معمولاً کمتر از یک میان‌وعده‌ی کوچک است؛ بنابراین نورا هدف کالری شما را تغییر نمی‌دهد. در یک کارآزمایی بالینی، دریافت کافی کلسیم با کاهش علائم پیش از قاعدگی همراه بوده است.",
  },
};

export const CYCLE_PHASE_ORDER: CyclePhaseId[] = [
  "menstrual",
  "follicular",
  "ovulation",
  "luteal",
];

export interface CycleCalculationResult {
  hasData: boolean;
  cycleDay: number | null;
  cycleLength: number;
  hasMeasuredCycleLength: boolean;
  periodLength: number;
  measuredBleedingDays: number | null;
  ovulationDay: number;
  currentPhase: CycleStatusPhase | null;
  highlightPhase: CyclePhaseId | null;
  daysUntilOvulation: number | null;
  daysUntilNextPeriod: number | null;
  lateDays: number;
  nextPeriodDate: JalaliDateValue | null;
  ovulationDate: JalaliDateValue | null;
  endBeforeStart: boolean;
  startInFuture: boolean;
  cycleOutOfRange: boolean;
  bleedingTooLong: boolean;
}

/**
 * Reusable cycle state & phase calculator mirroring `estimateCycle()` in
 * `NouraFlutterApp/lib/data/cycle.dart` (no hardcoded dates or cycle days).
 */
export function calculateCycleState(params: {
  enabled: boolean;
  startDate: JalaliDateValue | null;
  endDate: JalaliDateValue | null;
  prevStartDate: JalaliDateValue | null;
  today: JalaliDateValue;
  defaultCycleLength?: number;
}): CycleCalculationResult {
  const {
    enabled,
    startDate,
    endDate,
    prevStartDate,
    today,
    defaultCycleLength = 28,
  } = params;

  if (!enabled || !startDate) {
    return {
      hasData: false,
      cycleDay: null,
      cycleLength: defaultCycleLength,
      hasMeasuredCycleLength: false,
      periodLength: 5,
      measuredBleedingDays: null,
      ovulationDay: Math.max(defaultCycleLength - 14, 7),
      currentPhase: null,
      highlightPhase: null,
      daysUntilOvulation: null,
      daysUntilNextPeriod: null,
      lateDays: 0,
      nextPeriodDate: null,
      ovulationDate: null,
      endBeforeStart: false,
      startInFuture: false,
      cycleOutOfRange: false,
      bleedingTooLong: false,
    };
  }

  const startNum = jalaliToDayNumber(startDate);
  const todayNum = jalaliToDayNumber(today);
  const rawDay = todayNum - startNum + 1;
  const startInFuture = rawDay < 1;

  // Cycle length from previous recorded start date when valid (15..60 days per cycle.dart)
  let cycleLength = defaultCycleLength;
  let hasMeasuredCycleLength = false;
  if (prevStartDate) {
    const diff = startNum - jalaliToDayNumber(prevStartDate);
    if (diff >= 15 && diff <= 60) {
      cycleLength = diff;
      hasMeasuredCycleLength = true;
    }
  }

  // Bleeding length from endDate - startDate + 1
  let endBeforeStart = false;
  let measuredBleedingDays: number | null = null;
  if (endDate) {
    const endDiff = jalaliToDayNumber(endDate) - startNum;
    if (endDiff < 0) {
      endBeforeStart = true;
    } else {
      measuredBleedingDays = endDiff + 1;
    }
  }

  const periodLength =
    measuredBleedingDays !== null && measuredBleedingDays <= 15
      ? measuredBleedingDays
      : 5;

  // Ovulation ~14 days before next period, never inside period (cycle.dart line 406)
  const ovulationDay = Math.max(cycleLength - 14, periodLength + 2);
  const cycleDay = Math.max(1, rawDay);

  let currentPhase: CycleStatusPhase;
  let highlightPhase: CyclePhaseId;
  let lateDays = 0;

  if (cycleDay <= periodLength) {
    currentPhase = "menstrual";
    highlightPhase = "menstrual";
  } else if (cycleDay >= ovulationDay - 2 && cycleDay <= ovulationDay + 1) {
    currentPhase = "ovulation";
    highlightPhase = "ovulation";
  } else if (cycleDay < ovulationDay - 2) {
    currentPhase = "follicular";
    highlightPhase = "follicular";
  } else if (cycleDay <= cycleLength) {
    currentPhase = "luteal";
    highlightPhase = "luteal";
  } else {
    currentPhase = "late";
    highlightPhase = "luteal";
    lateDays = cycleDay - cycleLength;
  }

  const daysUntilOvulation =
    cycleDay < ovulationDay ? ovulationDay - cycleDay : null;
  const daysUntilNextPeriod =
    cycleDay <= cycleLength ? cycleLength - cycleDay : 0;

  return {
    hasData: true,
    cycleDay,
    cycleLength,
    hasMeasuredCycleLength,
    periodLength,
    measuredBleedingDays,
    ovulationDay,
    currentPhase,
    highlightPhase,
    daysUntilOvulation,
    daysUntilNextPeriod,
    lateDays,
    nextPeriodDate: addDaysToJalali(startDate, cycleLength),
    ovulationDate: addDaysToJalali(startDate, ovulationDay - 1),
    endBeforeStart,
    startInFuture,
    cycleOutOfRange:
      hasMeasuredCycleLength && (cycleLength < 21 || cycleLength > 38),
    bleedingTooLong: measuredBleedingDays !== null && measuredBleedingDays > 8,
  };
}
