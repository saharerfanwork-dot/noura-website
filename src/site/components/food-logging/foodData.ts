import { assetPath } from "../../../lib/assetPath";
export type MealSlot = "breakfast" | "lunch" | "snack" | "dinner";

export interface FoodUnitOption {
  unitFa: string;
  gramsPerUnit: number;
  quickCounts: number[];
}

export interface FoodCatalogItem {
  id: string;
  nameFa: string;
  defaultMeal: MealSlot;
  per100g: {
    kcal: number;
    protein_g: number;
    carb_g: number;
    fat_g: number;
    fiber_g: number | null;
  };
  units: FoodUnitOption[];
  supportsManualGrams: boolean;
  sourceLabel: string;
  citationFa: string;
  image: string;
}

export interface DiaryEntry {
  uid: string;
  foodId: string;
  nameFa: string;
  unitFa: string;
  count: number;
  grams: number;
  kcal: number;
  protein_g: number;
  carb_g: number;
  fat_g: number;
  fiber_g: number | null;
  sourceMethod: "photo" | "voice" | "text";
}

export const MEAL_ORDER: MealSlot[] = ["breakfast", "lunch", "snack", "dinner"];

export const MEAL_LABELS: Record<MealSlot, string> = {
  breakfast: "صبحانه",
  lunch: "ناهار",
  snack: "میان‌وعده",
  dinner: "شام",
};

/**
 * Verified food nutrition & household unit-to-gram conversions grounded in
 * NouraReactApp (`lib/wholeFoods.ts`, `lib/nutrition.ts` PERSIAN_FOODS, `lib/recipeNutrition.ts`).
 */
export const FOOD_CATALOG: FoodCatalogItem[] = [
  {
    id: "polo_safid",
    nameFa: "برنج سفید (چلو)",
    defaultMeal: "lunch",
    per100g: { kcal: 175, protein_g: 3, carb_g: 36, fat_g: 2, fiber_g: null },
    units: [
      { unitFa: "قاشق غذاخوری", gramsPerUnit: 18, quickCounts: [4, 6, 8, 10] },
      { unitFa: "کفگیر", gramsPerUnit: 85, quickCounts: [1, 1.5, 2] },
      { unitFa: "بشقاب", gramsPerUnit: 240, quickCounts: [0.5, 1] },
    ],
    supportsManualGrams: true,
    sourceLabel: "جدول غذاهای ایرانی نورا",
    citationFa: "راهنمای غذایی آمریکا (USDA)",
    image: assetPath("/meals/lunch.png"),
  },
  {
    id: "ghormeh_sabzi",
    nameFa: "خورشت قورمه‌سبزی",
    defaultMeal: "lunch",
    per100g: { kcal: 145, protein_g: 8, carb_g: 6, fat_g: 10, fiber_g: null },
    units: [
      { unitFa: "قاشق غذاخوری", gramsPerUnit: 20, quickCounts: [3, 5, 8] },
      { unitFa: "ملاقه", gramsPerUnit: 120, quickCounts: [1, 1.5, 2] },
      { unitFa: "کاسه", gramsPerUnit: 220, quickCounts: [0.5, 1] },
    ],
    supportsManualGrams: true,
    sourceLabel: "جدول غذاهای ایرانی نورا",
    citationFa: "راهنمای غذایی آمریکا (USDA)",
    image: assetPath("/food-art/food-046.png"),
  },
  {
    id: "sangak_bread",
    nameFa: "نان سنگک سنتی",
    defaultMeal: "breakfast",
    per100g: { kcal: 250, protein_g: 9, carb_g: 50, fat_g: 1.5, fiber_g: 2.5 },
    units: [
      { unitFa: "تکه", gramsPerUnit: 30, quickCounts: [1, 2, 3] },
      { unitFa: "کف دست", gramsPerUnit: 35, quickCounts: [1, 2, 3] },
    ],
    supportsManualGrams: true,
    sourceLabel: "جدول مواد غذایی پایه نورا",
    citationFa: "سازمان جهانی بهداشت (WHO)",
    image: assetPath("/meals/breakfast.png"),
  },
  {
    id: "boiled_egg",
    nameFa: "تخم‌مرغ آب‌پز",
    defaultMeal: "breakfast",
    per100g: { kcal: 155, protein_g: 12.6, carb_g: 1.1, fat_g: 10.6, fiber_g: 0 },
    units: [{ unitFa: "عدد", gramsPerUnit: 50, quickCounts: [1, 2, 3] }],
    supportsManualGrams: true,
    sourceLabel: "جدول مواد غذایی پایه نورا",
    citationFa: "داده‌های مرجع USDA",
    image: assetPath("/meals/breakfast.png"),
  },
  {
    id: "kabab_koobideh",
    nameFa: "کباب کوبیده",
    defaultMeal: "lunch",
    per100g: { kcal: 238, protein_g: 19.6, carb_g: 3, fat_g: 16.4, fiber_g: 1.2 },
    units: [
      { unitFa: "تکه / سیخ", gramsPerUnit: 100, quickCounts: [1, 2] },
      { unitFa: "پرس", gramsPerUnit: 200, quickCounts: [1] },
    ],
    supportsManualGrams: true,
    sourceLabel: "جدول بومی نورا + USDA",
    citationFa: "بشقاب غذای سالم هاروارد",
    image: assetPath("/meals/lunch.png"),
  },
  {
    id: "kashk_bademjan",
    nameFa: "کشک بادمجان",
    defaultMeal: "dinner",
    per100g: { kcal: 115, protein_g: 6.3, carb_g: 8.7, fat_g: 7, fiber_g: 2.7 },
    units: [
      { unitFa: "قاشق غذاخوری", gramsPerUnit: 15, quickCounts: [4, 6, 8] },
      { unitFa: "کاسه", gramsPerUnit: 250, quickCounts: [0.5, 1] },
    ],
    supportsManualGrams: true,
    sourceLabel: "جدول غذاهای ایرانی نورا",
    citationFa: "سازمان جهانی بهداشت (WHO)",
    image: assetPath("/meals/dinner.png"),
  },
  {
    id: "ash_reshteh",
    nameFa: "آش رشته / سوپ",
    defaultMeal: "dinner",
    per100g: { kcal: 110, protein_g: 5, carb_g: 17, fat_g: 3, fiber_g: null },
    units: [
      { unitFa: "ملاقه", gramsPerUnit: 150, quickCounts: [1, 2] },
      { unitFa: "کاسه", gramsPerUnit: 300, quickCounts: [0.5, 1] },
    ],
    supportsManualGrams: true,
    sourceLabel: "جدول غذاهای ایرانی نورا",
    citationFa: "سازمان جهانی بهداشت (WHO)",
    image: assetPath("/meals/dinner.png"),
  },
  {
    id: "yogurt_regular",
    nameFa: "ماست معمولی",
    defaultMeal: "dinner",
    per100g: { kcal: 61, protein_g: 3.5, carb_g: 4.7, fat_g: 3.3, fiber_g: null },
    units: [
      { unitFa: "قاشق غذاخوری", gramsPerUnit: 15, quickCounts: [2, 4, 6] },
      { unitFa: "کاسه / لیوان", gramsPerUnit: 245, quickCounts: [0.5, 1] },
    ],
    supportsManualGrams: true,
    sourceLabel: "جدول مواد غذایی پایه نورا",
    citationFa: "داده‌های مرجع USDA",
    image: assetPath("/meals/snack.png"),
  },
  {
    id: "low_fat_milk",
    nameFa: "شیر کم‌چرب",
    defaultMeal: "snack",
    per100g: { kcal: 42, protein_g: 3.4, carb_g: 5, fat_g: 1, fiber_g: null },
    units: [{ unitFa: "لیوان", gramsPerUnit: 244, quickCounts: [0.5, 1, 2] }],
    supportsManualGrams: true,
    sourceLabel: "جدول مواد غذایی پایه نورا",
    citationFa: "سازمان جهانی بهداشت (WHO)",
    image: assetPath("/meals/snack.png"),
  },
  {
    id: "dates_mazafati",
    nameFa: "خرما",
    defaultMeal: "snack",
    per100g: { kcal: 285, protein_g: 2, carb_g: 75, fat_g: 0.4, fiber_g: 8 },
    units: [{ unitFa: "عدد", gramsPerUnit: 10, quickCounts: [1, 2, 3, 5] }],
    supportsManualGrams: true,
    sourceLabel: "جدول مواد غذایی پایه نورا",
    citationFa: "سازمان جهانی بهداشت (WHO)",
    image: assetPath("/meals/snack.png"),
  },
  {
    id: "salad_shirazi",
    nameFa: "سالاد شیرازی",
    defaultMeal: "lunch",
    per100g: { kcal: 24, protein_g: 0.8, carb_g: 4.8, fat_g: 0.2, fiber_g: 1 },
    units: [
      { unitFa: "قاشق غذاخوری", gramsPerUnit: 15, quickCounts: [4, 6, 8] },
      { unitFa: "کاسه", gramsPerUnit: 250, quickCounts: [0.5, 1] },
    ],
    supportsManualGrams: true,
    sourceLabel: "جدول مواد غذایی پایه نورا",
    citationFa: "بشقاب غذای سالم هاروارد",
    image: assetPath("/meals/snack.png"),
  },
  {
    id: "almonds_raw",
    nameFa: "بادام خام",
    defaultMeal: "snack",
    per100g: { kcal: 579, protein_g: 21.2, carb_g: 21.6, fat_g: 49.9, fiber_g: null },
    units: [
      { unitFa: "عدد", gramsPerUnit: 1.2, quickCounts: [5, 10, 15] },
      { unitFa: "قاشق غذاخوری", gramsPerUnit: 9, quickCounts: [1, 2] },
    ],
    supportsManualGrams: true,
    sourceLabel: "جدول مواد غذایی پایه نورا",
    citationFa: "داده‌های مرجع USDA",
    image: assetPath("/meals/snack.png"),
  },
];

export function recomputeFoodTotals(
  per100g: FoodCatalogItem["per100g"],
  grams: number
) {
  const ratio = Math.max(0, grams) / 100;
  return {
    kcal: Math.round(per100g.kcal * ratio),
    protein_g: Number((per100g.protein_g * ratio).toFixed(1)),
    carb_g: Number((per100g.carb_g * ratio).toFixed(1)),
    fat_g: Number((per100g.fat_g * ratio).toFixed(1)),
    fiber_g:
      per100g.fiber_g !== null
        ? Number((per100g.fiber_g * ratio).toFixed(1))
        : null,
  };
}

export function createDiaryEntry(
  food: FoodCatalogItem,
  unitFa: string,
  count: number,
  grams: number,
  sourceMethod: DiaryEntry["sourceMethod"],
  uid: string
): DiaryEntry {
  const totals = recomputeFoodTotals(food.per100g, grams);
  return {
    uid,
    foodId: food.id,
    nameFa: food.nameFa,
    unitFa,
    count,
    grams: Math.round(grams),
    kcal: totals.kcal,
    protein_g: totals.protein_g,
    carb_g: totals.carb_g,
    fat_g: totals.fat_g,
    fiber_g: totals.fiber_g,
    sourceMethod,
  };
}

export function getFoodById(id: string): FoodCatalogItem {
  return FOOD_CATALOG.find((f) => f.id === id) ?? FOOD_CATALOG[0];
}

export function buildInitialDiary(): Record<MealSlot, DiaryEntry[]> {
  const egg = getFoodById("boiled_egg");
  const sangak = getFoodById("sangak_bread");
  const ghormeh = getFoodById("ghormeh_sabzi");
  const polo = getFoodById("polo_safid");
  const milk = getFoodById("low_fat_milk");
  const dates = getFoodById("dates_mazafati");
  const kashk = getFoodById("kashk_bademjan");

  return {
    breakfast: [
      createDiaryEntry(egg, "عدد", 2, 100, "text", "seed-egg"),
      createDiaryEntry(sangak, "تکه", 2, 60, "text", "seed-sangak"),
    ],
    lunch: [
      createDiaryEntry(ghormeh, "کاسه", 1, 220, "photo", "seed-ghormeh"),
      createDiaryEntry(polo, "قاشق غذاخوری", 8, 144, "photo", "seed-polo"),
    ],
    snack: [
      createDiaryEntry(milk, "لیوان", 1, 244, "voice", "seed-milk"),
      createDiaryEntry(dates, "عدد", 3, 30, "voice", "seed-dates"),
    ],
    dinner: [
      createDiaryEntry(kashk, "کاسه", 1, 250, "text", "seed-kashk"),
    ],
  };
}
