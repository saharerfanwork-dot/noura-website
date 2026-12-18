export type ActivityCategoryId =
  | "cardio"
  | "strength"
  | "mind"
  | "sports"
  | "other";

export type WorkoutIntensity = "light" | "moderate" | "vigorous";

export type ActivityMotionKind =
  | "walking"
  | "running"
  | "cycling"
  | "swimming"
  | "hiking"
  | "jump-rope"
  | "elliptical"
  | "dumbbell"
  | "squat"
  | "pushup"
  | "plank"
  | "lunge"
  | "barbell"
  | "resistance"
  | "jumping-jacks"
  | "yoga"
  | "pilates"
  | "stretching"
  | "football"
  | "basketball"
  | "volleyball"
  | "tennis"
  | "badminton"
  | "dancing"
  | "aerobics";

export interface ActivityDefinition {
  id: string;
  nameFa: string;
  category: ActivityCategoryId;
  motionKind: ActivityMotionKind;
  /** Validated Compendium MET values sourced from NouraFlutterApp/assets/data/exercises.json */
  metByIntensity: Record<WorkoutIntensity, number>;
  supportsDistance?: boolean;
}

export const PERSIAN_WEEKDAYS = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
] as const;

export const ACTIVITY_CATEGORIES: {
  id: ActivityCategoryId;
  labelFa: string;
}[] = [
  { id: "cardio", labelFa: "کاردیو و هوازی" },
  { id: "strength", labelFa: "تمرین قدرتی" },
  { id: "mind", labelFa: "ذهن و بدن" },
  { id: "sports", labelFa: "ورزش‌ها" },
  { id: "other", labelFa: "سایر فعالیت‌ها" },
];

export const INTENSITY_LABELS: Record<WorkoutIntensity, string> = {
  light: "سبک",
  moderate: "متوسط",
  vigorous: "شدید",
};

/**
 * Validated exercise catalog grounded in NouraFlutterApp/assets/data/exercises.json
 * (Compendium of Physical Activities MET values).
 */
export const ACTIVITY_CATALOG: ActivityDefinition[] = [
  // Cardio
  {
    id: "walking",
    nameFa: "پیاده‌روی",
    category: "cardio",
    motionKind: "walking",
    metByIntensity: { light: 2.8, moderate: 3.5, vigorous: 4.3 },
    supportsDistance: true,
  },
  {
    id: "running",
    nameFa: "دویدن",
    category: "cardio",
    motionKind: "running",
    metByIntensity: { light: 8.3, moderate: 9.8, vigorous: 11.5 },
    supportsDistance: true,
  },
  {
    id: "cycling",
    nameFa: "دوچرخه‌سواری",
    category: "cardio",
    motionKind: "cycling",
    metByIntensity: { light: 4.0, moderate: 6.8, vigorous: 10.0 },
    supportsDistance: true,
  },
  {
    id: "swimming",
    nameFa: "شنا",
    category: "cardio",
    motionKind: "swimming",
    metByIntensity: { light: 5.8, moderate: 7.0, vigorous: 9.8 },
    supportsDistance: true,
  },
  {
    id: "hiking",
    nameFa: "کوهنوردی",
    category: "cardio",
    motionKind: "hiking",
    metByIntensity: { light: 5.3, moderate: 6.3, vigorous: 7.8 },
    supportsDistance: true,
  },
  {
    id: "jump-rope",
    nameFa: "طناب زدن",
    category: "cardio",
    motionKind: "jump-rope",
    metByIntensity: { light: 8.8, moderate: 11.0, vigorous: 12.3 },
  },
  {
    id: "elliptical",
    nameFa: "الپتیکال",
    category: "cardio",
    motionKind: "elliptical",
    metByIntensity: { light: 4.0, moderate: 5.0, vigorous: 6.5 },
  },

  // Strength Training (Exercise-Specific METs from NouraFlutterApp/assets/data/exercises.json)
  {
    id: "squats",
    nameFa: "اسکات با وزن بدن",
    category: "strength",
    motionKind: "squat",
    metByIntensity: { light: 3.5, moderate: 5.0, vigorous: 6.0 },
  },
  {
    id: "pushups",
    nameFa: "شنا سوئدی (پوش‌آپ)",
    category: "strength",
    motionKind: "pushup",
    metByIntensity: { light: 4.5, moderate: 6.5, vigorous: 8.0 },
  },
  {
    id: "weight-training",
    nameFa: "تمرین با دمبل و وزنه",
    category: "strength",
    motionKind: "dumbbell",
    metByIntensity: { light: 3.5, moderate: 5.0, vigorous: 6.0 },
  },
  {
    id: "plank",
    nameFa: "پلانک",
    category: "strength",
    motionKind: "plank",
    metByIntensity: { light: 3.0, moderate: 3.8, vigorous: 4.5 },
  },
  {
    id: "lunges",
    nameFa: "لانجز (قدم قدرتی)",
    category: "strength",
    motionKind: "lunge",
    metByIntensity: { light: 3.5, moderate: 4.5, vigorous: 6.0 },
  },
  {
    id: "bodybuilding",
    nameFa: "بدنسازی با هالتر",
    category: "strength",
    motionKind: "barbell",
    metByIntensity: { light: 3.5, moderate: 5.0, vigorous: 6.0 },
  },
  {
    id: "resistance",
    nameFa: "تمرین مقاومتی با کش",
    category: "strength",
    motionKind: "resistance",
    metByIntensity: { light: 3.5, moderate: 4.3, vigorous: 5.5 },
  },
  {
    id: "functional",
    nameFa: "تمرین عملکردی / سرکیت",
    category: "strength",
    motionKind: "jumping-jacks",
    metByIntensity: { light: 5.0, moderate: 7.5, vigorous: 9.0 },
  },

  // Mind & Body
  {
    id: "yoga",
    nameFa: "یوگا",
    category: "mind",
    motionKind: "yoga",
    metByIntensity: { light: 2.5, moderate: 3.0, vigorous: 4.0 },
  },
  {
    id: "pilates",
    nameFa: "پیلاتس",
    category: "mind",
    motionKind: "pilates",
    metByIntensity: { light: 3.0, moderate: 3.8, vigorous: 4.8 },
  },
  {
    id: "stretching",
    nameFa: "کشش و گرم کردن",
    category: "mind",
    motionKind: "stretching",
    metByIntensity: { light: 2.0, moderate: 2.3, vigorous: 3.0 },
  },

  // Sports
  {
    id: "football",
    nameFa: "فوتبال",
    category: "sports",
    motionKind: "football",
    metByIntensity: { light: 5.5, moderate: 7.0, vigorous: 8.0 },
  },
  {
    id: "basketball",
    nameFa: "بسکتبال",
    category: "sports",
    motionKind: "basketball",
    metByIntensity: { light: 5.0, moderate: 6.5, vigorous: 8.0 },
  },
  {
    id: "volleyball",
    nameFa: "والیبال",
    category: "sports",
    motionKind: "volleyball",
    metByIntensity: { light: 3.0, moderate: 4.0, vigorous: 6.0 },
  },
  {
    id: "tennis",
    nameFa: "تنیس",
    category: "sports",
    motionKind: "tennis",
    metByIntensity: { light: 5.5, moderate: 7.3, vigorous: 8.5 },
  },
  {
    id: "badminton",
    nameFa: "بدمینتون",
    category: "sports",
    motionKind: "badminton",
    metByIntensity: { light: 4.5, moderate: 5.5, vigorous: 7.0 },
  },

  // Other Activities
  {
    id: "dancing",
    nameFa: "رقص",
    category: "other",
    motionKind: "dancing",
    metByIntensity: { light: 3.8, moderate: 5.0, vigorous: 6.5 },
  },
  {
    id: "home-workout",
    nameFa: "تمرین خانگی / پروانه",
    category: "other",
    motionKind: "jumping-jacks",
    metByIntensity: { light: 3.8, moderate: 5.0, vigorous: 8.0 },
  },
  {
    id: "general-exercise",
    nameFa: "ورزش عمومی / ایروبیک",
    category: "other",
    motionKind: "aerobics",
    metByIntensity: { light: 4.5, moderate: 6.5, vigorous: 8.0 },
  },
];

export interface WorkoutRecord {
  id: string;
  activityId: string;
  nameFa: string;
  category: ActivityCategoryId;
  motionKind: ActivityMotionKind;
  /** 0 = شنبه .. 6 = جمعه */
  dayIndex: number;
  startTime: string;
  durationMin: number;
  intensity: WorkoutIntensity;
  met: number;
  estimatedKcal: number;
  /** Present when imported from Health Connect so we never double-calculate */
  deviceActiveKcal?: number;
  distanceKm?: number;
  heartRateBpm?: number;
  source: "manual" | "health-connect-sample";
}

/**
 * Exact MET formula matching NouraFlutterApp/lib/logic/exercises.dart:
 * kcal = Math.round(MET × 3.5 × weightKg / 200 × minutes)
 */
export function calculateMetKcal(
  met: number,
  weightKg: number,
  durationMin: number
): number {
  if (!(met > 0) || !(weightKg > 0) || !(durationMin > 0)) return 0;
  return Math.round(((met * 3.5 * weightKg) / 200) * durationMin);
}

export function getActivityById(id: string): ActivityDefinition {
  return ACTIVITY_CATALOG.find((a) => a.id === id) ?? ACTIVITY_CATALOG[0];
}

export function workoutDisplayKcal(w: WorkoutRecord): number {
  return w.deviceActiveKcal !== undefined ? w.deviceActiveKcal : w.estimatedKcal;
}

export function isDuplicateWorkout(
  existing: WorkoutRecord[],
  candidate: Pick<WorkoutRecord, "activityId" | "dayIndex" | "startTime">
): boolean {
  return existing.some(
    (w) =>
      w.activityId === candidate.activityId &&
      w.dayIndex === candidate.dayIndex &&
      w.startTime === candidate.startTime
  );
}

/**
 * Clearly labeled illustrative preview workouts (70 kg reference body weight).
 * Active today = چهارشنبه (dayIndex 4). Days with no workouts (یکشنبه، سه‌شنبه، جمعه)
 * demonstrate calm inactive-day states without errors.
 */
export const DEFAULT_TODAY_INDEX = 4; // چهارشنبه
export const DEFAULT_WEIGHT_KG = 70;

export const INITIAL_SAMPLE_WORKOUTS: WorkoutRecord[] = [
  {
    id: "sample-sat-walk",
    activityId: "walking",
    nameFa: "پیاده‌روی",
    category: "cardio",
    motionKind: "walking",
    dayIndex: 0, // شنبه
    startTime: "07:30",
    durationMin: 40,
    intensity: "vigorous",
    met: 4.3,
    estimatedKcal: calculateMetKcal(4.3, 70, 40),
    distanceKm: 3.4,
    source: "health-connect-sample",
    deviceActiveKcal: 205,
  },
  {
    id: "sample-mon-strength",
    activityId: "bodybuilding",
    nameFa: "بدنسازی با هالتر",
    category: "strength",
    motionKind: "barbell",
    dayIndex: 2, // دوشنبه
    startTime: "18:15",
    durationMin: 45,
    intensity: "moderate",
    met: 5.0,
    estimatedKcal: calculateMetKcal(5.0, 70, 45),
    source: "manual",
  },
  {
    id: "sample-wed-cycle",
    activityId: "cycling",
    nameFa: "دوچرخه‌سواری",
    category: "cardio",
    motionKind: "cycling",
    dayIndex: 4, // چهارشنبه (امروز نمونه)
    startTime: "08:00",
    durationMin: 35,
    intensity: "moderate",
    met: 6.8,
    estimatedKcal: calculateMetKcal(6.8, 70, 35),
    distanceKm: 10.2,
    source: "manual",
  },
  {
    id: "sample-wed-yoga",
    activityId: "yoga",
    nameFa: "یوگا",
    category: "mind",
    motionKind: "yoga",
    dayIndex: 4, // چهارشنبه (امروز نمونه)
    startTime: "19:30",
    durationMin: 25,
    intensity: "moderate",
    met: 3.0,
    estimatedKcal: calculateMetKcal(3.0, 70, 25),
    source: "manual",
  },
  {
    id: "sample-thu-swim",
    activityId: "swimming",
    nameFa: "شنا",
    category: "cardio",
    motionKind: "swimming",
    dayIndex: 5, // پنجشنبه
    startTime: "17:00",
    durationMin: 30,
    intensity: "moderate",
    met: 7.0,
    estimatedKcal: calculateMetKcal(7.0, 70, 30),
    source: "manual",
  },
];

const ACTIVITY_STORAGE_KEY = "noura-activity-v1";

export function loadPersistedActivity(): {
  workouts: WorkoutRecord[];
  weightKg: number;
} {
  if (typeof window === "undefined") {
    return { workouts: INITIAL_SAMPLE_WORKOUTS, weightKg: DEFAULT_WEIGHT_KG };
  }
  try {
    const raw = window.localStorage.getItem(ACTIVITY_STORAGE_KEY);
    if (!raw) {
      return { workouts: INITIAL_SAMPLE_WORKOUTS, weightKg: DEFAULT_WEIGHT_KG };
    }
    const parsed = JSON.parse(raw) as {
      workouts?: WorkoutRecord[];
      weightKg?: number;
    };
    return {
      workouts: Array.isArray(parsed.workouts)
        ? parsed.workouts
        : INITIAL_SAMPLE_WORKOUTS,
      weightKg:
        typeof parsed.weightKg === "number" &&
        parsed.weightKg >= 30 &&
        parsed.weightKg <= 220
          ? parsed.weightKg
          : DEFAULT_WEIGHT_KG,
    };
  } catch {
    return { workouts: INITIAL_SAMPLE_WORKOUTS, weightKg: DEFAULT_WEIGHT_KG };
  }
}

export function savePersistedActivity(
  workouts: WorkoutRecord[],
  weightKg: number
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      ACTIVITY_STORAGE_KEY,
      JSON.stringify({ workouts, weightKg })
    );
    window.dispatchEvent(
      new CustomEvent("noura:activity-updated", {
        detail: { workouts, weightKg },
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}
