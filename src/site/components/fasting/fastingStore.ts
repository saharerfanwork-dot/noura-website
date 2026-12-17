import { faNum } from "../../../lib/format";
import { faPlainDigits, gregorianToJalali, JALALI_MONTHS } from "../cycle/cycleCalculation";
import {
  ActiveFastingSession,
  CheckInTiming,
  FastingHistoryRecord,
  FastingPersistedState,
  FastingPlanConfig,
  FastingPlanId,
  FastingReminder,
  FastingSchedule,
  FastingSessionStatus,
  MoodOption,
  SafetyConditionId,
  SymptomOption,
} from "./fastingTypes";

export const PERSIAN_WEEKDAYS = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
] as const;

export const FASTING_PLAN_CATALOG: FastingPlanConfig[] = [
  {
    id: "12:12",
    ratio: "۱۲:۱۲",
    nameFa: "ریتم روز و شب",
    fastHours: 12,
    eatHours: 12,
    levelFa: "مبتدی",
    descriptionFa:
      "۱۲ ساعت ناشتا و ۱۲ ساعت پنجره‌ی غذا؛ نزدیک به ریتم طبیعی شبانه‌روزی و مناسب برای شروع آرام.",
  },
  {
    id: "13:11",
    ratio: "۱۳:۱۱",
    nameFa: "تعادل تدریجی",
    fastHours: 13,
    eatHours: 11,
    levelFa: "آسان",
    descriptionFa:
      "۱۳ ساعت ناشتا و ۱۱ ساعت پنجره‌ی غذا؛ پلی ملایم برای افرادی که می‌خواهند فاصله‌ی شبانه را کمی بیشتر کنند.",
  },
  {
    id: "14:10",
    ratio: "۱۴:۱۰",
    nameFa: "ملایم و پایدار",
    fastHours: 14,
    eatHours: 10,
    levelFa: "آسان تا متوسط",
    descriptionFa:
      "۱۴ ساعت ناشتا و ۱۰ ساعت پنجره‌ی غذا؛ گزینه‌ای متعادل که با برنامه کاری و خانوادگی روزانه هماهنگ می‌شود.",
  },
  {
    id: "16:8",
    ratio: "۱۶:۸",
    nameFa: "الگوی متداول",
    fastHours: 16,
    eatHours: 8,
    levelFa: "متوسط",
    descriptionFa:
      "۱۶ ساعت ناشتا و ۸ ساعت پنجره‌ی غذا؛ شناخته‌شده‌ترین الگوی فستینگ متناوب در پژوهش‌های تغذیه.",
  },
  {
    id: "18:6",
    ratio: "۱۸:۶",
    nameFa: "فشرده",
    fastHours: 18,
    eatHours: 6,
    levelFa: "پیشرفته",
    descriptionFa:
      "۱۸ ساعت ناشتا و ۶ ساعت پنجره‌ی غذا؛ فقط برای افرادی که قبلاً با الگوهای سبک‌تر راحت بوده‌اند.",
  },
  {
    id: "custom",
    ratio: "سفارشی",
    nameFa: "برنامه‌ی دلخواه شما",
    fastHours: 15,
    eatHours: 9,
    levelFa: "شخصی‌سازی",
    descriptionFa:
      "تعیین مدت ناشتا، بازه‌ی غذاخوردن، ساعت شروع/پایان و روزهای فعال متناسب با شرایط واقعی شما.",
  },
];

export const SCALE_1_TO_5_LABELS = [
  { value: 1, label: "بسیار کم" },
  { value: 2, label: "کم" },
  { value: 3, label: "متوسط" },
  { value: 4, label: "زیاد" },
  { value: 5, label: "بسیار زیاد" },
] as const;

export const CHECKIN_TIMING_LABELS: Record<CheckInTiming, string> = {
  before: "پیش از فستینگ",
  during: "حین فستینگ",
  after: "پس از فستینگ",
};

export const MOOD_OPTIONS: { id: MoodOption; labelFa: string }[] = [
  { id: "good", labelFa: "خوب" },
  { id: "calm", labelFa: "آرام" },
  { id: "neutral", labelFa: "معمولی" },
  { id: "stressed", labelFa: "تحت فشار" },
  { id: "irritable", labelFa: "کلافه" },
  { id: "low", labelFa: "کم‌حوصله" },
];

export const SYMPTOM_OPTIONS: {
  id: SymptomOption;
  labelFa: string;
  concerning?: boolean;
}[] = [
  { id: "headache", labelFa: "سردرد" },
  { id: "dizziness", labelFa: "سرگیجه", concerning: true },
  { id: "nausea", labelFa: "حالت تهوع", concerning: true },
  { id: "weakness", labelFa: "ضعف", concerning: true },
  { id: "fatigue", labelFa: "خستگی" },
  { id: "thirst", labelFa: "تشنگی" },
  { id: "none", labelFa: "بدون علامت" },
];

export const SAFETY_CONDITIONS: { id: SafetyConditionId; labelFa: string }[] = [
  { id: "pregnancy", labelFa: "بارداری یا قصد بارداری" },
  { id: "breastfeeding", labelFa: "دوران شیردهی" },
  { id: "eating_disorder", labelFa: "سابقه‌ی اختلالات خوردن" },
  { id: "diabetes", labelFa: "دیابت یا اختلال تنظیم قند خون" },
  { id: "chronic_condition", labelFa: "بیماری مزمن قلبی، کلیوی یا کبدی" },
  {
    id: "medications",
    labelFa: "مصرف داروهایی که همراه غذا هستند یا قند خون را تغییر می‌دهند",
  },
];

export function formatJalaliFromTimestamp(ts: number): string {
  const j = gregorianToJalali(new Date(ts));
  return `${faPlainDigits(j.day)} ${JALALI_MONTHS[j.month - 1]} ${faPlainDigits(
    j.year
  )}`;
}

export function formatClockFromTimestamp(ts: number): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${faPlainDigits(Number(hh)).padStart(2, "۰")}:${faPlainDigits(
    Number(mm)
  ).padStart(2, "۰")}`;
}

export function getPersianWeekdayIndex(date: Date): number {
  // JS getDay(): 0=Sun..6=Sat -> Persian: 0=Sat(6)..6=Fri(5)
  return (date.getDay() + 1) % 7;
}

export function addHoursToClock(clock: string, addHours: number): string {
  const [hStr, mStr] = clock.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return "12:00";
  const totalMin = ((h * 60 + m + Math.round(addHours * 60)) % 1440 + 1440) % 1440;
  const outH = String(Math.floor(totalMin / 60)).padStart(2, "0");
  const outM = String(totalMin % 60).padStart(2, "0");
  return `${outH}:${outM}`;
}

export function formatClockFa(clock: string): string {
  const [hStr = "00", mStr = "00"] = clock.split(":");
  return `${faPlainDigits(Number(hStr)).padStart(2, "۰")}:${faPlainDigits(
    Number(mStr)
  ).padStart(2, "۰")}`;
}

export function formatHmsFa(ms: number): {
  hoursStr: string;
  minsStr: string;
  secsStr: string;
  text: string;
} {
  const safeSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(safeSec / 3600);
  const m = Math.floor((safeSec % 3600) / 60);
  const s = safeSec % 60;
  const hoursStr = String(h).padStart(2, "0").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
  const minsStr = String(m).padStart(2, "0").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
  const secsStr = String(s).padStart(2, "0").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
  return {
    hoursStr,
    minsStr,
    secsStr,
    text: `${hoursStr}:${minsStr}:${secsStr}`,
  };
}

export function formatHoursMinutesFa(ms: number): string {
  const totalMin = Math.max(0, Math.floor(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${faNum(m)} دقیقه`;
  if (m === 0) return `${faNum(h)} ساعت`;
  return `${faNum(h)} ساعت و ${faNum(m)} دقیقه`;
}

export function getEffectivePlan(schedule: FastingSchedule): {
  id: FastingPlanId;
  ratio: string;
  nameFa: string;
  fastHours: number;
  eatHours: number;
} {
  const found = FASTING_PLAN_CATALOG.find((p) => p.id === schedule.planId);
  if (schedule.planId === "custom") {
    const fh = Math.max(10, Math.min(20, schedule.customFastHours));
    const eh = Math.max(4, Math.min(14, schedule.customEatHours));
    return {
      id: "custom",
      ratio: `${faNum(fh)}:${faNum(eh)}`,
      nameFa: "برنامه‌ی سفارشی شما",
      fastHours: fh,
      eatHours: eh,
    };
  }
  const p = found ?? FASTING_PLAN_CATALOG[3];
  return {
    id: p.id,
    ratio: p.ratio,
    nameFa: p.nameFa,
    fastHours: p.fastHours,
    eatHours: p.eatHours,
  };
}

/**
 * Computes exact elapsed, paused, remaining, and completion percentage for an active session.
 * Never returns negative values and never advances elapsed time while paused.
 */
export function computeSessionTiming(
  session: ActiveFastingSession | null,
  nowMs: number
): {
  status: FastingSessionStatus;
  elapsedMs: number;
  remainingMs: number;
  percent: number;
  effectiveEndAt: number;
} {
  if (!session) {
    return {
      status: "not_started",
      elapsedMs: 0,
      remainingMs: 0,
      percent: 0,
      effectiveEndAt: nowMs,
    };
  }

  if (session.pausedAt !== null) {
    const elapsedMs = Math.max(
      0,
      session.pausedAt - session.startedAt - session.accumulatedPausedMs
    );
    const remainingMs = Math.max(0, session.plannedDurationMs - elapsedMs);
    const percent = Math.min(
      100,
      Math.round((elapsedMs / Math.max(1, session.plannedDurationMs)) * 100)
    );
    const currentPauseElapsed = Math.max(0, nowMs - session.pausedAt);
    return {
      status: "paused",
      elapsedMs,
      remainingMs,
      percent,
      effectiveEndAt:
        session.startedAt +
        session.plannedDurationMs +
        session.accumulatedPausedMs +
        currentPauseElapsed,
    };
  }

  const elapsedMs = Math.max(
    0,
    nowMs - session.startedAt - session.accumulatedPausedMs
  );
  const remainingMs = Math.max(0, session.plannedDurationMs - elapsedMs);
  const percent = Math.min(
    100,
    Math.round((elapsedMs / Math.max(1, session.plannedDurationMs)) * 100)
  );
  const effectiveEndAt =
    session.startedAt + session.plannedDurationMs + session.accumulatedPausedMs;

  return {
    status: elapsedMs >= session.plannedDurationMs ? "completed" : "fasting",
    elapsedMs,
    remainingMs,
    percent,
    effectiveEndAt,
  };
}

export const DEFAULT_REMINDERS: FastingReminder[] = [
  {
    id: "rem-start",
    kind: "start",
    titleFa: "شروع پنجره‌ی فستینگ",
    enabled: true,
    time: "20:00",
    weekdays: [0, 1, 2, 3, 4, 5],
  },
  {
    id: "rem-end",
    kind: "end",
    titleFa: "پایان مورد انتظار فستینگ",
    enabled: true,
    time: "12:00",
    weekdays: [0, 1, 2, 3, 4, 5],
  },
  {
    id: "rem-checkin",
    kind: "checkin",
    titleFa: "ثبت وضعیت جسمی و احساسی (Check-in)",
    enabled: true,
    time: "10:00",
    weekdays: [0, 2, 4],
  },
  {
    id: "rem-meal",
    kind: "meal",
    titleFa: "آغاز پنجره‌ی وعده‌ی غذایی اول",
    enabled: false,
    time: "12:15",
    weekdays: [0, 1, 2, 3, 4, 5, 6],
  },
];

// Deterministic sample history strictly anchored cleanly without dynamic Date.now() during SSR
const BASE_SAMPLE_DAY_MS = Date.UTC(2026, 11, 12, 16, 30, 0); // Saturday UTC ~ 20:00 Tehran

export function createInitialSampleHistory(): FastingHistoryRecord[] {
  const mk = (
    id: string,
    daysAfterSat: number,
    planId: FastingPlanId,
    planRatio: string,
    planNameFa: string,
    plannedH: number,
    actualH: number,
    status: "completed" | "ended_early"
  ): FastingHistoryRecord => {
    const start = BASE_SAMPLE_DAY_MS + daysAfterSat * 86400000;
    const end = start + Math.round(actualH * 3600000);
    return {
      id,
      planId,
      planRatio,
      planNameFa,
      startedAt: start,
      endedAt: end,
      plannedDurationMs: plannedH * 3600000,
      actualDurationMs: Math.round(actualH * 3600000),
      pausedTotalMs: 0,
      status,
      weekdayIndex: daysAfterSat % 7,
      jalaliDateStr: formatJalaliFromTimestamp(end),
      startClock: "۲۰:۰۰",
      endClock: actualH >= 16 ? "۱۲:۰۰" : "۱۱:۱۰",
      isSample: true,
    };
  };

  return [
    mk("sample-f-1", 0, "16:8", "۱۶:۸", "الگوی متداول", 16, 16.0, "completed"),
    mk("sample-f-2", 1, "16:8", "۱۶:۸", "الگوی متداول", 16, 15.2, "ended_early"),
    mk("sample-f-3", 2, "14:10", "۱۴:۱۰", "ملایم و پایدار", 14, 14.0, "completed"),
    mk("sample-f-4", 4, "16:8", "۱۶:۸", "الگوی متداول", 16, 16.0, "completed"),
  ];
}

export const INITIAL_FASTING_STATE: FastingPersistedState = {
  schedule: {
    planId: "16:8",
    customFastHours: 15,
    customEatHours: 9,
    startTime: "20:00",
    endTime: "12:00",
    activeWeekdays: [0, 1, 2, 3, 4, 5],
  },
  activeSession: null,
  lastOutcome: "not_started",
  history: createInitialSampleHistory(),
  checkIns: [
    {
      id: "sample-ci-1",
      sessionId: "sample-f-4",
      timestamp: BASE_SAMPLE_DAY_MS + 4 * 86400000 + 13 * 3600000,
      jalaliDateStr: formatJalaliFromTimestamp(
        BASE_SAMPLE_DAY_MS + 4 * 86400000 + 13 * 3600000
      ),
      timeClock: "۰۹:۰۰",
      timing: "during",
      hunger: 2,
      energy: 4,
      focus: 4,
      mood: "calm",
      symptoms: ["thirst"],
      note: "نوشیدن آب کافی در طول صبح کمک زیادی به تمرکز کرد. (نمونه)",
    },
  ],
  safety: {
    screened: false,
    selectedConditions: [],
    confirmedSuitable: false,
  },
  reminders: DEFAULT_REMINDERS,
};

const STORAGE_KEY = "noura-fasting-state-v1";

export function loadFastingState(): FastingPersistedState {
  if (typeof window === "undefined") return INITIAL_FASTING_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_FASTING_STATE;
    const parsed = JSON.parse(raw) as Partial<FastingPersistedState>;
    return {
      schedule: parsed.schedule ?? INITIAL_FASTING_STATE.schedule,
      activeSession: parsed.activeSession ?? null,
      lastOutcome: parsed.lastOutcome ?? "not_started",
      history: Array.isArray(parsed.history)
        ? parsed.history
        : INITIAL_FASTING_STATE.history,
      checkIns: Array.isArray(parsed.checkIns)
        ? parsed.checkIns
        : INITIAL_FASTING_STATE.checkIns,
      safety: parsed.safety ?? INITIAL_FASTING_STATE.safety,
      reminders: Array.isArray(parsed.reminders)
        ? parsed.reminders
        : INITIAL_FASTING_STATE.reminders,
    };
  } catch {
    return INITIAL_FASTING_STATE;
  }
}

export function saveFastingState(state: FastingPersistedState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
