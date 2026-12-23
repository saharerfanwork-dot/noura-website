import { DAILY_EXERCISE_FACTS } from "./shortFacts/dailyDose/exercise";
import { DAILY_HYDRATION_GENERAL_FACTS } from "./shortFacts/dailyDose/hydrationGeneral";
import { DAILY_NUTRITION_FACTS } from "./shortFacts/dailyDose/nutrition";
import { DAILY_SLEEP_FACTS } from "./shortFacts/dailyDose/sleep";
import { DAILY_VITAMINS_FACTS } from "./shortFacts/dailyDose/vitamins";
import { DAILY_WOMENS_HEALTH_FACTS } from "./shortFacts/dailyDose/womensHealth";
import {
  DAILY_DOSE_CATEGORIES,
  DailyDoseCategory,
  DailyDoseCategoryMeta,
  DailyDoseFact,
  FactIllustrationId,
  getDailyDoseCategory,
} from "./shortFacts/dailyDoseTypes";

export { DAILY_DOSE_CATEGORIES, getDailyDoseCategory };
export type {
  DailyDoseCategory,
  DailyDoseCategoryMeta,
  DailyDoseFact,
  FactIllustrationId,
};

/**
 * Interleave all 6 categories round-robin (with featured items sorted first in
 * each bucket) so both the featured Daily Dose story deck and the initial grid
 * showcase balanced everyday health topics with distinct pastel palettes & icons.
 */
function interleaveDailyDose(groups: DailyDoseFact[][]): DailyDoseFact[] {
  const sorted = groups.map((g) =>
    [...g].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
  );
  const out: DailyDoseFact[] = [];
  const maxLen = Math.max(0, ...sorted.map((g) => g.length));
  for (let i = 0; i < maxLen; i++) {
    for (const g of sorted) {
      if (i < g.length) out.push(g[i]);
    }
  }
  return out;
}

export const DAILY_DOSE_FACTS: DailyDoseFact[] = interleaveDailyDose([
  DAILY_VITAMINS_FACTS,
  DAILY_NUTRITION_FACTS,
  DAILY_HYDRATION_GENERAL_FACTS,
  DAILY_SLEEP_FACTS,
  DAILY_EXERCISE_FACTS,
  DAILY_WOMENS_HEALTH_FACTS,
]);

export const DAILY_DOSE_FEATURED: DailyDoseFact[] = DAILY_DOSE_FACTS.filter(
  (f) => f.featured
);

export const DAILY_DOSE_BY_CATEGORY: Record<DailyDoseCategory, DailyDoseFact[]> = {
  nutrition: DAILY_NUTRITION_FACTS,
  vitamins: DAILY_VITAMINS_FACTS,
  sleep: DAILY_SLEEP_FACTS,
  exercise: DAILY_EXERCISE_FACTS,
  "womens-health": DAILY_WOMENS_HEALTH_FACTS,
  "hydration-general": DAILY_HYDRATION_GENERAL_FACTS,
};
