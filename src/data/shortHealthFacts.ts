import { EXERCISE_FACTS } from "./shortFacts/exercise";
import { GENERAL_FACTS } from "./shortFacts/general";
import { HYDRATION_FACTS } from "./shortFacts/hydration";
import { MENSTRUAL_FACTS } from "./shortFacts/menstrual";
import { NUTRITION_FACTS } from "./shortFacts/nutrition";
import { SLEEP_FACTS } from "./shortFacts/sleep";
import {
  EvidenceTypeFa,
  SHORT_FACT_CATEGORIES,
  ShortFactCategory,
  ShortFactCategoryMeta,
  ShortHealthFact,
} from "./shortFacts/types";

export { SHORT_FACT_CATEGORIES };
export type {
  EvidenceTypeFa,
  ShortFactCategory,
  ShortFactCategoryMeta,
  ShortHealthFact,
};

/**
 * Interleave the 6 verified category arrays round-robin so the default «همه»
 * view displays balanced topics and distinct adjacent editorial images on every row.
 */
function interleaveFacts(groups: ShortHealthFact[][]): ShortHealthFact[] {
  const result: ShortHealthFact[] = [];
  const maxLen = Math.max(...groups.map((g) => g.length));
  for (let i = 0; i < maxLen; i++) {
    for (const group of groups) {
      if (i < group.length) {
        result.push(group[i]);
      }
    }
  }
  return result;
}

export const SHORT_HEALTH_FACTS: ShortHealthFact[] = interleaveFacts([
  NUTRITION_FACTS,
  SLEEP_FACTS,
  EXERCISE_FACTS,
  MENSTRUAL_FACTS,
  HYDRATION_FACTS,
  GENERAL_FACTS,
]);

export const SHORT_FACTS_BY_CATEGORY: Record<ShortFactCategory, ShortHealthFact[]> = {
  nutrition: NUTRITION_FACTS,
  sleep: SLEEP_FACTS,
  exercise: EXERCISE_FACTS,
  menstrual: MENSTRUAL_FACTS,
  hydration: HYDRATION_FACTS,
  general: GENERAL_FACTS,
};
