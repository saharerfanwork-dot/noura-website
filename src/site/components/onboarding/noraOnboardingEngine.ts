import {
  JALALI_MONTHS,
  fromJalali,
  jalaliMonthLength,
  toJalali,
} from "../wellness/jalaliCalendar";

/**
 * Exact onboarding step IDs, validation rules, and nutrition math ported from
 * `NouraFlutterApp`:
 * - `lib/screens/onboarding/onboarding_page.dart` (`buildSteps`)
 * - `lib/logic/profile.dart` (Mifflin–St Jeor BMR/TDEE, safe pace floors, macros)
 * - `lib/logic/body_insight.dart` (WHO BMI bands, healthy range, athlete exception)
 * - `lib/logic/plan_targets.dart` (hydration 35 ml/kg, step goals, burn target)
 * - `lib/screens/onboarding/plan.dart` (personalized 3-line goal analysis)
 */

export type Sex = "female" | "male";
export type MainGoal = "lose" | "maintain" | "gain";
export type DailyMoveLevel = "low" | "some" | "high";
export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "very_active";
export type BmiBand = "under" | "normal" | "over" | "obese";

export type OnboardingStepId =
  | "welcome"
  | "sex"
  | "goal"
  | "extraGoals"
  | "care"
  | "birthday"
  | "height"
  | "exercise"
  | "exerciseMinutes"
  | "dailyMove"
  | "weight"
  | "bodySummary"
  | "targetWeight"
  | "weeklyRate"
  | "foodExclusions"
  | "name"
  | "summary";

export interface ExtraGoalOption {
  id: string;
  labelFa: string;
}

export const EXTRA_GOAL_OPTIONS: ExtraGoalOption[] = [
  { id: "relationship", labelFa: "رابطه‌ی سالم‌تر با غذا" },
  { id: "wellbeing", labelFa: "حال عمومی بهتر" },
  { id: "energy", labelFa: "انرژی بیشتر در طول روز" },
  { id: "gut", labelFa: "گوارش سالم‌تر" },
  { id: "confidence", labelFa: "احساس بهتر نسبت به خودم" },
  { id: "sport", labelFa: "عملکرد بهتر در ورزش" },
  { id: "stress", labelFa: "استرس کمتر" },
  { id: "learn", labelFa: "آشنایی بیشتر با تغذیه" },
];

export interface FoodExclusionOption {
  id: string;
  labelFa: string;
  descFa?: string;
}

export const FOOD_EXCLUSION_OPTIONS: FoodExclusionOption[] = [
  { id: "red_meat", labelFa: "گوشت قرمز" },
  { id: "poultry", labelFa: "مرغ و بوقلمون" },
  {
    id: "seafood",
    labelFa: "ماهی و غذای دریایی",
    descFa: "ماهی، میگو و سایر غذاهای دریایی",
  },
  { id: "egg", labelFa: "تخم‌مرغ" },
  { id: "dairy", labelFa: "لبنیات", descFa: "شیر، ماست، پنیر و دوغ" },
  {
    id: "gluten",
    labelFa: "گلوتن",
    descFa: "گندم، جو و چاودار (بیشتر نان‌ها و ماکارونی)",
  },
  {
    id: "nuts",
    labelFa: "مغزها",
    descFa: "گردو، بادام، پسته، فندق و بادام‌هندی",
  },
  { id: "peanut", labelFa: "بادام‌زمینی" },
  { id: "soy", labelFa: "سویا" },
];

export const WEEK_DAYS_FA = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
] as const;

export const GOAL_OPTIONS: {
  id: MainGoal;
  labelFa: string;
  descFa: string;
}[] = [
  {
    id: "lose",
    labelFa: "کاهش وزن",
    descFa: "هر روز کمی کمتر از نیاز بدنتان غذا می‌خورید.",
  },
  {
    id: "maintain",
    labelFa: "حفظ وزن",
    descFa: "هر روز به اندازه‌ی نیاز بدنتان غذا می‌خورید.",
  },
  {
    id: "gain",
    labelFa: "افزایش وزن",
    descFa: "هر روز کمی بیشتر از نیاز بدنتان غذا می‌خورید.",
  },
];

export const DAILY_MOVE_OPTIONS: {
  id: DailyMoveLevel;
  labelFa: string;
  descFa: string;
  activity: ActivityLevel;
}[] = [
  {
    id: "low",
    labelFa: "کم‌تحرک",
    descFa:
      "بیشتر روز نشسته‌ام؛ مثلاً پشت میز کار می‌کنم، درس می‌خوانم یا رانندگی می‌کنم.",
    activity: "sedentary",
  },
  {
    id: "some",
    labelFa: "نسبتاً فعال",
    descFa:
      "بخشی از روز راه می‌روم یا سرپا هستم؛ کارهای خانه و خرید را انجام می‌دهم یا پیاده رفت‌وآمد می‌کنم.",
    activity: "light",
  },
  {
    id: "high",
    labelFa: "پرتحرک",
    descFa:
      "بیشتر روز سرپا هستم یا کار بدنی می‌کنم؛ مثلاً در کارگاه، فروشگاه یا بیمارستان.",
    activity: "moderate",
  },
];

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export const ACTIVITY_LABELS_FA: Record<ActivityLevel, string> = {
  sedentary: "کم‌تحرک",
  light: "کمی فعال",
  moderate: "متوسط",
  active: "فعال",
  very_active: "خیلی فعال",
};

export const BMI_BAND_LABELS_FA: Record<BmiBand, string> = {
  under: "کم‌وزن",
  normal: "طبیعی",
  over: "اضافه‌وزن",
  obese: "چاقی",
};

export const BMI_LIMIT_NOTE_FA =
  "شاخص توده‌ی بدنی فقط قد و وزن را در نظر می‌گیرد و عضله، سن و فرم بدن را نمی‌بیند؛ برای همین فقط یک نقطه‌ی شروع است، نه یک قضاوت.";

export interface NoraOnboardingForm {
  sex: Sex | null;
  goal: MainGoal | null;
  extraGoals: string[];
  birthYear: number;
  birthMonth: number;
  birthDay: number;
  heightCm: number;
  /** null = unanswered, [] = «ورزش نمی‌کنم», [0..6] = selected weekdays */
  exerciseDays: number[] | null;
  exerciseMinutes: number;
  dailyMove: DailyMoveLevel | null;
  weightKg: number;
  targetWeightKg: number;
  athlete: boolean;
  weeklyGoalKg: number;
  foodExclusions: string[];
  name: string;
  lastName: string;
}

/** Backend-ready payload matching `UserProfile` structure in Flutter app. */
export interface NoraOnboardingPayload {
  version: 1;
  computedAtIso: string;
  profile: {
    name: string;
    lastName: string;
    sex: Sex;
    age: number;
    birthYear: number;
    birthMonth: number;
    birthDay: number;
    heightCm: number;
    weightKg: number;
    goal: MainGoal;
    targetWeightKg: number | null;
    weeklyGoalKg: number | null;
    athlete: boolean;
    exerciseDays: number[];
    exerciseMinutes: number | null;
    dailyMove: DailyMoveLevel | null;
    activity: ActivityLevel;
    extraGoals: string[];
    foodExclusions: string[];
  };
  targets: ComputedPlanResult;
}

export interface ComputedPlanResult {
  age: number;
  activity: ActivityLevel;
  bmr: number;
  tdee: number;
  dailyKcal: number;
  proteinG: number;
  carbG: number;
  fatG: number;
  weeklyKg: number;
  paceLimited: boolean;
  goalDateJalaliFa: string | null;
  firstMilestoneWeeks: number;
  firstMilestoneKg: number;
  hydrationMl: number;
  stepGoal: number;
  burnKcal: number;
  analysisLines: string[];
}

export function createInitialOnboardingForm(
  currentJalaliYear = 1405
): NoraOnboardingForm {
  return {
    sex: null,
    goal: null,
    extraGoals: [],
    birthYear: Math.max(1320, currentJalaliYear - 29),
    birthMonth: 6,
    birthDay: 15,
    heightCm: 168,
    exerciseDays: null,
    exerciseMinutes: 45,
    dailyMove: null,
    weightKg: 70,
    targetWeightKg: 64,
    athlete: false,
    weeklyGoalKg: 0.5,
    foodExclusions: [],
    name: "",
    lastName: "",
  };
}

export function buildOnboardingSteps(
  goal: MainGoal | null,
  exerciseDays: number[] | null
): OnboardingStepId[] {
  const hasExercise = (exerciseDays?.length ?? 0) > 0;
  return [
    "welcome",
    "sex",
    "goal",
    "extraGoals",
    "care",
    "birthday",
    "height",
    "exercise",
    hasExercise ? "exerciseMinutes" : "dailyMove",
    "weight",
    "bodySummary",
    ...(goal === "lose" || goal === "gain"
      ? (["targetWeight", "weeklyRate"] as OnboardingStepId[])
      : []),
    "foodExclusions",
    "name",
    "summary",
  ];
}

export function computeAgeFromJalali(
  year: number,
  month: number,
  day: number,
  today = toJalali(new Date())
): number {
  let age = today.year - year;
  if (today.month < month || (today.month === month && today.day < day)) {
    age--;
  }
  return Math.max(10, Math.min(100, age));
}

export function computeBmi(weightKg: number, heightCm: number): number {
  const m = heightCm / 100;
  if (!(m > 0)) return 0;
  return weightKg / (m * m);
}

export function getBmiBand(value: number): BmiBand {
  if (value < 18.5) return "under";
  if (value < 25) return "normal";
  if (value < 30) return "over";
  return "obese";
}

export function getBmiRailPosition(value: number): number {
  const stops = [15, 18.5, 25, 30, 40];
  const clamped = Math.max(15, Math.min(40, value));
  for (let i = 0; i < stops.length - 1; i++) {
    if (clamped <= stops[i + 1]) {
      const within = (clamped - stops[i]) / (stops[i + 1] - stops[i]);
      return (i + within) / (stops.length - 1);
    }
  }
  return 1;
}

export function getBmiNote(band: BmiBand): {
  tone: "good" | "caution";
  shortText: string;
  rangeFa: string;
  points: string[];
} {
  if (band === "under") {
    return {
      tone: "caution",
      shortText:
        "این محدوده ممکن است با کم‌خونی و ضعف سیستم ایمنی همراه باشد. هدف ما رسیدن تدریجی به محدوده‌ی سالم است.",
      rangeFa: "شاخص شما کمتر از ۱۸٫۵ است؛ یعنی وزنتان نسبت به قدتان کم است.",
      points: [
        "کم‌وزنی ممکن است با خستگی، ضعف سیستم ایمنی و کم‌خونی همراه باشد.",
        "هدف ما این است که با غذای کافی و مغذی، کم‌کم به محدوده‌ی سالم برسید.",
        "اگر بی‌دلیل وزن کم کرده‌اید، حتماً با پزشک مشورت کنید.",
      ],
    };
  }
  if (band === "normal") {
    return {
      tone: "good",
      shortText:
        "وزن شما در محدوده‌ی سالم است. کمکتان می‌کنیم در همین محدوده بمانید یا به هدفتان برسید.",
      rangeFa:
        "شاخص شما بین ۱۸٫۵ تا ۲۵ است؛ یعنی وزنتان نسبت به قدتان در محدوده‌ی سالم قرار دارد.",
      points: [
        "این محدوده کمترین خطر بیماری‌های مرتبط با وزن را دارد.",
        "کیفیت غذا از عدد ترازو مهم‌تر است: پروتئین کافی، سبزی، میوه و غلات کامل.",
        "می‌توانید با آرامش همین وضعیت را حفظ کنید.",
      ],
    };
  }
  if (band === "over") {
    return {
      tone: "caution",
      shortText:
        "این محدوده با ریسک بیشتر فشار خون و دیابت نوع ۲ همراه است؛ قدم‌های کوچک هم تغییر بزرگی می‌سازند.",
      rangeFa:
        "شاخص شما بین ۲۵ تا ۳۰ است؛ یعنی وزنتان کمی بالاتر از محدوده‌ی سالم است.",
      points: [
        "کاهش حتی ۵ درصد از وزن می‌تواند فشار خون و قند خون را بهبود دهد.",
        "تغییرهای کوچک و پایدار از رژیم‌های سخت و کوتاه‌مدت نتیجه‌ی بهتری دارند.",
      ],
    };
  }
  return {
    tone: "caution",
    shortText:
      "کاهش حتی ۵ تا ۱۰ درصد از وزن تفاوت واقعی در انرژی و شاخص‌های سلامت ایجاد می‌کند.",
    rangeFa:
      "شاخص شما ۳۰ یا بیشتر است؛ یعنی وزنتان نسبت به قدتان بالاتر از محدوده‌ی طبیعی است.",
    points: [
      "کاهش ۵ تا ۱۰ درصد از وزن به بهبود سلامت قلبی و کیفیت خواب کمک می‌کند.",
      "بهتر است در کنار برنامه، با پزشک یا متخصص تغذیه نیز در ارتباط باشید.",
    ],
  };
}

export function getHealthyRangeKg(heightCm: number): {
  min: number;
  max: number;
} {
  const m2 = (heightCm / 100) * (heightCm / 100);
  return {
    min: Math.ceil(18.5 * m2 * 10) / 10,
    max: Math.floor((25 * m2 - 0.05) * 10) / 10,
  };
}

export function getAthleteMaxKg(heightCm: number): number {
  const m2 = (heightCm / 100) * (heightCm / 100);
  return Math.round(35 * m2 * 10) / 10;
}

export function getTargetBlock(
  targetKg: number,
  heightCm: number,
  goal: MainGoal,
  athlete: boolean
): "under" | "over" | "athleteMax" | null {
  const r = getHealthyRangeKg(heightCm);
  if (goal === "lose" && targetKg < r.min) return "under";
  if (goal === "gain" && targetKg > r.max) {
    if (!athlete) return "over";
    if (targetKg > getAthleteMaxKg(heightCm)) return "athleteMax";
  }
  return null;
}

export function getGoalHasNoRoom(
  currentKg: number,
  heightCm: number,
  goal: MainGoal,
  athlete: boolean
): boolean {
  const r = getHealthyRangeKg(heightCm);
  if (goal === "lose") return currentKg - 0.1 < r.min;
  if (goal === "gain") {
    return currentKg + 0.1 > (athlete ? getAthleteMaxKg(heightCm) : r.max);
  }
  return false;
}

export function getActivityFromExercise(
  days: number,
  minutesPerSession: number
): ActivityLevel {
  const weekly = Math.max(0, days) * Math.max(0, minutesPerSession);
  if (weekly >= 450) return "very_active";
  if (weekly >= 300) return "active";
  if (weekly >= 150) return "moderate";
  return "light";
}

export function getActivityFromForm(form: NoraOnboardingForm): ActivityLevel {
  const days = form.exerciseDays?.length ?? 0;
  if (days > 0) {
    return getActivityFromExercise(days, form.exerciseMinutes);
  }
  const move = DAILY_MOVE_OPTIONS.find((m) => m.id === form.dailyMove);
  return move?.activity ?? "sedentary";
}

export function getRatesForGoal(goal: MainGoal, weightKg: number): number[] {
  if (goal === "gain") return [0.25, 0.5, 0.75, 1.0];
  const cap = weightKg * 0.01 + 1e-9;
  const list = [0.25, 0.5, 0.75, 1.0].filter((x) => x <= cap);
  return list.length > 0 ? list : [0.25];
}

export function getAllowedRate(
  goal: MainGoal,
  weightKg: number,
  rate: number
): number {
  const list = getRatesForGoal(goal, weightKg);
  return Math.min(rate, list[list.length - 1]);
}

export const RATE_LABEL_FA: Record<number, string> = {
  0.25: "آرام",
  0.5: "متعادل",
  0.75: "سریع",
  1.0: "خیلی سریع",
};

export const RATE_NOTE_LOSE_FA: Record<number, string> = {
  0.25: "آرام و بی‌فشار؛ تغییر کمی در غذای شما لازم است و پایبندی بسیار راحت‌تر است.",
  0.5: "تعادل میان سرعت و راحتی؛ همان سرعتی که بیشتر متخصصان تغذیه توصیه می‌کنند.",
  0.75: "تغییر بیشتری در برنامه غذایی لازم است و پشتکار بیشتری می‌خواهد.",
  1.0: "سریع‌ترین گزینه‌ی ایمن؛ پایبندی به آن دشوارتر است.",
};

export const RATE_NOTE_GAIN_FA: Record<number, string> = {
  0.25: "افزایش آهسته و کنترل‌شده؛ همراه با تمرین قدرتی، سهم عضله بیشتر می‌شود.",
  0.5: "میانه‌ی سرعت و کیفیت؛ با تمرین منظم بخش قابل‌توجهی می‌تواند عضله باشد.",
  0.75: "افزایش سریع؛ بخش بیشتری ممکن است چربی باشد. تمرین قدرتی را فراموش نکنید.",
  1.0: "سریع‌ترین گزینه؛ فقط همراه با تمرین سنگین و منظم توصیه می‌شود.",
};

export function isPersianNameValid(raw: string): boolean {
  const s = raw.trim();
  if (s.length < 2) return false;
  if (/[A-Za-z0-9]/.test(s)) return false;
  if (!/^[\u0600-\u06FF\u200C ]+$/.test(s)) return false;
  const matches = s.match(/[\u0600-\u06FF]/g);
  return (matches?.length ?? 0) >= 2;
}

function toFaPlain(n: number | string): string {
  const digits = "۰۱۲۳۴۵۶۷۸۹";
  return String(n).replace(/\d/g, (d) => digits[Number(d)]);
}

export function formatJalaliLongDate(date: Date): string {
  const j = toJalali(date);
  return `${toFaPlain(j.day)} ${JALALI_MONTHS[j.month - 1]} ${toFaPlain(j.year)}`;
}

export function computeTargetDate(
  currentKg: number,
  targetKg: number,
  weeklyKg: number
): Date {
  const weeks =
    weeklyKg > 0 ? Math.min(520, Math.abs(currentKg - targetKg) / weeklyKg) : 520;
  const d = new Date();
  d.setDate(d.getDate() + Math.round(weeks * 7));
  return d;
}

const STEP_GOALS: Record<ActivityLevel, number> = {
  sedentary: 5000,
  light: 7000,
  moderate: 8500,
  active: 10000,
  very_active: 12000,
};

/**
 * Full Mifflin–St Jeor + safe pace + macro + hydration/step plan computation
 * matching `profile.dart`, `plan_targets.dart`, and `plan.dart`.
 */
export function computePersonalizedPlan(
  form: NoraOnboardingForm
): ComputedPlanResult {
  const sex: Sex = form.sex ?? "female";
  const goal: MainGoal = form.goal ?? "maintain";
  const age = computeAgeFromJalali(
    form.birthYear,
    form.birthMonth,
    Math.min(form.birthDay, jalaliMonthLength(form.birthYear, form.birthMonth))
  );
  const activity = getActivityFromForm(form);
  const bmr = Math.round(
    10 * form.weightKg + 6.25 * form.heightCm - 5 * age + (sex === "male" ? 5 : -161)
  );
  const tdee = Math.round(bmr * ACTIVITY_FACTORS[activity]);

  let dailyKcal = Math.max(1200, tdee);
  let weeklyKg = 0;
  let paceLimited = false;

  if (goal === "gain") {
    const allowed = getAllowedRate("gain", form.weightKg, form.weeklyGoalKg);
    const surplus = Math.round(allowed * 1100);
    dailyKcal = Math.max(1200, tdee + surplus);
    weeklyKg = surplus / 1100;
    paceLimited = allowed < form.weeklyGoalKg;
  } else if (goal === "lose") {
    const floor = sex === "male" ? 1500 : 1200;
    const allowed = getAllowedRate("lose", form.weightKg, form.weeklyGoalKg);
    const wantedCut = Math.round(allowed * 1100);
    const cut = Math.min(wantedCut, Math.round(tdee * 0.25));
    dailyKcal = Math.max(floor, tdee - cut);
    const appliedCut = Math.max(0, tdee - dailyKcal);
    weeklyKg = appliedCut / 1100;
    paceLimited = appliedCut < Math.round(form.weeklyGoalKg * 1100) - 0.5;
  }

  // Exact Nora default macros (`_defaultMacros`)
  const proteinG = Math.round(form.weightKg * 1.8);
  const fatG = Math.round((dailyKcal * 0.27) / 9);
  const carbG = Math.max(0, Math.round((dailyKcal - proteinG * 4 - fatG * 9) / 4));

  const directed = (goal === "lose" || goal === "gain") && weeklyKg > 0;
  const targetKg = directed ? form.targetWeightKg : form.weightKg;
  const goalDate = directed
    ? computeTargetDate(form.weightKg, targetKg, weeklyKg)
    : null;

  const firstMilestoneKg =
    Math.round(Math.min(2, Math.abs(form.weightKg - targetKg)) * 10) / 10;
  const firstMilestoneWeeks =
    directed && weeklyKg > 0
      ? Math.max(1, Math.ceil(firstMilestoneKg / weeklyKg))
      : 0;

  // Plan targets (`plan_targets.dart`)
  const hydrationMl = Math.min(
    4000,
    Math.max(1500, Math.round((form.weightKg * 35) / 100) * 100)
  );
  const stepGoal = STEP_GOALS[activity];
  const burnKcal = Math.round((stepGoal * 0.045 * (form.weightKg / 70)) / 10) * 10;

  // Exact 3-line personalized analysis (`goalAnalysis` in `plan.dart`)
  const weeklyDisp = Math.round(weeklyKg * 100) / 100;
  const gap = tdee - dailyKcal;
  const analysisLines: string[] = [
    `بدن شما در روز حدود ${toFaPlain(tdee)} کالری مصرف می‌کند: ${toFaPlain(
      bmr
    )} کالری در حال استراحت و بقیه برای تحرک روزانه.`,
  ];
  if (goal === "lose" && gap > 0) {
    analysisLines.push(
      `هدف شما روزی ${toFaPlain(
        gap
      )} کالری کمتر از نیاز روزانه است؛ با این کمبود ایمن، هفته‌ای حدود ${toFaPlain(
        weeklyDisp
      ).replace(".", "٫")} کیلو وزن کم می‌کنید.`
    );
  } else if (goal === "gain" && gap < 0) {
    analysisLines.push(
      `هدف شما روزی ${toFaPlain(
        -gap
      )} کالری بیشتر از نیاز روزانه است؛ با این مازاد، هفته‌ای حدود ${toFaPlain(
        weeklyDisp
      ).replace(".", "٫")} کیلو وزن اضافه می‌کنید.`
    );
  } else {
    analysisLines.push(
      "هدف شما با مصرف روزانه‌ی بدنتان برابر است تا وزنتان پایدار بماند."
    );
  }
  const perKg = Math.round((proteinG / Math.max(1, form.weightKg)) * 10) / 10;
  analysisLines.push(
    `پروتئین هدف را دست‌کم به ${toFaPlain(proteinG)} گرم برسانید (${toFaPlain(
      perKg
    ).replace(".", "٫")} گرم به ازای هر کیلو وزن) و تعادل کربوهیدرات و چربی را حفظ کنید.`
  );

  return {
    age,
    activity,
    bmr,
    tdee,
    dailyKcal,
    proteinG,
    carbG,
    fatG,
    weeklyKg: weeklyDisp,
    paceLimited,
    goalDateJalaliFa: goalDate ? formatJalaliLongDate(goalDate) : null,
    firstMilestoneWeeks,
    firstMilestoneKg,
    hydrationMl,
    stepGoal,
    burnKcal,
    analysisLines,
  };
}

export function buildOnboardingPayload(
  form: NoraOnboardingForm,
  targets: ComputedPlanResult
): NoraOnboardingPayload {
  const safeDay = Math.min(
    form.birthDay,
    jalaliMonthLength(form.birthYear, form.birthMonth)
  );
  // Keep Gregorian conversion accessible for future API sync
  void fromJalali(form.birthYear, form.birthMonth, safeDay);

  return {
    version: 1,
    computedAtIso: new Date().toISOString(),
    profile: {
      name: form.name.trim(),
      lastName: form.lastName.trim(),
      sex: form.sex ?? "female",
      age: targets.age,
      birthYear: form.birthYear,
      birthMonth: form.birthMonth,
      birthDay: safeDay,
      heightCm: form.heightCm,
      weightKg: form.weightKg,
      goal: form.goal ?? "maintain",
      targetWeightKg:
        form.goal === "lose" || form.goal === "gain"
          ? form.targetWeightKg
          : null,
      weeklyGoalKg:
        form.goal === "lose" || form.goal === "gain"
          ? targets.weeklyKg
          : null,
      athlete: form.athlete,
      exerciseDays: form.exerciseDays ?? [],
      exerciseMinutes:
        (form.exerciseDays?.length ?? 0) > 0 ? form.exerciseMinutes : null,
      dailyMove: (form.exerciseDays?.length ?? 0) === 0 ? form.dailyMove : null,
      activity: targets.activity,
      extraGoals: form.extraGoals,
      foodExclusions: form.foodExclusions,
    },
    targets,
  };
}
