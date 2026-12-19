import { faNum } from "../../../lib/format";

export interface JalaliParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

const PERSIAN_EPOCH = 1948320;
const CUM_DAYS = [0, 31, 62, 93, 124, 155, 186, 216, 246, 276, 306, 336];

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

export const JALALI_WEEKDAYS_FULL = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
] as const;

export const JALALI_WEEKDAYS_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"] as const;

/** Deterministic fallback date key matching 2026-12-18 until client mount. */
export const SSR_TODAY_KEY = "2026-12-18";

function julianDayOf(year: number, month: number, day: number): number {
  const ms = Date.UTC(year, month - 1, day);
  return Math.floor(ms / 86400000) + 2440588;
}

/**
 * Exact ICU arithmetic Jalali conversion ported 1:1 from
 * `NouraFlutterApp/lib/core/jalali.dart`.
 */
export function toJalali(date: Date): JalaliParts {
  const jd = julianDayOf(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const daysSinceEpoch = jd - PERSIAN_EPOCH;
  const year = 1 + Math.floor((33 * daysSinceEpoch + 3) / 12053);
  const farvardin1 = 365 * (year - 1) + Math.floor((8 * year + 21) / 33);
  const dayOfYear = daysSinceEpoch - farvardin1;
  const monthIdx =
    dayOfYear < 216 ? Math.floor(dayOfYear / 31) : Math.floor((dayOfYear - 6) / 30);
  const day = dayOfYear - CUM_DAYS[monthIdx] + 1;
  return { year, month: monthIdx + 1, day };
}

/**
 * Exact inverse conversion from Jalali y/m/d to local Date at 00:00.
 */
export function fromJalali(year: number, month: number, day: number): Date {
  const jd =
    PERSIAN_EPOCH -
    1 +
    365 * (year - 1) +
    Math.floor((8 * year + 21) / 33) +
    CUM_DAYS[month - 1] +
    day;
  const utc = new Date((jd - 2440588) * 86400000);
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
}

/** Accurate month length (29 or 30 for Esfand) matching ICU PersianCalendar. */
export function jalaliMonthLength(year: number, month: number): number {
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  const probe = fromJalali(year, 12, 30);
  return toJalali(probe).month === 12 ? 30 : 29;
}

/** Canonical `YYYY-MM-DD` local date key. */
export function localDateKey(date: Date = new Date()): string {
  const y = String(date.getFullYear()).padStart(4, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Parses a `YYYY-MM-DD` local date key safely to local midnight Date. */
export function parseDateKey(key: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) {
    return null;
  }
  return dt;
}

export function addDaysToKey(key: string, delta: number): string {
  const dt = parseDateKey(key);
  if (!dt) return key;
  return localDateKey(new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + delta));
}

/** Whole day difference `keyB - keyA`. */
export function diffDaysKeys(keyA: string, keyB: string): number {
  const a = parseDateKey(keyA);
  const b = parseDateKey(keyB);
  if (!a || !b) return 0;
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86400000);
}

/** Returns `0 = شنبه` .. `6 = جمعه`. */
export function jalaliWeekdayIndex(date: Date): number {
  // JS getDay(): 0 = Sun, 1 = Mon, ..., 6 = Sat
  return (date.getDay() + 1) % 7;
}

function plainFaYear(year: number): string {
  return String(year).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

/** «۲۶ آذر» */
export function formatJalaliShort(key: string): string {
  const dt = parseDateKey(key);
  if (!dt) return key;
  const j = toJalali(dt);
  return `${faNum(j.day)} ${JALALI_MONTHS[j.month - 1]}`;
}

/** «پنجشنبه، ۲۶ آذر ۱۴۰۵» */
export function formatJalaliFull(key: string): string {
  const dt = parseDateKey(key);
  if (!dt) return key;
  const j = toJalali(dt);
  const wd = JALALI_WEEKDAYS_FULL[jalaliWeekdayIndex(dt)];
  return `${wd}، ${faNum(j.day)} ${JALALI_MONTHS[j.month - 1]} ${plainFaYear(j.year)}`;
}

/** «۲۶ آذر ۱۴۰۵» */
export function formatJalaliLong(key: string): string {
  const dt = parseDateKey(key);
  if (!dt) return key;
  const j = toJalali(dt);
  return `${faNum(j.day)} ${JALALI_MONTHS[j.month - 1]} ${plainFaYear(j.year)}`;
}

export function formatJalaliMonthYear(year: number, month: number): string {
  return `${JALALI_MONTHS[month - 1]} ${plainFaYear(year)}`;
}

export interface JalaliMonthCell {
  key: string;
  day: number;
  date: Date;
}

/** Builds a 7-column Saturday-first Jalali month grid (leading/trailing nulls). */
export function buildJalaliMonthGrid(
  jYear: number,
  jMonth: number
): (JalaliMonthCell | null)[] {
  const len = jalaliMonthLength(jYear, jMonth);
  const firstDate = fromJalali(jYear, jMonth, 1);
  const leadPad = jalaliWeekdayIndex(firstDate);
  const cells: (JalaliMonthCell | null)[] = Array(leadPad).fill(null);
  for (let d = 1; d <= len; d++) {
    const dt = fromJalali(jYear, jMonth, d);
    cells.push({
      key: localDateKey(dt),
      day: d,
      date: dt,
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

export function shiftJalaliMonth(
  year: number,
  month: number,
  deltaMonths: number
): { year: number; month: number } {
  const total = year * 12 + (month - 1) + deltaMonths;
  const nextYear = Math.floor(total / 12);
  const nextMonth = ((total % 12) + 12) % 12 + 1;
  return { year: nextYear, month: nextMonth };
}
