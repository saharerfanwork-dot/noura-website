export const WATER_GLASS_COUNT = 8;
export const WATER_GLASS_CAPACITY_ML = 250;
export const WATER_STEP_ML = 125;
export const WATER_DAILY_GOAL_ML = WATER_GLASS_COUNT * WATER_GLASS_CAPACITY_ML; // 2,000 ml
export const WATER_MIN_GOAL_ML = 1000;
export const WATER_MAX_GOAL_ML = 4500;

export type WaterUnit = "glass" | "ml";

export interface WaterIntakeLog {
  id: string;
  time: string;
  amountMl: number;
  containerLabel: string;
}

export interface WaterHistoryEntry {
  dayKey: string;
  totalMl: number;
}

export interface WaterContainerPreset {
  id: string;
  labelFa: string;
  amountMl: number;
}

export const WATER_CONTAINER_PRESETS: WaterContainerPreset[] = [
  { id: "small-cup", labelFa: "لیوان کوچک", amountMl: 150 },
  { id: "standard-glass", labelFa: "لیوان استاندارد", amountMl: 250 },
  { id: "mug", labelFa: "ماگ", amountMl: 350 },
  { id: "bottle", labelFa: "بطری", amountMl: 500 },
];

export const INITIAL_WATER_GLASSES: number[] = [
  250, 250, 125, 0, 0, 0, 0, 0,
];

const WATER_STORAGE_KEY = "noura-water-v1";
const WATER_UNIT_KEY = "cy-water-unit-v1";

export function getLocalDayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatCurrentClock24(date = new Date()): string {
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

export function clampGlassMl(value: number): number {
  return Math.max(0, Math.min(WATER_GLASS_CAPACITY_ML, Math.round(value)));
}

export function clampWaterGoalMl(value: number): number {
  if (!Number.isFinite(value)) return WATER_DAILY_GOAL_ML;
  return Math.max(WATER_MIN_GOAL_ML, Math.min(WATER_MAX_GOAL_ML, Math.round(value)));
}

/**
 * Splits a cumulative total (ml) cleanly across the 8 visual 250ml glasses
 * plus any overflow above 2,000 ml (`extraMl`).
 */
export function distributeMlToGlasses(totalMl: number): {
  glasses: number[];
  extraMl: number;
} {
  let rem = Math.max(0, Math.round(totalMl));
  const glasses: number[] = [];
  for (let i = 0; i < WATER_GLASS_COUNT; i++) {
    const fill = Math.min(WATER_GLASS_CAPACITY_ML, rem);
    glasses.push(fill);
    rem -= fill;
  }
  return { glasses, extraMl: rem };
}

export function buildInitialWaterLogs(): WaterIntakeLog[] {
  return [
    {
      id: "init-w-1",
      time: "۰۸:۳۰",
      amountMl: 250,
      containerLabel: "لیوان استاندارد (نمونه)",
    },
    {
      id: "init-w-2",
      time: "۱۰:۴۵",
      amountMl: 250,
      containerLabel: "لیوان استاندارد (نمونه)",
    },
    {
      id: "init-w-3",
      time: "۱۲:۱۵",
      amountMl: 125,
      containerLabel: "نصف لیوان (نمونه)",
    },
  ];
}

export interface PersistedWaterState {
  glasses: number[];
  extraMl: number;
  goalMl: number;
  unit: WaterUnit;
  logs: WaterIntakeLog[];
  celebratedToday: boolean;
  history: WaterHistoryEntry[];
}

export function loadPersistedWaterState(): PersistedWaterState {
  const initialTotal = INITIAL_WATER_GLASSES.reduce((a, b) => a + b, 0);
  const fallback: PersistedWaterState = {
    glasses: INITIAL_WATER_GLASSES,
    extraMl: 0,
    goalMl: WATER_DAILY_GOAL_ML,
    unit: "glass",
    logs: buildInitialWaterLogs(),
    celebratedToday: false,
    history: [],
  };
  if (typeof window === "undefined") {
    return fallback;
  }
  const todayKey = getLocalDayKey();
  const unitPref: WaterUnit =
    window.localStorage.getItem(WATER_UNIT_KEY) === "ml" ? "ml" : "glass";

  try {
    const raw = window.localStorage.getItem(WATER_STORAGE_KEY);
    if (!raw) {
      return {
        ...fallback,
        unit: unitPref,
        history: [{ dayKey: todayKey, totalMl: initialTotal }],
      };
    }
    const parsed = JSON.parse(raw) as {
      dayKey?: string;
      glasses?: unknown;
      extraMl?: unknown;
      goalMl?: unknown;
      unit?: unknown;
      logs?: unknown;
      celebratedToday?: boolean;
      history?: unknown;
    };

    const goalMl = clampWaterGoalMl(Number(parsed.goalMl) || WATER_DAILY_GOAL_ML);
    const unit: WaterUnit =
      parsed.unit === "ml" || unitPref === "ml" ? "ml" : "glass";

    const safeHistory: WaterHistoryEntry[] = Array.isArray(parsed.history)
      ? parsed.history
          .filter(
            (h): h is WaterHistoryEntry =>
              Boolean(h) &&
              typeof (h as WaterHistoryEntry).dayKey === "string" &&
              typeof (h as WaterHistoryEntry).totalMl === "number"
          )
          .slice(0, 14)
      : [];

    if (parsed.dayKey !== todayKey) {
      return {
        glasses: Array(WATER_GLASS_COUNT).fill(0),
        extraMl: 0,
        goalMl,
        unit,
        logs: [],
        celebratedToday: false,
        history: safeHistory,
      };
    }

    if (
      Array.isArray(parsed.glasses) &&
      parsed.glasses.length === WATER_GLASS_COUNT
    ) {
      const glasses = parsed.glasses.map((v) => clampGlassMl(Number(v) || 0));
      const extraMl = Math.max(0, Math.round(Number(parsed.extraMl) || 0));
      const todayTotal = glasses.reduce((a, b) => a + b, 0) + extraMl;
      const logs: WaterIntakeLog[] = Array.isArray(parsed.logs)
        ? parsed.logs.filter(
            (l): l is WaterIntakeLog =>
              Boolean(l) &&
              typeof (l as WaterIntakeLog).id === "string" &&
              typeof (l as WaterIntakeLog).amountMl === "number"
          )
        : todayTotal === initialTotal
        ? buildInitialWaterLogs()
        : todayTotal > 0
        ? [
            {
              id: "migrated-w-1",
              time: "امروز",
              amountMl: todayTotal,
              containerLabel: "مجموع ثبت‌شده",
            },
          ]
        : [];

      const nextHistory = [
        { dayKey: todayKey, totalMl: todayTotal },
        ...safeHistory.filter((h) => h.dayKey !== todayKey),
      ].slice(0, 14);

      return {
        glasses,
        extraMl,
        goalMl,
        unit,
        logs,
        celebratedToday: Boolean(parsed.celebratedToday),
        history: nextHistory,
      };
    }
  } catch {
    // Ignore malformed storage
  }
  return { ...fallback, unit: unitPref };
}

export function savePersistedWaterState(params: {
  glasses: number[];
  extraMl: number;
  goalMl: number;
  unit: WaterUnit;
  logs: WaterIntakeLog[];
  celebratedToday: boolean;
}): WaterHistoryEntry[] {
  const todayKey = getLocalDayKey();
  const todayTotal =
    params.glasses.reduce((a, b) => a + b, 0) + Math.max(0, params.extraMl);
  if (typeof window === "undefined") return [];
  try {
    const prevRaw = window.localStorage.getItem(WATER_STORAGE_KEY);
    const prevParsed = prevRaw
      ? (JSON.parse(prevRaw) as { history?: WaterHistoryEntry[] })
      : {};
    const prevHistory = Array.isArray(prevParsed.history) ? prevParsed.history : [];
    const nextHistory: WaterHistoryEntry[] = [
      { dayKey: todayKey, totalMl: todayTotal },
      ...prevHistory.filter((h) => h.dayKey !== todayKey),
    ].slice(0, 14);

    window.localStorage.setItem(WATER_UNIT_KEY, params.unit);
    window.localStorage.setItem(
      WATER_STORAGE_KEY,
      JSON.stringify({
        dayKey: todayKey,
        glasses: params.glasses,
        extraMl: Math.max(0, params.extraMl),
        goalMl: clampWaterGoalMl(params.goalMl),
        unit: params.unit,
        logs: params.logs,
        celebratedToday: params.celebratedToday,
        history: nextHistory,
      })
    );
    window.dispatchEvent(new CustomEvent("noura:water-updated"));
    return nextHistory;
  } catch {
    return [];
  }
}

export function readStoredBodyWeightKg(): number {
  if (typeof window === "undefined") return 70;
  try {
    const raw = window.localStorage.getItem("noura-activity-v1");
    if (raw) {
      const parsed = JSON.parse(raw) as { weightKg?: unknown };
      if (
        typeof parsed.weightKg === "number" &&
        parsed.weightKg >= 30 &&
        parsed.weightKg <= 220
      ) {
        return parsed.weightKg;
      }
    }
  } catch {
    // Ignore malformed weight
  }
  return 70;
}
