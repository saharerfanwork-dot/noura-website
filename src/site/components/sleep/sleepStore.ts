import { faNum } from "../../../lib/format";
import {
  SSR_TODAY_KEY,
  addDaysToKey,
  localDateKey,
  parseDateKey,
} from "../wellness/jalaliCalendar";

export const SLEEP_STORAGE_KEY = "cy-sleep-v1";

export type SleepTagId =
  | "caffeine"
  | "screens"
  | "late_meal"
  | "exercise"
  | "stress"
  | "relax"
  | "travel"
  | "illness";

export const SLEEP_TAGS: Record<SleepTagId, string> = {
  caffeine: "کافئین دیرهنگام",
  screens: "صفحه‌نمایش پیش از خواب",
  late_meal: "غذای دیرهنگام",
  exercise: "ورزش",
  stress: "استرس",
  relax: "آرام‌سازی",
  travel: "سفر",
  illness: "ناخوشی",
};

export const SLEEP_TAG_ORDER: SleepTagId[] = [
  "caffeine",
  "screens",
  "late_meal",
  "exercise",
  "stress",
  "relax",
  "travel",
  "illness",
];

export type CoachingHabitId =
  | "consistent"
  | "wind_down"
  | "caffeine"
  | "screens"
  | "daylight";

export const COACHING_HABITS: Record<CoachingHabitId, string> = {
  consistent: "زمان بیداری ثابتی انتخاب کردم",
  wind_down: "پیش از خواب زمانی برای آرام‌شدن گذاشتم",
  caffeine: "کافئین را به ساعات زودتر روز محدود کردم",
  screens: "استفاده از صفحه‌نمایش را پیش از خواب کمتر کردم",
  daylight: "در ابتدای روز زمانی در روشنایی گذراندم",
};

export const QUALITY_LABELS = ["خیلی کم", "کم", "متوسط", "خوب", "عالی"] as const;

export const SLEEP_SURVEY_QUESTIONS: {
  id: string;
  question: string;
  options: string[];
}[] = [
  {
    id: "regularity",
    question: "ساعت خواب و بیداری شما چقدر ثابت است؟",
    options: ["بیشتر روزها ثابت", "گاهی متغیر", "اغلب متغیر"],
  },
  {
    id: "interruptions",
    question: "معمولاً خواب شما چقدر قطع می‌شود؟",
    options: ["به‌ندرت", "گاهی", "بیشتر شب‌ها"],
  },
  {
    id: "caffeine",
    question: "کافئین در عصر یا شب؟",
    options: ["معمولاً نه", "گاهی", "بیشتر روزها"],
  },
  {
    id: "screens",
    question: "صفحه‌نمایش در زمان نزدیک خواب؟",
    options: ["کم", "متوسط", "زیاد"],
  },
  {
    id: "satisfaction",
    question: "رضایت شما از خواب اخیر؟",
    options: ["خوب", "متوسط", "کم"],
  },
];

export type SleepRecordKind = "night" | "nap";

export interface SleepRecord {
  id: string;
  startIso: string;
  endIso: string;
  kind: SleepRecordKind;
  quality?: number;
  tags: SleepTagId[];
  note: string;
}

export interface SleepAnnotation {
  tags: SleepTagId[];
  note: string;
  quality?: number;
}

export interface SleepProgram {
  started: string; // YYYY-MM-DD
  answers: Record<string, number>;
  checks: Record<string, CoachingHabitId[]>;
  reviews: Record<string, number>;
  paused: boolean;
}

export interface SleepDocument {
  goalMin: number;
  bed: number; // minutes from midnight (0..1439)
  wake: number; // minutes from midnight (0..1439)
  manual: SleepRecord[];
  annotations: Record<string, SleepAnnotation>;
  program: SleepProgram | null;
}

/** Derived view of a recorded night matching Flutter `SleepNight` (manual never invents stages). */
export interface SleepNightView {
  id: string;
  date: string; // wake date YYYY-MM-DD
  start: Date;
  end: Date;
  asleepMin: number;
  inBedMin: number;
  source: "manual";
  measured: false;
  quality?: number;
  tags: SleepTagId[];
  note: string;
}

export function defaultSleepDoc(): SleepDocument {
  return {
    goalMin: 480, // 8h midpoint of 7-9h adult recommendation
    bed: 22 * 60 + 45, // 22:45
    wake: 7 * 60, // 07:00
    manual: [],
    annotations: {},
    program: null,
  };
}

function clampInt(v: unknown, fallback: number, min: number, max: number): number {
  const n = typeof v === "number" ? Math.round(v) : fallback;
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : fallback));
}

function sanitizeSleepDoc(raw: unknown): SleepDocument {
  const base = defaultSleepDoc();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Record<string, unknown>;

  const manual: SleepRecord[] = [];
  if (Array.isArray(r.manual)) {
    for (const item of r.manual) {
      if (!item || typeof item !== "object") continue;
      const m = item as Record<string, unknown>;
      const startIso = typeof m.startIso === "string" ? m.startIso : typeof m.start === "string" ? m.start : "";
      const endIso = typeof m.endIso === "string" ? m.endIso : typeof m.end === "string" ? m.end : "";
      const s = new Date(startIso);
      const e = new Date(endIso);
      if (!startIso || !endIso || Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e <= s) {
        continue;
      }
      const tags = Array.isArray(m.tags)
        ? m.tags.filter((t): t is SleepTagId => typeof t === "string" && t in SLEEP_TAGS)
        : [];
      manual.push({
        id:
          typeof m.id === "string" && m.id
            ? m.id
            : `${m.kind === "nap" ? "nap" : "night"}-${localDateKey(e)}-${manual.length}`,
        startIso: s.toISOString(),
        endIso: e.toISOString(),
        kind: m.kind === "nap" ? "nap" : "night",
        quality:
          typeof m.quality === "number" && m.quality >= 1 && m.quality <= 5
            ? Math.round(m.quality)
            : undefined,
        tags,
        note: typeof m.note === "string" ? m.note : "",
      });
    }
  }
  manual.sort((a, b) => new Date(b.endIso).getTime() - new Date(a.endIso).getTime());

  const annotations: Record<string, SleepAnnotation> = {};
  if (r.annotations && typeof r.annotations === "object") {
    for (const [k, v] of Object.entries(r.annotations as Record<string, unknown>)) {
      if (parseDateKey(k) === null || !v || typeof v !== "object") continue;
      const a = v as Record<string, unknown>;
      const tags = Array.isArray(a.tags)
        ? a.tags.filter((t): t is SleepTagId => typeof t === "string" && t in SLEEP_TAGS)
        : [];
      const note = typeof a.note === "string" ? a.note : "";
      const quality =
        typeof a.quality === "number" && a.quality >= 1 && a.quality <= 5
          ? Math.round(a.quality)
          : undefined;
      if (tags.length > 0 || note.trim() || quality !== undefined) {
        annotations[k] = { tags, note, quality };
      }
    }
  }

  let program: SleepProgram | null = null;
  if (r.program && typeof r.program === "object") {
    const p = r.program as Record<string, unknown>;
    if (typeof p.started === "string" && parseDateKey(p.started)) {
      const answers: Record<string, number> = {};
      if (p.answers && typeof p.answers === "object") {
        for (const [k, v] of Object.entries(p.answers as Record<string, unknown>)) {
          if (typeof v === "number") answers[k] = Math.round(v);
        }
      }
      const checks: Record<string, CoachingHabitId[]> = {};
      if (p.checks && typeof p.checks === "object") {
        for (const [k, v] of Object.entries(p.checks as Record<string, unknown>)) {
          if (Array.isArray(v)) {
            checks[k] = v.filter(
              (h): h is CoachingHabitId => typeof h === "string" && h in COACHING_HABITS
            );
          }
        }
      }
      const reviews: Record<string, number> = {};
      if (p.reviews && typeof p.reviews === "object") {
        for (const [k, v] of Object.entries(p.reviews as Record<string, unknown>)) {
          if (typeof v === "number") reviews[k] = clampInt(v, 3, 1, 5);
        }
      }
      program = {
        started: p.started,
        answers,
        checks,
        reviews,
        paused: p.paused === true,
      };
    }
  }

  return {
    goalMin: clampInt(r.goalMin, 480, 240, 720),
    bed: ((clampInt(r.bed, 22 * 60 + 45, 0, 1439) % 1440) + 1440) % 1440,
    wake: ((clampInt(r.wake, 7 * 60, 0, 1439) % 1440) + 1440) % 1440,
    manual: manual.slice(0, 400),
    annotations,
    program,
  };
}

export function readSleepDoc(): SleepDocument {
  if (typeof window === "undefined") return defaultSleepDoc();
  try {
    const raw = window.localStorage.getItem(SLEEP_STORAGE_KEY);
    if (!raw) return defaultSleepDoc();
    return sanitizeSleepDoc(JSON.parse(raw));
  } catch {
    return defaultSleepDoc();
  }
}

export function writeSleepDoc(doc: SleepDocument): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SLEEP_STORAGE_KEY, JSON.stringify(doc));
  } catch {
    // Ignore storage quota issues
  }
}

/** Converts `minutesFromMidnight` -> «۲۳:۳۰» */
export function formatClockFa(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(m / 60)).padStart(2, "0");
  const mm = String(m % 60).padStart(2, "0");
  return `${hh}:${mm}`.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

/** Converts Date -> «۲۳:۳۰» */
export function formatClockOfDate(dt: Date): string {
  return formatClockFa(dt.getHours() * 60 + dt.getMinutes());
}

/** Converts minutes -> «۷ ساعت و ۱۵ دقیقه» */
export function formatSleepDurationFa(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${faNum(m)} دقیقه`;
  if (m === 0) return `${faNum(h)} ساعت`;
  return `${faNum(h)} ساعت و ${faNum(m)} دقیقه`;
}

/** Builds accurate start/end Date objects, handling sleep crossing midnight. */
export function buildRecordTimestamps(params: {
  wakeDateKey: string;
  bedClock: string; // HH:MM ascii
  wakeClock: string; // HH:MM ascii
  startedPreviousDay: boolean;
}): { start: Date; end: Date } | null {
  const wakeDate = parseDateKey(params.wakeDateKey);
  if (!wakeDate) return null;
  const [bh = 23, bm = 0] = params.bedClock.split(":").map(Number);
  const [wh = 7, wm = 0] = params.wakeClock.split(":").map(Number);
  const startKey = params.startedPreviousDay
    ? addDaysToKey(params.wakeDateKey, -1)
    : params.wakeDateKey;
  const startDate = parseDateKey(startKey);
  if (!startDate) return null;

  const start = new Date(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate(),
    bh,
    bm
  );
  const end = new Date(
    wakeDate.getFullYear(),
    wakeDate.getMonth(),
    wakeDate.getDate(),
    wh,
    wm
  );
  return { start, end };
}

export function getSleepNights(doc: SleepDocument): SleepNightView[] {
  return doc.manual
    .filter((r) => r.kind === "night")
    .map((r) => {
      const start = new Date(r.startIso);
      const end = new Date(r.endIso);
      const mins = Math.max(1, Math.round((end.getTime() - start.getTime()) / 60000));
      return {
        id: r.id,
        date: localDateKey(end),
        start,
        end,
        asleepMin: mins,
        inBedMin: mins,
        source: "manual" as const,
        measured: false as const,
        quality: r.quality,
        tags: r.tags,
        note: r.note,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getNapsForDate(doc: SleepDocument, dateKey: string): SleepRecord[] {
  return doc.manual
    .filter((r) => r.kind === "nap" && localDateKey(new Date(r.endIso)) === dateKey)
    .sort((a, b) => new Date(a.startIso).getTime() - new Date(b.startIso).getTime());
}

export function saveSleepRecord(params: {
  doc: SleepDocument;
  record: SleepRecord;
  replacesId?: string | null;
  todayKey: string;
}): { doc: SleepDocument; error?: string } {
  const { doc, record, replacesId = null, todayKey } = params;
  const start = new Date(record.startIso);
  const end = new Date(record.endIso);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return { doc, error: "زمان پایان باید پس از زمان شروع باشد." };
  }
  const minutes = Math.round((end.getTime() - start.getTime()) / 60000);
  if (record.kind === "nap" && (minutes < 10 || minutes > 180)) {
    return { doc, error: "چرت را بین ۱۰ دقیقه تا ۳ ساعت ثبت کنید." };
  }
  if (record.kind === "night" && (minutes < 60 || minutes > 960)) {
    return { doc, error: "مدت خواب شب را بین ۱ تا ۱۶ ساعت بررسی کنید." };
  }
  const wakeKey = localDateKey(end);
  if (wakeKey > todayKey) {
    return { doc, error: "زمان بیداری نمی‌تواند در آینده باشد." };
  }
  if (record.note.length > 2000) {
    return { doc, error: "یادداشت باید حداکثر ۲۰۰۰ نویسه باشد." };
  }

  const others = doc.manual.filter((r) => r.id !== replacesId && r.id !== record.id);
  if (
    record.kind === "night" &&
    others.some((r) => r.kind === "night" && localDateKey(new Date(r.endIso)) === wakeKey)
  ) {
    return {
      doc,
      error: "برای این تاریخ خواب شب ثبت شده است. همان مورد را ویرایش کنید.",
    };
  }
  if (
    others.some((r) => {
      const os = new Date(r.startIso).getTime();
      const oe = new Date(r.endIso).getTime();
      return start.getTime() < oe && end.getTime() > os;
    })
  ) {
    return { doc, error: "این زمان با خواب یا چرت ثبت‌شده‌ی دیگری هم‌پوشانی دارد." };
  }

  const nextManual = [record, ...others].sort(
    (a, b) => new Date(b.endIso).getTime() - new Date(a.endIso).getTime()
  );
  return {
    doc: {
      ...doc,
      manual: nextManual.slice(0, 400),
    },
  };
}

export function deleteSleepRecord(doc: SleepDocument, id: string): SleepDocument {
  return {
    ...doc,
    manual: doc.manual.filter((r) => r.id !== id),
  };
}

export function saveSleepAnnotation(
  doc: SleepDocument,
  dateKey: string,
  annotation: SleepAnnotation
): SleepDocument {
  const nextAnnotations = { ...doc.annotations };
  if (
    annotation.tags.length === 0 &&
    annotation.note.trim().length === 0 &&
    annotation.quality === undefined
  ) {
    delete nextAnnotations[dateKey];
  } else {
    nextAnnotations[dateKey] = {
      tags: annotation.tags,
      note: annotation.note.trim(),
      quality: annotation.quality,
    };
  }
  return {
    ...doc,
    annotations: nextAnnotations,
  };
}

/** Circular 24-hour clock statistics ported from `sleep.dart` (`sleepClockStatistics`). */
export function sleepClockStatistics(minutesList: number[]): {
  mean: number;
  spread: number;
} {
  if (minutesList.length === 0) return { mean: 0, spread: 0 };
  const x = minutesList.reduce(
    (acc, m) => acc + Math.cos((m / 1440) * 2 * Math.PI),
    0
  );
  const y = minutesList.reduce(
    (acc, m) => acc + Math.sin((m / 1440) * 2 * Math.PI),
    0
  );
  const rawMean =
    Math.abs(x) + Math.abs(y) < 1e-9
      ? minutesList[0]
      : (((Math.atan2(y, x) / (2 * Math.PI)) * 1440) % 1440 + 1440) % 1440;
  const variance =
    minutesList.reduce((acc, m) => {
      const d = ((((m - rawMean + 720) % 1440) + 1440) % 1440) - 720;
      return acc + d * d;
    }, 0) / minutesList.length;

  return {
    mean: ((Math.round(rawMean) % 1440) + 1440) % 1440,
    spread: Math.sqrt(variance),
  };
}

export function regularityLabel(spreadMin: number): string {
  if (spreadMin <= 30) return "منظم";
  if (spreadMin <= 60) return "نسبتاً منظم";
  return "نامنظم";
}

export interface SleepSummary {
  nights: number;
  avgAsleep: number;
  avgBed: number;
  avgWake: number;
  bedSpread: number;
  wakeSpread: number;
  spread: number;
  metGoal: number;
  debtMin: number;
  avgQuality: number | null;
}

export function summariseSleep(
  nights: SleepNightView[],
  goalMin: number,
  annotations: Record<string, SleepAnnotation> = {}
): SleepSummary | null {
  if (nights.length === 0) return null;
  const bedStats = sleepClockStatistics(
    nights.map((n) => n.start.getHours() * 60 + n.start.getMinutes())
  );
  const wakeStats = sleepClockStatistics(
    nights.map((n) => n.end.getHours() * 60 + n.end.getMinutes())
  );
  const qualities = nights
    .map((n) => annotations[n.date]?.quality ?? n.quality)
    .filter((q): q is number => typeof q === "number");

  return {
    nights: nights.length,
    avgAsleep: nights.reduce((s, n) => s + n.asleepMin, 0) / nights.length,
    avgBed: bedStats.mean,
    avgWake: wakeStats.mean,
    bedSpread: bedStats.spread,
    wakeSpread: wakeStats.spread,
    spread: Math.max(bedStats.spread, wakeStats.spread),
    metGoal: nights.filter((n) => n.asleepMin >= goalMin).length,
    debtMin: nights.reduce((s, n) => s + Math.max(0, goalMin - n.asleepMin), 0),
    avgQuality:
      qualities.length > 0
        ? qualities.reduce((a, b) => a + b, 0) / qualities.length
        : null,
  };
}

export function averageSleepWindow(
  nights: SleepNightView[]
): { bed: number; wake: number } | null {
  if (nights.length === 0) return null;
  const bedStats = sleepClockStatistics(
    nights.map((n) => n.start.getHours() * 60 + n.start.getMinutes())
  );
  const wakeStats = sleepClockStatistics(
    nights.map((n) => n.end.getHours() * 60 + n.end.getMinutes())
  );
  return { bed: bedStats.mean, wake: wakeStats.mean };
}

export function sleepBaselineCount(
  nights: SleepNightView[],
  todayKey: string = SSR_TODAY_KEY
): number {
  const fromKey = addDaysToKey(todayKey, -13);
  return new Set(
    nights.filter((n) => n.date >= fromKey && n.date <= todayKey).map((n) => n.date)
  ).size;
}

export function programHabitsFromAnswers(
  answers: Record<string, number>
): CoachingHabitId[] {
  const list: CoachingHabitId[] = ["consistent", "wind_down"];
  if ((answers.caffeine ?? 0) > 0) list.push("caffeine");
  if ((answers.screens ?? 0) > 0) list.push("screens");
  list.push("daylight");
  return list;
}
