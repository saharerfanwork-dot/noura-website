import { POINTS_SYSTEM } from "../../../data/nouraData";
import { faNum } from "../../../lib/format";
import { getLocalDayKey } from "../water/waterState";
import { getPersianWeekdayIndex } from "../fasting/fastingStore";

/**
 * Exact rule set ported from `NouraFlutterApp/lib/data/points.dart`:
 * - Maximum 130 points/day, zero negative penalties
 * - 5 progression levels determined by lifetime earned points (spending never reduces level)
 * - Saturday 00:00 -> Friday 24:00 weekly 20-person league cycle
 * - 5 redeemable store items
 */
export const DAILY_MAX_POINTS = 130;

export type PointRuleId =
  | "breakfast"
  | "lunch"
  | "dinner"
  | "snack"
  | "water1"
  | "water2"
  | "weight"
  | "exercise"
  | "fast"
  | "fullday";

export interface DailyPointRule {
  id: PointRuleId;
  label: string;
  detail: string;
  points: number;
}

export const DAILY_POINT_RULES: DailyPointRule[] = [
  { id: "breakfast", label: "صبحانه", detail: "روزی یک بار", points: 15 },
  { id: "lunch", label: "ناهار", detail: "روزی یک بار", points: 15 },
  { id: "dinner", label: "شام", detail: "روزی یک بار", points: 15 },
  { id: "snack", label: "میان‌وعده", detail: "روزی یک بار", points: 5 },
  { id: "water1", label: "نصف هدف آب", detail: "۵۰٪ هدف آب روزانه", points: 10 },
  { id: "water2", label: "تکمیل هدف آب", detail: "۱۰۰٪ هدف آب روزانه", points: 10 },
  { id: "weight", label: "ثبت وزن", detail: "روزی یک بار", points: 10 },
  { id: "exercise", label: "ثبت ورزش", detail: "روزی یک بار", points: 10 },
  {
    id: "fast",
    label: "فستینگ موفق",
    detail: "رسیدن به ۸۰٪ زمان الگو، روزی یک بار",
    points: 15,
  },
  {
    id: "fullday",
    label: "روز کامل",
    detail: "سه وعده‌ی اصلی و هدف کامل آب",
    points: 25,
  },
];

export interface LeagueLevelInfo {
  n: number;
  name: string;
  from: number;
}

export const LEAGUE_LEVELS: LeagueLevelInfo[] = [
  { n: 1, name: "تازه‌کار", from: 0 },
  { n: 2, name: "باانگیزه", from: 251 },
  { n: 3, name: "متعهد", from: 751 },
  { n: 4, name: "قهرمان نورا", from: 2001 },
  { n: 5, name: "سبک زندگی پایدار", from: 5001 },
];

export const STREAK_MILESTONES: { days: number; bonus: number }[] = [
  { days: 3, bonus: 30 },
  { days: 7, bonus: 75 },
  { days: 14, bonus: 150 },
  { days: 30, bonus: 350 },
];

export interface LeagueStoreItem {
  id: "freeze" | "off30" | "pro2" | "off50" | "pro5";
  title: string;
  sub: string;
  cost: number;
  kind: "shield" | "percent" | "ticket";
}

export const LEAGUE_STORE_ITEMS: LeagueStoreItem[] = [
  {
    id: "freeze",
    title: "نجات استمرار",
    sub: "اگر یک روز ثبتی نداشتید، روز بعد می‌توانید زنجیره‌ی روزهای پیاپی را حفظ کنید.",
    cost: 200,
    kind: "shield",
  },
  {
    id: "off30",
    title: "کد تخفیف ۳۰٪",
    sub: "کد تخفیف برای فعال‌سازی یا تمدید اشتراک نورا پرو در حساب کاربری.",
    cost: 400,
    kind: "percent",
  },
  {
    id: "pro2",
    title: "بلیت ۲ روزه‌ی نورا پرو",
    sub: "دو روز دسترسی کامل به امکانات پرو بدون نیاز به پرداخت.",
    cost: 600,
    kind: "ticket",
  },
  {
    id: "off50",
    title: "کد تخفیف ۵۰٪",
    sub: "کد تخفیف ویژه برای اشتراک نورا پرو پس از ورود به حساب کاربری.",
    cost: 1000,
    kind: "percent",
  },
  {
    id: "pro5",
    title: "بلیت ۵ روزه‌ی نورا پرو",
    sub: "پنج روز دسترسی کامل به همه‌ی امکانات هوشمند نورا پرو.",
    cost: 1300,
    kind: "ticket",
  },
];

export interface LocalPointEvent {
  id: string;
  day: string;
  label: string;
  points: number;
}

export interface LocalRedeemedReward {
  id: string;
  itemId: LeagueStoreItem["id"];
  title: string;
  cost: number;
  at: number;
  previewNote: string;
}

export interface LeagueLocalLedger {
  showNameInLeague: boolean;
  displayName: string;
  weightLoggedDays: string[];
  redeemed: LocalRedeemedReward[];
}

export interface LeagueSnapshot {
  todayEarned: number;
  weekEarned: number;
  lifetimeEarned: number;
  spendableBalance: number;
  earnedRuleIdsToday: PointRuleId[];
  level: LeagueLevelInfo;
  nextLevel: LeagueLevelInfo | null;
  levelProgressPct: number;
  pointsToNextLevel: number;
  streakDays: number;
  recentEvents: LocalPointEvent[];
  ledger: LeagueLocalLedger;
  countdownText: string;
}

export interface LeagueMemberPreview {
  rank: number;
  name: string;
  points: number;
  streak: number;
  me?: boolean;
  prizeNote?: string;
}

const LEDGER_STORAGE_KEY = "noura-points-ledger-v1";
const SHOW_NAME_KEY = "cy-league-name-v1";

const DEFAULT_LEDGER: LeagueLocalLedger = {
  showNameInLeague: true,
  displayName: "شما",
  weightLoggedDays: [],
  redeemed: [],
};

export function getLevelForLifetime(lifetime: number): {
  level: LeagueLevelInfo;
  nextLevel: LeagueLevelInfo | null;
  progressPct: number;
  pointsToNext: number;
} {
  let current = LEAGUE_LEVELS[0];
  let next: LeagueLevelInfo | null = LEAGUE_LEVELS[1] ?? null;

  for (let i = 0; i < LEAGUE_LEVELS.length; i++) {
    if (lifetime >= LEAGUE_LEVELS[i].from) {
      current = LEAGUE_LEVELS[i];
      next = LEAGUE_LEVELS[i + 1] ?? null;
    }
  }

  if (!next) {
    return { level: current, nextLevel: null, progressPct: 100, pointsToNext: 0 };
  }

  const span = Math.max(1, next.from - current.from);
  const done = Math.max(0, lifetime - current.from);
  return {
    level: current,
    nextLevel: next,
    progressPct: Math.min(100, Math.round((done / span) * 100)),
    pointsToNext: Math.max(0, next.from - lifetime),
  };
}

/**
 * Exact Persian league week window: Saturday 00:00 -> Friday 24:00
 */
export function getLeagueWeekEnd(now = new Date()): Date {
  const weekday = getPersianWeekdayIndex(now); // 0=Sat .. 6=Fri
  const daysUntilEnd = 6 - weekday;
  const end = new Date(now);
  end.setDate(now.getDate() + daysUntilEnd);
  end.setHours(23, 59, 59, 999);
  return end;
}

export function formatLeagueCountdownFa(now = new Date()): string {
  const diffMs = Math.max(0, getLeagueWeekEnd(now).getTime() - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const mins = totalMinutes % 60;
  if (days > 0) {
    return `${faNum(days)} روز و ${faNum(hours)} ساعت باقی مانده است`;
  }
  return `${faNum(hours)} ساعت و ${faNum(mins)} دقیقه باقی مانده است`;
}

export function readLeagueLedger(): LeagueLocalLedger {
  if (typeof window === "undefined") return DEFAULT_LEDGER;
  try {
    const showNamePref = window.localStorage.getItem(SHOW_NAME_KEY);
    const raw = window.localStorage.getItem(LEDGER_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<LeagueLocalLedger>) : {};
    return {
      showNameInLeague:
        showNamePref !== null
          ? showNamePref !== "0"
          : parsed.showNameInLeague ?? true,
      displayName:
        typeof parsed.displayName === "string" && parsed.displayName.trim()
          ? parsed.displayName.trim()
          : "شما",
      weightLoggedDays: Array.isArray(parsed.weightLoggedDays)
        ? parsed.weightLoggedDays.filter((d): d is string => typeof d === "string")
        : [],
      redeemed: Array.isArray(parsed.redeemed) ? parsed.redeemed : [],
    };
  } catch {
    return DEFAULT_LEDGER;
  }
}

export function writeLeagueLedger(next: LeagueLocalLedger): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      SHOW_NAME_KEY,
      next.showNameInLeague ? "1" : "0"
    );
    window.localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("noura:points-updated"));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Computes real points earned locally on this device from:
 * - `noura-food-diary-v1` (breakfast, lunch, dinner, snack)
 * - `noura-water-v1` (half goal, full goal, goal ml)
 * - `noura-activity-v1` (logged exercise)
 * - `noura-fasting-state-v1` (active >=80% or completed non-sample fast)
 * - `noura-points-ledger-v1` (local weight logs + preview reward redemptions)
 */
export function computeLocalLeagueSnapshot(now = new Date()): LeagueSnapshot {
  const ledger = readLeagueLedger();
  const countdownText = formatLeagueCountdownFa(now);

  if (typeof window === "undefined") {
    const lv = getLevelForLifetime(0);
    return {
      todayEarned: 0,
      weekEarned: 0,
      lifetimeEarned: 0,
      spendableBalance: 0,
      earnedRuleIdsToday: [],
      level: lv.level,
      nextLevel: lv.nextLevel,
      levelProgressPct: lv.progressPct,
      pointsToNextLevel: lv.pointsToNext,
      streakDays: 0,
      recentEvents: [],
      ledger,
      countdownText,
    };
  }

  const todayKey = getLocalDayKey(now);
  const todayWeekdayIdx = getPersianWeekdayIndex(now);

  // Determine Saturday start key for current Persian week
  const weekStartDate = new Date(now);
  weekStartDate.setDate(now.getDate() - todayWeekdayIdx);
  const weekStartKey = getLocalDayKey(weekStartDate);

  // Collect per-day earned points from local browser stores
  const dayScores = new Map<string, number>();
  const events: LocalPointEvent[] = [];
  const todayEarnedRules = new Set<PointRuleId>();

  const addScore = (day: string, id: PointRuleId, label: string, pts: number) => {
    dayScores.set(day, (dayScores.get(day) ?? 0) + pts);
    events.push({ id: `${day}-${id}`, day, label, points: pts });
    if (day === todayKey) todayEarnedRules.add(id);
  };

  // 1. Food diary (`noura-food-diary-v1`)
  const mainMealsDoneByDay = new Map<string, number>();
  try {
    const rawFood = window.localStorage.getItem("noura-food-diary-v1");
    if (rawFood) {
      const parsedFood = JSON.parse(rawFood) as Record<
        string,
        Record<string, unknown[]>
      >;
      for (const dayKey of Object.keys(parsedFood)) {
        const meals = parsedFood[dayKey];
        if (!meals || typeof meals !== "object") continue;
        let mains = 0;
        if (Array.isArray(meals.breakfast) && meals.breakfast.length > 0) {
          addScore(dayKey, "breakfast", "ثبت صبحانه", 15);
          mains++;
        }
        if (Array.isArray(meals.lunch) && meals.lunch.length > 0) {
          addScore(dayKey, "lunch", "ثبت ناهار", 15);
          mains++;
        }
        if (Array.isArray(meals.dinner) && meals.dinner.length > 0) {
          addScore(dayKey, "dinner", "ثبت شام", 15);
          mains++;
        }
        if (Array.isArray(meals.snack) && meals.snack.length > 0) {
          addScore(dayKey, "snack", "ثبت میان‌وعده", 5);
        }
        mainMealsDoneByDay.set(dayKey, mains);
      }
    }
  } catch {
    // Ignore malformed food diary JSON
  }

  // 2. Water (`noura-water-v1`)
  const fullWaterDays = new Set<string>();
  try {
    const rawWater = window.localStorage.getItem("noura-water-v1");
    if (rawWater) {
      const parsedWater = JSON.parse(rawWater) as {
        dayKey?: string;
        glasses?: number[];
        extraMl?: number;
        goalMl?: number;
        history?: { dayKey: string; totalMl: number }[];
      };
      const goal =
        typeof parsedWater.goalMl === "number" && parsedWater.goalMl >= 1000
          ? parsedWater.goalMl
          : 2000;
      const recordedDays = new Map<string, number>();

      if (Array.isArray(parsedWater.history)) {
        for (const h of parsedWater.history) {
          if (h && typeof h.dayKey === "string" && typeof h.totalMl === "number") {
            recordedDays.set(h.dayKey, h.totalMl);
          }
        }
      }
      if (parsedWater.dayKey && Array.isArray(parsedWater.glasses)) {
        const glassSum = parsedWater.glasses.reduce(
          (a, b) => a + (Number(b) || 0),
          0
        );
        const total = glassSum + (Number(parsedWater.extraMl) || 0);
        recordedDays.set(parsedWater.dayKey, total);
      }

      for (const [dayKey, totalMl] of Array.from(recordedDays.entries())) {
        if (totalMl >= goal * 0.5) {
          addScore(dayKey, "water1", "رسیدن به نصف هدف آب", 10);
        }
        if (totalMl >= goal) {
          addScore(dayKey, "water2", "تکمیل هدف آب روزانه", 10);
          fullWaterDays.add(dayKey);
        }
      }
    }
  } catch {
    // Ignore malformed water JSON
  }

  // Check fullday (+25): 3 main meals + full water
  for (const [dayKey, mains] of Array.from(mainMealsDoneByDay.entries())) {
    if (mains >= 3 && fullWaterDays.has(dayKey)) {
      addScore(dayKey, "fullday", "روز کامل تغذیه و آب", 25);
    }
  }

  // 3. Physical Activity (`noura-activity-v1`)
  try {
    const rawAct = window.localStorage.getItem("noura-activity-v1");
    if (rawAct) {
      const parsedAct = JSON.parse(rawAct) as {
        workouts?: { dateKey?: string; dayIndex?: number; source?: string }[];
      };
      const exerciseDays = new Set<string>();
      if (Array.isArray(parsedAct.workouts)) {
        for (const w of parsedAct.workouts) {
          if (w.dateKey) {
            exerciseDays.add(w.dateKey);
          } else if (w.dayIndex === todayWeekdayIdx && w.source === "manual") {
            exerciseDays.add(todayKey);
          }
        }
      }
      for (const dayKey of Array.from(exerciseDays)) {
        addScore(dayKey, "exercise", "ثبت ورزش", 10);
      }
    }
  } catch {
    // Ignore malformed activity JSON
  }

  // 4. Fasting (`noura-fasting-state-v1`)
  try {
    const rawFast = window.localStorage.getItem("noura-fasting-state-v1");
    if (rawFast) {
      const parsedFast = JSON.parse(rawFast) as {
        activeSession?: { startedAt: number; plannedDurationMs: number; pausedAt: number | null; accumulatedPausedMs: number } | null;
        history?: { endedAt: number; actualDurationMs: number; plannedDurationMs: number; isSample?: boolean }[];
      };
      const fastDays = new Set<string>();
      if (Array.isArray(parsedFast.history)) {
        for (const rec of parsedFast.history) {
          if (!rec.isSample && rec.actualDurationMs >= rec.plannedDurationMs * 0.8) {
            fastDays.add(getLocalDayKey(new Date(rec.endedAt)));
          }
        }
      }
      const act = parsedFast.activeSession;
      if (act && act.plannedDurationMs > 0) {
        const endRef = act.pausedAt ?? now.getTime();
        const elapsed = Math.max(0, endRef - act.startedAt - act.accumulatedPausedMs);
        if (elapsed >= act.plannedDurationMs * 0.8) {
          fastDays.add(todayKey);
        }
      }
      for (const dayKey of Array.from(fastDays)) {
        addScore(dayKey, "fast", "فستینگ موفق (۸۰٪+ الگو)", 15);
      }
    }
  } catch {
    // Ignore malformed fasting JSON
  }

  // 5. Local weight logs (`ledger.weightLoggedDays`)
  for (const dayKey of Array.from(new Set(ledger.weightLoggedDays))) {
    addScore(dayKey, "weight", "ثبت وزن روزانه", 10);
  }

  const todayEarned = Math.min(DAILY_MAX_POINTS, dayScores.get(todayKey) ?? 0);
  let weekEarned = 0;
  let lifetimeEarned = 0;
  for (const [dayKey, score] of Array.from(dayScores.entries())) {
    const capped = Math.min(DAILY_MAX_POINTS, score);
    lifetimeEarned += capped;
    if (dayKey >= weekStartKey && dayKey <= todayKey) {
      weekEarned += capped;
    }
  }

  const spent = ledger.redeemed.reduce((sum, r) => sum + r.cost, 0);
  const spendableBalance = Math.max(0, lifetimeEarned - spent);
  const lv = getLevelForLifetime(lifetimeEarned);

  // Consecutive days ending today (or yesterday) with >=1 logged meal
  let streakDays = 0;
  const cursor = new Date(now);
  for (let i = 0; i < 60; i++) {
    const k = getLocalDayKey(cursor);
    if ((dayScores.get(k) ?? 0) > 0) {
      streakDays++;
    } else if (i > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  events.sort((a, b) => b.day.localeCompare(a.day));

  return {
    todayEarned,
    weekEarned,
    lifetimeEarned,
    spendableBalance,
    earnedRuleIdsToday: Array.from(todayEarnedRules),
    level: lv.level,
    nextLevel: lv.nextLevel,
    levelProgressPct: lv.progressPct,
    pointsToNextLevel: lv.pointsToNext,
    streakDays,
    recentEvents: events.slice(0, 12),
    ledger,
    countdownText,
  };
}

/**
 * Generates an explicitly-labeled 20-person Weekly League preview board
 * incorporating the user's real local weekly points + privacy toggle.
 */
export function buildLeaguePreviewBoard(
  userWeeklyPoints: number,
  userStreak: number,
  showName: boolean
): LeagueMemberPreview[] {
  const peers: Omit<LeagueMemberPreview, "rank">[] = [
    ...POINTS_SYSTEM.sampleLeague.map((m) => ({
      name: m.me
        ? showName
          ? "شما (پیش‌نمایش محلی)"
          : "کاربر نورا"
        : m.name,
      points: m.me ? Math.max(userWeeklyPoints, m.points) : m.points,
      streak: m.me ? Math.max(userStreak, m.streak) : m.streak,
      me: Boolean(m.me),
      prizeNote: m.prize,
    })),
    { name: "پریسا", points: 445, streak: 7 },
    { name: "حامد", points: 420, streak: 6 },
    { name: "مریم", points: 395, streak: 5 },
    { name: "احسان", points: 360, streak: 5 },
    { name: "نگین", points: 335, streak: 4 },
    { name: "کاوه", points: 305, streak: 4 },
    { name: "لاله", points: 280, streak: 3 },
    { name: "یاسر", points: 255, streak: 3 },
    { name: "غزاله", points: 230, streak: 3 },
    { name: "فرهاد", points: 210, streak: 2 },
    { name: "هانیه", points: 185, streak: 2 },
    { name: "میلاد", points: 160, streak: 2 },
    { name: "سودابه", points: 135, streak: 1 },
    { name: "بابک", points: 115, streak: 1 },
    { name: "طناز", points: 90, streak: 1 },
    { name: "پدرام", points: 65, streak: 0 },
  ];

  const sorted = peers
    .slice(0, 20)
    .sort((a, b) => b.points - a.points || b.streak - a.streak);

  return sorted.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}
