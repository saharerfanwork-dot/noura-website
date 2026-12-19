import {
  addDaysToKey,
  diffDaysKeys,
  fromJalali,
  localDateKey,
  parseDateKey,
  SSR_TODAY_KEY,
} from "../wellness/jalaliCalendar";
import { CyclePhaseId, CycleStatusPhase } from "./cycleCalculation";

export const CYCLE_STORAGE_KEY = "cy-cycle-v1";
const LEGACY_CYCLE_SESSION_KEY = "noura-cycle-session-v1";

export const FIGO_NORMAL_CYCLE_MIN = 24;
export const FIGO_NORMAL_CYCLE_MAX = 38;
export const FIGO_NORMAL_PERIOD_MAX = 8;

export type FlowLevel = "spotting" | "light" | "medium" | "heavy";

export const FLOW_NAMES: Record<FlowLevel, string> = {
  spotting: "لکه‌بینی",
  light: "کم",
  medium: "متوسط",
  heavy: "زیاد",
};

export const FLOW_ORDER: FlowLevel[] = ["spotting", "light", "medium", "heavy"];

export type CycleCategoryId =
  | "pain"
  | "feelings"
  | "energy"
  | "sleep"
  | "skin"
  | "digestion"
  | "appetite"
  | "discharge"
  | "activity"
  | "pms";

export interface CycleCategoryDef {
  id: CycleCategoryId;
  label: string;
  options: Record<string, string>;
}

/**
 * Exact 10 categories & options ported 1:1 from
 * `NouraFlutterApp/lib/data/cycle_journal.dart`.
 */
export const CYCLE_CATEGORIES: CycleCategoryDef[] = [
  {
    id: "pain",
    label: "درد",
    options: {
      cramps: "گرفتگی شکم",
      headache: "سردرد",
      backache: "کمردرد",
      breasts: "حساسیت سینه",
      pelvic: "درد لگن",
      none: "بدون درد",
    },
  },
  {
    id: "feelings",
    label: "حال‌وهوا",
    options: {
      calm: "آرام",
      happy: "شاد",
      energetic: "پرانرژی",
      irritable: "زودرنج",
      anxious: "مضطرب",
      low: "بی‌حوصله",
      sensitive: "حساس",
      swings: "تغییر خلق",
      focused: "متمرکز",
    },
  },
  {
    id: "energy",
    label: "انرژی",
    options: {
      high: "زیاد",
      normal: "معمولی",
      low: "کم",
      exhausted: "بسیار خسته",
    },
  },
  {
    id: "sleep",
    label: "خواب",
    options: {
      good: "آرام",
      restless: "ناآرام",
      insomnia: "سخت به خواب رفتم",
      sleepy: "خواب‌آلود",
    },
  },
  {
    id: "skin",
    label: "پوست و مو",
    options: {
      acne: "جوش",
      oily: "چرب",
      dry: "خشک",
      normal: "معمولی",
      hair: "تغییر مو",
    },
  },
  {
    id: "digestion",
    label: "گوارش",
    options: {
      bloating: "نفخ",
      nausea: "تهوع",
      constipation: "یبوست",
      diarrhea: "اسهال",
      normal: "معمولی",
    },
  },
  {
    id: "appetite",
    label: "اشتها",
    options: {
      normal: "معمولی",
      increased: "بیشتر",
      reduced: "کمتر",
      cravings: "هوس خوردن",
    },
  },
  {
    id: "discharge",
    label: "ترشحات",
    options: {
      dry: "خشک",
      sticky: "چسبناک",
      creamy: "کِرمی",
      watery: "آبکی",
      stretchy: "شفاف و کشسان",
      unusual: "متفاوت از معمول",
    },
  },
  {
    id: "activity",
    label: "فعالیت",
    options: {
      rest: "استراحت",
      light: "سبک",
      moderate: "متوسط",
      intense: "شدید",
    },
  },
  {
    id: "pms",
    label: "تجربهٔ پیش از قاعدگی",
    options: {
      pms: "نشانه‌های پیش از قاعدگی",
      none: "بدون نشانه",
    },
  },
];

export const CYCLE_CATEGORY_MAP: Record<CycleCategoryId, CycleCategoryDef> =
  Object.fromEntries(CYCLE_CATEGORIES.map((c) => [c.id, c])) as Record<
    CycleCategoryId,
    CycleCategoryDef
  >;

export const DEFAULT_ACTIVE_CATEGORIES: CycleCategoryId[] = [
  "pain",
  "feelings",
  "energy",
  "sleep",
  "skin",
  "digestion",
  "appetite",
];

export type LHResult = "positive" | "negative" | "unknown";

export interface CycleJournalEntry {
  flow?: FlowLevel;
  categories: Partial<Record<CycleCategoryId, string[]>>;
  note: string;
  temperature?: number;
  lh?: LHResult;
}

export interface CyclePreferences {
  started: boolean;
  paused: boolean;
  predictions: boolean;
  fertility: boolean;
  hormonal: boolean;
  manualCycle: boolean;
  manualPeriod: boolean;
  categories: CycleCategoryId[];
}

export interface CycleDocument {
  on: boolean;
  starts: string[];
  ends: Record<string, string>;
  bleedingDates?: string[];
  cycleLen: number;
  periodLen: number;
  excluded: string[];
  days: Record<string, CycleJournalEntry>;
  preferences: CyclePreferences;
}

export interface JournalPeriod {
  start: string;
  end: string | null;
  days: number | null;
}

export const EMPTY_ENTRY: CycleJournalEntry = {
  categories: {},
  note: "",
};

export function isCycleEntryEmpty(e: CycleJournalEntry | undefined | null): boolean {
  if (!e) return true;
  const hasCat = Object.values(e.categories || {}).some((arr) => arr && arr.length > 0);
  return (
    !e.flow &&
    !hasCat &&
    e.note.trim().length === 0 &&
    e.temperature == null &&
    !e.lh
  );
}

export function defaultCycleDoc(): CycleDocument {
  return {
    on: false,
    starts: [],
    ends: {},
    cycleLen: 28,
    periodLen: 5,
    excluded: [],
    days: {},
    preferences: {
      started: false,
      paused: false,
      predictions: true,
      fertility: false,
      hormonal: false,
      manualCycle: false,
      manualPeriod: false,
      categories: [...DEFAULT_ACTIVE_CATEGORIES],
    },
  };
}

function clampInt(val: unknown, fallback: number, min: number, max: number): number {
  const num = typeof val === "number" ? Math.round(val) : fallback;
  return Math.min(max, Math.max(min, Number.isFinite(num) ? num : fallback));
}

function sanitizeEntry(raw: unknown): CycleJournalEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const flow =
    typeof r.flow === "string" && r.flow in FLOW_NAMES ? (r.flow as FlowLevel) : undefined;
  const lh =
    r.lh === "positive" || r.lh === "negative" || r.lh === "unknown" ? r.lh : undefined;
  const temp =
    typeof r.temperature === "number" && Number.isFinite(r.temperature)
      ? r.temperature
      : undefined;
  const note = typeof r.note === "string" ? r.note : "";
  const categories: Partial<Record<CycleCategoryId, string[]>> = {};

  if (r.categories && typeof r.categories === "object") {
    for (const [k, v] of Object.entries(r.categories as Record<string, unknown>)) {
      const def = CYCLE_CATEGORY_MAP[k as CycleCategoryId];
      if (!def || !Array.isArray(v)) continue;
      const valid = v.filter((opt): opt is string => typeof opt === "string" && opt in def.options);
      if (valid.length > 0) categories[def.id] = Array.from(new Set(valid));
    }
  }

  const entry: CycleJournalEntry = { flow, categories, note, temperature: temp, lh };
  return isCycleEntryEmpty(entry) ? null : entry;
}

function normalizeCycleDoc(raw: unknown): CycleDocument {
  const base = defaultCycleDoc();
  if (!raw || typeof raw !== "object") return base;
  const j = raw as Record<string, unknown>;

  const starts = Array.isArray(j.starts)
    ? Array.from(
        new Set(j.starts.filter((s): s is string => typeof s === "string" && parseDateKey(s) !== null))
      ).sort()
    : [];

  const ends: Record<string, string> = {};
  if (j.ends && typeof j.ends === "object") {
    for (const [k, v] of Object.entries(j.ends as Record<string, unknown>)) {
      if (starts.includes(k) && typeof v === "string" && parseDateKey(v) !== null) {
        ends[k] = v;
      }
    }
  }

  const bleedingDates = Array.isArray(j.bleedingDates)
    ? Array.from(
        new Set(
          j.bleedingDates.filter((d): d is string => typeof d === "string" && parseDateKey(d) !== null)
        )
      ).sort()
    : undefined;

  const excluded = Array.isArray(j.excluded)
    ? Array.from(new Set(j.excluded.filter((s): s is string => typeof s === "string")))
    : [];

  const days: Record<string, CycleJournalEntry> = {};
  if (j.days && typeof j.days === "object") {
    for (const [k, v] of Object.entries(j.days as Record<string, unknown>)) {
      if (parseDateKey(k) === null) continue;
      const cleaned = sanitizeEntry(v);
      if (cleaned) days[k] = cleaned;
    }
  }

  const rawPrefs = (j.preferences && typeof j.preferences === "object"
    ? j.preferences
    : {}) as Record<string, unknown>;

  const cats = Array.isArray(rawPrefs.categories)
    ? rawPrefs.categories.filter(
        (c): c is CycleCategoryId => typeof c === "string" && c in CYCLE_CATEGORY_MAP
      )
    : [...DEFAULT_ACTIVE_CATEGORIES];

  const on = j.on === true && starts.length > 0;
  const started = rawPrefs.started === true || on;

  return {
    on,
    starts,
    ends,
    bleedingDates,
    cycleLen: clampInt(j.cycleLen, 28, 15, 90),
    periodLen: clampInt(j.periodLen, 5, 1, 30),
    excluded,
    days,
    preferences: {
      started,
      paused: rawPrefs.paused === true,
      predictions: rawPrefs.predictions !== false,
      fertility: rawPrefs.fertility === true,
      hormonal: rawPrefs.hormonal === true,
      manualCycle: rawPrefs.manualCycle === true,
      manualPeriod: rawPrefs.manualPeriod === true,
      categories: cats.length > 0 ? cats : [...DEFAULT_ACTIVE_CATEGORIES],
    },
  };
}

/** Migrate legacy sessionStorage `noura-cycle-session-v1` only once if `cy-cycle-v1` is absent. */
function migrateLegacyCycleSession(): CycleDocument | null {
  try {
    const raw = window.sessionStorage.getItem(LEGACY_CYCLE_SESSION_KEY);
    if (!raw) return null;
    const old = JSON.parse(raw) as {
      isEnabled?: boolean;
      prevStartDate?: { year: number; month: number; day: number } | null;
      startDate?: { year: number; month: number; day: number } | null;
      endDate?: { year: number; month: number; day: number } | null;
      bleedingIntensity?: string;
      symptoms?: string[];
    };
    if (!old.isEnabled || !old.startDate) return null;
    const doc = defaultCycleDoc();
    doc.preferences.started = true;
    const startKey = localDateKey(
      fromJalali(old.startDate.year, old.startDate.month, old.startDate.day)
    );
    const ends: Record<string, string> = {};
    const starts: string[] = [];
    if (old.prevStartDate) {
      starts.push(
        localDateKey(
          fromJalali(old.prevStartDate.year, old.prevStartDate.month, old.prevStartDate.day)
        )
      );
    }
    starts.push(startKey);
    if (old.endDate) {
      ends[startKey] = localDateKey(
        fromJalali(old.endDate.year, old.endDate.month, old.endDate.day)
      );
    }
    doc.starts = Array.from(new Set(starts)).sort();
    doc.ends = ends;
    doc.on = doc.starts.length > 0;

    // Preserve mapped symptoms on start day
    const painOpts: string[] = [];
    const digestionOpts: string[] = [];
    const appetiteOpts: string[] = [];
    for (const s of old.symptoms ?? []) {
      if (s === "گرفتگی") painOpts.push("cramps");
      if (s === "میگرن هورمونی") painOpts.push("headache");
      if (s === "تورم") digestionOpts.push("bloating");
      if (s === "هوس شیرینی") appetiteOpts.push("cravings");
    }
    const flowMap: Record<string, FlowLevel> = {
      لکه‌بینی: "spotting",
      سبک: "light",
      متوسط: "medium",
      شدید: "heavy",
    };
    const mappedFlow = old.bleedingIntensity ? flowMap[old.bleedingIntensity] : undefined;
    if (mappedFlow || painOpts.length || digestionOpts.length || appetiteOpts.length) {
      doc.days[startKey] = {
        flow: mappedFlow,
        categories: {
          ...(painOpts.length ? { pain: painOpts } : {}),
          ...(digestionOpts.length ? { digestion: digestionOpts } : {}),
          ...(appetiteOpts.length ? { appetite: appetiteOpts } : {}),
        },
        note: "",
      };
    }
    return doc;
  } catch {
    return null;
  }
}

export function readCycleDoc(): CycleDocument {
  if (typeof window === "undefined") return defaultCycleDoc();
  try {
    const raw = window.localStorage.getItem(CYCLE_STORAGE_KEY);
    if (raw) {
      return normalizeCycleDoc(JSON.parse(raw));
    }
    const migrated = migrateLegacyCycleSession();
    if (migrated) {
      writeCycleDoc(migrated);
      return migrated;
    }
    return defaultCycleDoc();
  } catch {
    return defaultCycleDoc();
  }
}

export function writeCycleDoc(doc: CycleDocument): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CYCLE_STORAGE_KEY, JSON.stringify(doc));
  } catch {
    // Ignore storage quota issues
  }
}

export function clearCycleDoc(): CycleDocument {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(CYCLE_STORAGE_KEY);
      window.sessionStorage.removeItem(LEGACY_CYCLE_SESSION_KEY);
    } catch {
      // Ignore
    }
  }
  return defaultCycleDoc();
}

export function getJournalPeriods(doc: CycleDocument): JournalPeriod[] {
  return doc.starts.map((start) => {
    const end = doc.ends[start] ?? null;
    const days = end ? diffDaysKeys(start, end) + 1 : null;
    return {
      start,
      end,
      days: days !== null && days >= 1 ? days : null,
    };
  });
}

export function getObservedBleedingDays(doc: CycleDocument): Set<string> {
  if (Array.isArray(doc.bleedingDates)) {
    return new Set(doc.bleedingDates);
  }
  const out = new Set<string>();
  for (const p of getJournalPeriods(doc)) {
    const last = p.end ?? p.start;
    const len = Math.max(1, diffDaysKeys(p.start, last) + 1);
    for (let i = 0; i < Math.min(len, 16); i++) {
      out.add(addDaysToKey(p.start, i));
    }
  }
  for (const [key, entry] of Object.entries(doc.days)) {
    if (entry.flow && entry.flow !== "spotting") {
      out.add(key);
    }
  }
  return out;
}

function applyBleedingDates(
  doc: CycleDocument,
  bleedingSet: Set<string>,
  todayKey: string
): CycleDocument {
  const sorted = Array.from(bleedingSet).sort();
  const oldExcluded = new Set(doc.excluded);
  const newExcluded = new Set<string>();
  const starts: string[] = [];
  const ends: Record<string, string> = {};

  for (let i = 0; i < sorted.length; i++) {
    const first = sorted[i];
    starts.push(first);
    while (i + 1 < sorted.length && diffDaysKeys(sorted[i], sorted[i + 1]) <= 7) {
      i += 1;
    }
    const last = sorted[i];
    if (last !== todayKey) {
      ends[first] = last;
    }
    for (const ex of Array.from(oldExcluded)) {
      if (ex >= first && ex <= last) {
        newExcluded.add(first);
      }
    }
  }

  const trimmedStarts = starts.length > 24 ? starts.slice(starts.length - 24) : starts;
  return {
    ...doc,
    bleedingDates: sorted,
    starts: trimmedStarts,
    ends,
    on: trimmedStarts.length > 0,
    excluded: Array.from(newExcluded).sort(),
    preferences: {
      ...doc.preferences,
      started: doc.preferences.started || trimmedStarts.length > 0,
    },
  };
}

export function saveJournalPeriod(params: {
  doc: CycleDocument;
  start: string;
  end: string | null;
  replaces?: string | null;
  excluded?: boolean;
  todayKey: string;
}): { doc: CycleDocument; error?: string } {
  const { doc, start, end, replaces = null, excluded, todayKey } = params;
  if (!parseDateKey(start) || (end !== null && !parseDateKey(end))) {
    return { doc, error: "تاریخ معتبر نیست." };
  }
  if (start > todayKey || (end !== null && end > todayKey)) {
    return { doc, error: "قاعدگی ثبت‌شده نمی‌تواند در آینده باشد." };
  }
  if (end !== null && end < start) {
    return { doc, error: "روز پایان باید پس از روز شروع یا همان روز باشد." };
  }
  if (end !== null && diffDaysKeys(start, end) > 15) {
    return {
      doc,
      error: "این تاریخ بیش از ۱۵ روز پس از شروع قاعدگی است؛ لطفاً آن را بررسی کنید.",
    };
  }

  const existing = getJournalPeriods(doc).filter((p) => p.start !== replaces);
  const newLast = end ?? start;
  for (const p of existing) {
    const pLast = p.end ?? p.start;
    if (!(newLast < p.start || start > pLast)) {
      return { doc, error: "این بازه با یک قاعدگی ثبت‌شده هم‌پوشانی دارد." };
    }
  }

  const observed = getObservedBleedingDays(doc);
  const removed = new Set<string>();
  if (replaces) {
    const oldPeriod = getJournalPeriods(doc).find((p) => p.start === replaces);
    if (oldPeriod) {
      const first = oldPeriod.start;
      const last = oldPeriod.end ?? oldPeriod.start;
      for (const k of Array.from(observed)) {
        if (k >= first && k <= last) {
          observed.delete(k);
          removed.add(k);
        }
      }
    }
  }

  const span = diffDaysKeys(start, newLast) + 1;
  for (let i = 0; i < span; i++) {
    observed.add(addDaysToKey(start, i));
  }

  const nextDays = { ...doc.days };
  for (const k of Array.from(removed)) {
    if (observed.has(k)) continue;
    const prev = nextDays[k];
    if (!prev || prev.flow === "spotting") continue;
    const updated: CycleJournalEntry = { ...prev, flow: undefined };
    if (isCycleEntryEmpty(updated)) delete nextDays[k];
    else nextDays[k] = updated;
  }

  const nextStarts = Array.from(
    new Set([...doc.starts.filter((s) => s !== replaces), start])
  ).sort();
  const nextEnds = { ...doc.ends };
  if (replaces) delete nextEnds[replaces];
  delete nextEnds[start];
  if (end) nextEnds[start] = end;

  const nextExcluded = new Set(doc.excluded);
  if (replaces && replaces !== start) {
    nextExcluded.delete(replaces);
  }
  if (excluded !== undefined) {
    if (excluded) nextExcluded.add(start);
    else nextExcluded.delete(start);
  }

  return {
    doc: {
      ...doc,
      on: true,
      starts: nextStarts,
      ends: nextEnds,
      bleedingDates: Array.from(observed).sort(),
      days: nextDays,
      excluded: Array.from(nextExcluded).sort(),
      preferences: {
        ...doc.preferences,
        started: true,
      },
    },
  };
}

export function deleteJournalPeriod(doc: CycleDocument, start: string): CycleDocument {
  const target = getJournalPeriods(doc).find((p) => p.start === start);
  const observed = getObservedBleedingDays(doc);
  const nextDays = { ...doc.days };
  if (target) {
    const last = target.end ?? target.start;
    for (const k of Array.from(observed)) {
      if (k >= target.start && k <= last) observed.delete(k);
    }
    for (const k of Object.keys(nextDays)) {
      if (k >= target.start && k <= last && nextDays[k]?.flow) {
        const updated: CycleJournalEntry = { ...nextDays[k], flow: undefined };
        if (isCycleEntryEmpty(updated)) delete nextDays[k];
        else nextDays[k] = updated;
      }
    }
  }
  const nextStarts = doc.starts.filter((s) => s !== start);
  const nextEnds = { ...doc.ends };
  delete nextEnds[start];
  return {
    ...doc,
    on: nextStarts.length > 0,
    starts: nextStarts,
    ends: nextEnds,
    bleedingDates: Array.from(observed).sort(),
    days: nextDays,
    excluded: doc.excluded.filter((s) => s !== start),
  };
}

export function saveJournalEntry(params: {
  doc: CycleDocument;
  dateKey: string;
  entry: CycleJournalEntry;
  todayKey: string;
}): { doc: CycleDocument; error?: string } {
  const { doc, dateKey, entry, todayKey } = params;
  if (!parseDateKey(dateKey)) return { doc, error: "تاریخ معتبر نیست." };
  if (dateKey > todayKey) return { doc, error: "تجربهٔ روزهای آینده را نمی‌توان ثبت کرد." };
  if (entry.temperature != null && (!Number.isFinite(entry.temperature) || entry.temperature < 30 || entry.temperature > 45)) {
    return { doc, error: "دما را به درجهٔ سانتی‌گراد (بین ۳۰ تا ۴۵) بررسی کنید." };
  }
  if (entry.note.length > 2000) {
    return { doc, error: "یادداشت باید حداکثر ۲۰۰۰ نویسه باشد." };
  }

  const old = doc.days[dateKey];
  const nextDays = { ...doc.days };
  if (isCycleEntryEmpty(entry)) {
    delete nextDays[dateKey];
  } else {
    nextDays[dateKey] = {
      flow: entry.flow,
      categories: entry.categories,
      note: entry.note.trim(),
      temperature: entry.temperature,
      lh: entry.lh,
    };
  }

  const oldBleed = Boolean(old?.flow && old.flow !== "spotting");
  const newBleed = Boolean(entry.flow && entry.flow !== "spotting");

  let nextDoc: CycleDocument = { ...doc, days: nextDays };
  if (oldBleed !== newBleed) {
    const bleeding = getObservedBleedingDays(doc);
    if (newBleed) bleeding.add(dateKey);
    else bleeding.delete(dateKey);
    nextDoc = applyBleedingDates(nextDoc, bleeding, todayKey);
  }
  return { doc: nextDoc };
}

export function saveFlowBatch(params: {
  doc: CycleDocument;
  changes: Record<string, FlowLevel | null>;
  todayKey: string;
}): { doc: CycleDocument; error?: string } {
  const { doc, changes, todayKey } = params;
  for (const [k, v] of Object.entries(changes)) {
    if (!parseDateKey(k) || k > todayKey) {
      return { doc, error: "فقط روزهای معتبر گذشته یا امروز را انتخاب کنید." };
    }
    if (v !== null && !(v in FLOW_NAMES)) {
      return { doc, error: "مقدار خونریزی معتبر نیست." };
    }
  }

  const nextDays = { ...doc.days };
  const bleeding = getObservedBleedingDays(doc);

  for (const [k, v] of Object.entries(changes)) {
    const old = nextDays[k] ?? EMPTY_ENTRY;
    const nextEntry: CycleJournalEntry = { ...old, flow: v ?? undefined };
    if (isCycleEntryEmpty(nextEntry)) delete nextDays[k];
    else nextDays[k] = nextEntry;

    if (v !== null && v !== "spotting") bleeding.add(k);
    else bleeding.delete(k);
  }

  const nextDoc = applyBleedingDates({ ...doc, days: nextDays }, bleeding, todayKey);
  return { doc: nextDoc };
}

export interface CompletedCycleInterval {
  start: string;
  endStart: string;
  length: number;
  periodLen: number | null;
}

export function getCompletedCycleIntervals(
  doc: CycleDocument,
  todayKey: string = SSR_TODAY_KEY
): CompletedCycleInterval[] {
  const periods = getJournalPeriods(doc);
  const excluded = new Set(doc.excluded);
  const out: CompletedCycleInterval[] = [];
  for (let i = 0; i + 1 < periods.length; i++) {
    const cur = periods[i];
    const nxt = periods[i + 1];
    if (excluded.has(cur.start) || nxt.start > todayKey) continue;
    const length = diffDaysKeys(cur.start, nxt.start);
    if (length >= 15 && length <= 60) {
      out.push({
        start: cur.start,
        endStart: nxt.start,
        length,
        periodLen: cur.days,
      });
    }
  }
  return out;
}

export interface CycleStatistics {
  lengths: number[];
  periods: number[];
  averageCycle: number | null;
  averagePeriod: number | null;
  variation: number | null;
  shortest: number | null;
  longest: number | null;
}

export function getCycleStatistics(
  doc: CycleDocument,
  todayKey: string = SSR_TODAY_KEY
): CycleStatistics {
  const intervals = getCompletedCycleIntervals(doc, todayKey).slice(-6);
  const lengths = intervals.map((x) => x.length);
  const excluded = new Set(doc.excluded);
  const periods = getJournalPeriods(doc)
    .filter((p) => !excluded.has(p.start) && p.days !== null && (p.end ?? p.start) <= todayKey)
    .slice(-6)
    .map((p) => p.days!);

  const averageCycle =
    lengths.length > 0 ? lengths.reduce((a, b) => a + b, 0) / lengths.length : null;
  const averagePeriod =
    periods.length > 0 ? periods.reduce((a, b) => a + b, 0) / periods.length : null;
  const shortest = lengths.length > 0 ? Math.min(...lengths) : null;
  const longest = lengths.length > 0 ? Math.max(...lengths) : null;
  const variation = lengths.length >= 2 && shortest !== null && longest !== null ? longest - shortest : null;

  return {
    lengths,
    periods,
    averageCycle,
    averagePeriod,
    variation,
    shortest,
    longest,
  };
}

export interface CyclePhaseRange {
  phase: CyclePhaseId;
  startDay: number;
  endDay: number;
  startKey: string;
  endKey: string;
  isEstimated: boolean;
}

export interface JournalForecast {
  anchorKey: string;
  selectedKey: string;
  day: number;
  length: number;
  periodLength: number;
  nextKey: string;
  ovulationKey: string;
  fertileStartKey: string;
  fertileEndKey: string;
  ovulationDay: number;
  until: number;
  lateDays: number;
  phase: CycleStatusPhase;
  highlightPhase: CyclePhaseId;
  samples: number;
  periodSamples: number;
  manualCycle: boolean;
  manualPeriod: boolean;
  variable: boolean;
  outOfRange: boolean;
  phaseRanges: Record<CyclePhaseId, CyclePhaseRange>;
}

export function getJournalForecast(
  doc: CycleDocument,
  selectedKey: string,
  todayKey: string = SSR_TODAY_KEY
): JournalForecast | null {
  const { preferences } = doc;
  if (preferences.paused || !preferences.predictions || preferences.hormonal) {
    return null;
  }
  const pastStarts = doc.starts.filter((s) => s <= selectedKey);
  const anchorKey = pastStarts.length > 0 ? pastStarts[pastStarts.length - 1] : null;
  if (!anchorKey) return null;

  const intervals = getCompletedCycleIntervals(doc, todayKey).slice(-12);
  const lengths = intervals.map((x) => x.length);
  const stats = getCycleStatistics(doc, todayKey);

  const length =
    preferences.manualCycle || lengths.length === 0
      ? doc.cycleLen
      : Math.max(15, Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length));

  const periodLength =
    preferences.manualPeriod || stats.averagePeriod === null
      ? doc.periodLen
      : Math.max(1, Math.round(stats.averagePeriod));

  const day = Math.max(1, diffDaysKeys(anchorKey, selectedKey) + 1);
  const nextKey = addDaysToKey(anchorKey, length);
  // Match Flutter cycle_journal.dart + WHO calendar formula safely
  const ovulationDay = Math.max(periodLength + 2, length - 13);
  const ovulationKey = addDaysToKey(anchorKey, ovulationDay - 1);
  const fertileFirstDay = Math.max(periodLength + 1, ovulationDay - 5);
  const fertileLastDay = Math.min(length, ovulationDay + 1);
  const fertileStartKey = addDaysToKey(anchorKey, fertileFirstDay - 1);
  const fertileEndKey = addDaysToKey(anchorKey, fertileLastDay - 1);

  const until = diffDaysKeys(selectedKey, nextKey);
  const ovStartDay = Math.max(periodLength + 1, ovulationDay - 2);
  const ovEndDay = Math.min(length, ovulationDay + 1);

  let phase: CycleStatusPhase;
  let highlightPhase: CyclePhaseId;
  let lateDays = 0;

  if (until < 0) {
    phase = "late";
    highlightPhase = "luteal";
    lateDays = -until;
  } else if (day <= periodLength) {
    phase = "menstrual";
    highlightPhase = "menstrual";
  } else if (day < ovStartDay) {
    phase = "follicular";
    highlightPhase = "follicular";
  } else if (day <= ovEndDay) {
    phase = "ovulation";
    highlightPhase = "ovulation";
  } else {
    phase = "luteal";
    highlightPhase = "luteal";
  }

  const follicularStart = Math.min(length, periodLength + 1);
  const follicularEnd = Math.max(follicularStart, ovStartDay - 1);
  const lutealStart = Math.min(length, ovEndDay + 1);

  const currentPeriodEnded = Boolean(doc.ends[anchorKey]);
  const phaseRanges: Record<CyclePhaseId, CyclePhaseRange> = {
    menstrual: {
      phase: "menstrual",
      startDay: 1,
      endDay: periodLength,
      startKey: anchorKey,
      endKey: addDaysToKey(anchorKey, periodLength - 1),
      isEstimated: !currentPeriodEnded && day > 1,
    },
    follicular: {
      phase: "follicular",
      startDay: follicularStart,
      endDay: follicularEnd,
      startKey: addDaysToKey(anchorKey, follicularStart - 1),
      endKey: addDaysToKey(anchorKey, follicularEnd - 1),
      isEstimated: true,
    },
    ovulation: {
      phase: "ovulation",
      startDay: ovStartDay,
      endDay: ovEndDay,
      startKey: addDaysToKey(anchorKey, ovStartDay - 1),
      endKey: addDaysToKey(anchorKey, ovEndDay - 1),
      isEstimated: true,
    },
    luteal: {
      phase: "luteal",
      startDay: lutealStart,
      endDay: length,
      startKey: addDaysToKey(anchorKey, lutealStart - 1),
      endKey: addDaysToKey(anchorKey, length - 1),
      isEstimated: true,
    },
  };

  return {
    anchorKey,
    selectedKey,
    day,
    length,
    periodLength,
    nextKey,
    ovulationKey,
    fertileStartKey,
    fertileEndKey,
    ovulationDay,
    until,
    lateDays,
    phase,
    highlightPhase,
    samples: lengths.length,
    periodSamples: stats.periods.length,
    manualCycle: preferences.manualCycle,
    manualPeriod: preferences.manualPeriod,
    variable: (stats.variation ?? 0) > 7,
    outOfRange:
      lengths.length >= 2 &&
      (length < FIGO_NORMAL_CYCLE_MIN || length > FIGO_NORMAL_CYCLE_MAX),
    phaseRanges,
  };
}

export type PredictedCalendarMark = "period" | "ovulation" | "fertile" | null;

export function getPredictedCycleMark(
  doc: CycleDocument,
  dateKey: string,
  todayKey: string = SSR_TODAY_KEY
): PredictedCalendarMark {
  const f = getJournalForecast(doc, todayKey, todayKey);
  if (!f || dateKey < todayKey || f.until < 0) return null;

  for (let i = 0; i < 3; i++) {
    const first = addDaysToKey(f.nextKey, i * f.length);
    const periodLast = addDaysToKey(first, f.periodLength - 1);
    if (dateKey >= first && dateKey <= periodLast) {
      return "period";
    }
    if (doc.preferences.fertility) {
      const ov = addDaysToKey(first, -13);
      if (dateKey === ov) return "ovulation";
      const fertileA = addDaysToKey(ov, -5);
      const fertileB = addDaysToKey(ov, 1);
      if (dateKey >= fertileA && dateKey <= fertileB) return "fertile";
    }
  }
  return null;
}

export interface ExperienceCountItem {
  categoryId: CycleCategoryId;
  optionKey: string;
  label: string;
  categoryLabel: string;
  count: number;
}

export function getExperienceCounts(doc: CycleDocument): ExperienceCountItem[] {
  const counts = new Map<string, number>();
  for (const entry of Object.values(doc.days)) {
    for (const [catId, values] of Object.entries(entry.categories)) {
      if (!values) continue;
      for (const opt of Array.from(new Set(values))) {
        if (opt === "none") continue;
        const k = `${catId}:${opt}`;
        counts.set(k, (counts.get(k) ?? 0) + 1);
      }
    }
  }
  const list: ExperienceCountItem[] = [];
  for (const [k, count] of Array.from(counts.entries())) {
    const [catId, optKey] = k.split(":") as [CycleCategoryId, string];
    const def = CYCLE_CATEGORY_MAP[catId];
    if (!def) continue;
    list.push({
      categoryId: catId,
      optionKey: optKey,
      label: def.options[optKey] ?? optKey,
      categoryLabel: def.label,
      count,
    });
  }
  return list.sort((a, b) => b.count - a.count);
}

export function getPersonalCyclePatterns(doc: CycleDocument): string[] {
  if (doc.starts.length < 3) return [];
  const byPhase: Record<"menstrual" | "premenstrual", Record<string, number>> = {
    menstrual: {},
    premenstrual: {},
  };

  for (const [dateKey, entry] of Object.entries(doc.days)) {
    let cycleStart: string | null = null;
    let cycleIdx = -1;
    for (let i = 0; i < doc.starts.length; i++) {
      if (doc.starts[i] <= dateKey) {
        cycleStart = doc.starts[i];
        cycleIdx = i;
      }
    }
    if (!cycleStart || cycleIdx < 0) continue;

    const dayNo = diffDaysKeys(cycleStart, dateKey) + 1;
    const nextStart = doc.starts[cycleIdx + 1];
    const len = nextStart ? diffDaysKeys(cycleStart, nextStart) : doc.cycleLen;
    const endKey = doc.ends[cycleStart];
    const pLen = endKey ? diffDaysKeys(cycleStart, endKey) + 1 : doc.periodLen;

    const bucket: "menstrual" | "premenstrual" | null =
      dayNo <= pLen ? "menstrual" : dayNo > len - 7 ? "premenstrual" : null;
    if (!bucket) continue;

    for (const [catId, vals] of Object.entries(entry.categories)) {
      if (!vals || catId === "feelings") continue;
      for (const opt of vals) {
        if (opt === "none") continue;
        const label = CYCLE_CATEGORY_MAP[catId as CycleCategoryId]?.options[opt];
        if (!label) continue;
        byPhase[bucket][label] = (byPhase[bucket][label] ?? 0) + 1;
      }
    }
  }

  const out: string[] = [];
  const buckets: ["premenstrual" | "menstrual", string][] = [
    ["premenstrual", "هفته‌ی پیش از قاعدگی"],
    ["menstrual", "روزهای قاعدگی"],
  ];
  for (const [bucket, label] of buckets) {
    const entries = Object.entries(byPhase[bucket])
      .filter(([, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1]);
    if (entries.length === 0) continue;
    const topLabels = entries
      .slice(0, 2)
      .map(([name]) => `«${name}»`)
      .join(" و ");
    out.push(`در ${label} بیشتر ${topLabels} را ثبت کرده‌اید.`);
  }
  return out;
}
