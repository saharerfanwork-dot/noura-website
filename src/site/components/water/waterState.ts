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

export function loadPersistedWaterState(): {
  glasses: number[];
  celebratedToday: boolean;
} {
  if (typeof window === "undefined") {
    return { glasses: INITIAL_WATER_GLASSES, celebratedToday: false };
  }
  try {
    const raw = window.localStorage.getItem(WATER_STORAGE_KEY);
    if (!raw) {
      return { glasses: INITIAL_WATER_GLASSES, celebratedToday: false };
    }
    const parsed = JSON.parse(raw) as {
      dayKey?: string;
      glasses?: unknown;
      celebratedToday?: boolean;
    };
    if (parsed.dayKey !== getLocalDayKey()) {
      // New tracking day: reset completion state & glasses cleanly
      return { glasses: Array(WATER_GLASS_COUNT).fill(0), celebratedToday: false };
    }
    if (
      Array.isArray(parsed.glasses) &&
      parsed.glasses.length === WATER_GLASS_COUNT
    ) {
      return {
        glasses: parsed.glasses.map((v) => clampGlassMl(Number(v) || 0)),
        celebratedToday: Boolean(parsed.celebratedToday),
      };
    }
  } catch {
    // Ignore malformed storage
  }
  return { glasses: INITIAL_WATER_GLASSES, celebratedToday: false };
}

export function savePersistedWaterState(
  glasses: number[],
  celebratedToday: boolean
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      WATER_STORAGE_KEY,
      JSON.stringify({
        dayKey: getLocalDayKey(),
        glasses,
        celebratedToday,
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}
