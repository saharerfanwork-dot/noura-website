export const WATER_GLASS_COUNT = 8;
export const WATER_GLASS_CAPACITY_ML = 250;
export const WATER_STEP_ML = 125;
export const WATER_DAILY_GOAL_ML = WATER_GLASS_COUNT * WATER_GLASS_CAPACITY_ML; // 2,000 ml

export const INITIAL_WATER_GLASSES: number[] = [
  250, 250, 125, 0, 0, 0, 0, 0,
];

const WATER_STORAGE_KEY = "noura-water-v1";

export function getLocalDayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function clampGlassMl(value: number): number {
  return Math.max(0, Math.min(WATER_GLASS_CAPACITY_ML, Math.round(value)));
}

export interface WaterHistoryEntry {
  dayKey: string;
  totalMl: number;
}

export function loadPersistedWaterState(): {
  glasses: number[];
  celebratedToday: boolean;
  history: WaterHistoryEntry[];
} {
  if (typeof window === "undefined") {
    return { glasses: INITIAL_WATER_GLASSES, celebratedToday: false, history: [] };
  }
  const todayKey = getLocalDayKey();
  try {
    const raw = window.localStorage.getItem(WATER_STORAGE_KEY);
    if (!raw) {
      const initialTotal = INITIAL_WATER_GLASSES.reduce((a, b) => a + b, 0);
      return {
        glasses: INITIAL_WATER_GLASSES,
        celebratedToday: false,
        history: [{ dayKey: todayKey, totalMl: initialTotal }],
      };
    }
    const parsed = JSON.parse(raw) as {
      dayKey?: string;
      glasses?: unknown;
      celebratedToday?: boolean;
      history?: unknown;
    };
    const safeHistory: WaterHistoryEntry[] = Array.isArray(parsed.history)
      ? parsed.history
          .filter(
            (h): h is WaterHistoryEntry =>
              Boolean(h) &&
              typeof (h as WaterHistoryEntry).dayKey === "string" &&
              typeof (h as WaterHistoryEntry).totalMl === "number"
          )
          .slice(0, 7)
      : [];

    if (parsed.dayKey !== todayKey) {
      // New tracking day: keep past history untouched, reset today's glasses cleanly
      return {
        glasses: Array(WATER_GLASS_COUNT).fill(0),
        celebratedToday: false,
        history: safeHistory,
      };
    }
    if (
      Array.isArray(parsed.glasses) &&
      parsed.glasses.length === WATER_GLASS_COUNT
    ) {
      const glasses = parsed.glasses.map((v) => clampGlassMl(Number(v) || 0));
      const todayTotal = glasses.reduce((a, b) => a + b, 0);
      const nextHistory = [
        { dayKey: todayKey, totalMl: todayTotal },
        ...safeHistory.filter((h) => h.dayKey !== todayKey),
      ].slice(0, 7);
      return {
        glasses,
        celebratedToday: Boolean(parsed.celebratedToday),
        history: nextHistory,
      };
    }
  } catch {
    // Ignore malformed storage
  }
  return { glasses: INITIAL_WATER_GLASSES, celebratedToday: false, history: [] };
}

export function savePersistedWaterState(
  glasses: number[],
  celebratedToday: boolean
): WaterHistoryEntry[] {
  const todayKey = getLocalDayKey();
  const todayTotal = glasses.reduce((a, b) => a + b, 0);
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
    ].slice(0, 7);

    window.localStorage.setItem(
      WATER_STORAGE_KEY,
      JSON.stringify({
        dayKey: todayKey,
        glasses,
        celebratedToday,
        history: nextHistory,
      })
    );
    return nextHistory;
  } catch {
    // Ignore storage quota errors
    return [];
  }
}
