import { assetPath } from "../../../lib/assetPath";
export type ExclusionId =
  | "poultry"
  | "seafood"
  | "egg"
  | "dairy"
  | "red_meat"
  | "vegetarian";

export interface ExclusionOption {
  id: ExclusionId;
  labelFa: string;
}

export const DISCOVERY_EXCLUSIONS: ExclusionOption[] = [
  { id: "vegetarian", labelFa: "گیاه‌خواری" },
  { id: "poultry", labelFa: "پرهیز از مرغ" },
  { id: "seafood", labelFa: "پرهیز از ماهی و دریایی" },
  { id: "egg", labelFa: "پرهیز از تخم‌مرغ" },
  { id: "dairy", labelFa: "پرهیز از لبنیات" },
];

export const PANTRY_INGREDIENTS: string[] = [
  "کرفس",
  "فیله مرغ",
  "سیب‌زمینی",
  "ماهی",
  "برنج",
  "تخم‌مرغ",
  "گوجه‌فرنگی",
  "پیاز",
  "قارچ",
  "هویج",
  "فلفل دلمه‌ای",
  "کدو",
  "بادمجان",
  "عدس",
  "لوبیا",
  "ماست",
  "اسفناج",
  "سیر",
  "لیموترش",
  "سبزی‌های معطر",
];

export interface ScaledIngredient {
  nameFa: string;
  gramsPerServing: number;
  unitHintFa: string;
}

export interface DiscoveryRecipe {
  id: string;
  nameFa: string;
  prepMinutes: number;
  servingGrams: number;
  /** Verified per-100g nutrition from NouraReactApp (`recipeNutrition.ts` / `PERSIAN_FOODS` / `wholeFoods.ts`) */
  per100g: {
    kcal: number;
    protein_g: number;
    carb_g: number;
    fat_g: number;
    fiber_g: number | null;
  };
  nutritionSourceFa: string;
  ingredients: ScaledIngredient[];
  containsExclusions: ExclusionId[];
  stepsFa: string[];
  image: string;
}

export const DISCOVERY_RECIPES: DiscoveryRecipe[] = [
  {
    id: "nargesi-esfenaj",
    nameFa: "نرگسی اسفناج و تخم‌مرغ",
    prepMinutes: 20,
    servingGrams: 220,
    per100g: { kcal: 132, protein_g: 8.4, carb_g: 5.2, fat_g: 8.6, fiber_g: 2.1 },
    nutritionSourceFa: "تطبیق با جدول مواد غذایی پایه نورا",
    ingredients: [
      { nameFa: "اسفناج", gramsPerServing: 120, unitHintFa: "۱ کاسه خردشده" },
      { nameFa: "تخم‌مرغ", gramsPerServing: 50, unitHintFa: "۱ عدد" },
      { nameFa: "پیاز", gramsPerServing: 35, unitHintFa: "نصف عدد متوسط" },
      { nameFa: "سیر", gramsPerServing: 5, unitHintFa: "۱ حبه" },
    ],
    containsExclusions: ["egg"],
    stepsFa: [
      "پیاز و سیر خردشده را با مقدار کمی روغن و زردچوبه سبک تفت دهید.",
      "اسفناج شسته‌شده را اضافه کنید و ۵ دقیقه با حرارت ملایم بپزید تا آب آن جمع شود.",
      "تخم‌مرغ‌ها را روی اسفناج بشکنید، درِ تابه را ببندید و ۴ دقیقه تا بستن سفیده بپزید.",
    ],
    image: assetPath("/meals/breakfast.png"),
  },
  {
    id: "chicken-mushroom-skillet",
    nameFa: "خوراک فیله مرغ، قارچ و فلفل دلمه‌ای",
    prepMinutes: 20,
    servingGrams: 260,
    per100g: { kcal: 138, protein_g: 17.5, carb_g: 4.8, fat_g: 5.1, fiber_g: 1.4 },
    nutritionSourceFa: "تطبیق با جدول مواد غذایی پایه نورا",
    ingredients: [
      { nameFa: "فیله مرغ", gramsPerServing: 130, unitHintFa: "۳ تکه فیله" },
      { nameFa: "قارچ", gramsPerServing: 60, unitHintFa: "۴ عدد ورقه‌ای" },
      { nameFa: "فلفل دلمه‌ای", gramsPerServing: 45, unitHintFa: "نصف عدد" },
      { nameFa: "پیاز", gramsPerServing: 30, unitHintFa: "نصف عدد" },
      { nameFa: "لیموترش", gramsPerServing: 10, unitHintFa: "۱ قاشق آب‌لیمو" },
    ],
    containsExclusions: ["poultry", "vegetarian"],
    stepsFa: [
      "فیله‌های مرغ را نواری برش بزنید و با آب‌لیمو، فلفل سیاه و زردچوبه مزه‌دار کنید.",
      "مرغ را روی حرارت متوسط ۶ تا ۸ دقیقه تفت دهید تا طلایی شود.",
      "قارچ و فلفل دلمه‌ای را اضافه کنید و ۵ دقیقه با حرارت بالا تفت دهید تا آب نیندازد.",
    ],
    image: assetPath("/meals/lunch.png"),
  },
  {
    id: "tomato-egg-omelette",
    nameFa: "املت گوجه‌فرنگی و سبزی‌های معطر",
    prepMinutes: 15,
    servingGrams: 230,
    per100g: { kcal: 118, protein_g: 6.8, carb_g: 4.9, fat_g: 7.9, fiber_g: 1.3 },
    nutritionSourceFa: "تطبیق با جدول مواد غذایی پایه نورا",
    ingredients: [
      { nameFa: "گوجه‌فرنگی", gramsPerServing: 120, unitHintFa: "۱٫۵ عدد رنده‌شده" },
      { nameFa: "تخم‌مرغ", gramsPerServing: 100, unitHintFa: "۲ عدد" },
      { nameFa: "پیاز", gramsPerServing: 30, unitHintFa: "نصف عدد" },
      { nameFa: "سبزی‌های معطر", gramsPerServing: 15, unitHintFa: "۲ قاشق ساطوری" },
    ],
    containsExclusions: ["egg"],
    stepsFa: [
      "پیاز نگینی را سبک تفت دهید و گوجه‌فرنگی رنده‌شده را اضافه کنید تا آب آن کشیده شود.",
      "تخم‌مرغ‌ها را اضافه کرده و به آرامی مخلوط کنید تا پخته شود.",
      "در پایان سبزی‌های معطر تازه را روی املت بپاشید و گرم سرو کنید.",
    ],
    image: assetPath("/meals/breakfast.png"),
  },
  {
    id: "pan-seared-fish-lemon",
    nameFa: "ماهی تابه‌ای با سیر، لیموترش و سبزی معطر",
    prepMinutes: 25,
    servingGrams: 240,
    per100g: { kcal: 153, protein_g: 21.3, carb_g: 0, fat_g: 7.1, fiber_g: 0 },
    nutritionSourceFa: "جدول دستورپخت نورا (ماهی مالاتا)",
    ingredients: [
      { nameFa: "ماهی", gramsPerServing: 160, unitHintFa: "۱ فیله متوسط" },
      { nameFa: "سیر", gramsPerServing: 6, unitHintFa: "۱ حبه" },
      { nameFa: "لیموترش", gramsPerServing: 15, unitHintFa: "۲ قاشق آب‌لیمو" },
      { nameFa: "سبزی‌های معطر", gramsPerServing: 20, unitHintFa: "۳ قاشق خردشده" },
      { nameFa: "سیب‌زمینی", gramsPerServing: 80, unitHintFa: "۱ عدد کوچک" },
    ],
    containsExclusions: ["seafood", "vegetarian"],
    stepsFa: [
      "فیله‌ی ماهی را با آب‌لیمو، سیر رنده‌شده و سبزی‌های معطر ۱۰ دقیقه مزه‌دار کنید.",
      "در تابه گرم هر طرف ماهی را ۴ تا ۵ دقیقه بپزید تا پوست آن برشته شود.",
      "کنار سیب‌زمینی تنوری یا بخارپز سرو کنید.",
    ],
    image: assetPath("/meals/lunch.png"),
  },
  {
    id: "mirza-ghasemi",
    nameFa: "میرزاقاسمی خانگی",
    prepMinutes: 30,
    servingGrams: 250,
    per100g: { kcal: 145, protein_g: 5, carb_g: 8, fat_g: 11, fiber_g: null },
    nutritionSourceFa: "جدول غذاهای اصیل ایرانی نورا (PERSIAN_FOODS)",
    ingredients: [
      { nameFa: "بادمجان", gramsPerServing: 150, unitHintFa: "۱٫۵ عدد کبابی" },
      { nameFa: "گوجه‌فرنگی", gramsPerServing: 80, unitHintFa: "۱ عدد متوسط" },
      { nameFa: "سیر", gramsPerServing: 8, unitHintFa: "۲ حبه" },
      { nameFa: "تخم‌مرغ", gramsPerServing: 50, unitHintFa: "۱ عدد" },
    ],
    containsExclusions: ["egg"],
    stepsFa: [
      "بادمجان‌ها را کبابی و پوست‌گیری کرده و ساطوری کنید.",
      "سیر رنده‌شده را با زردچوبه کمی تفت دهید، سپس بادمجان و گوجه‌فرنگی خردشده را بیفزایید.",
      "پس از جا افتادن و جمع شدن آب گوجه، تخم‌مرغ را اضافه و مخلوط کنید.",
    ],
    image: assetPath("/meals/dinner.png"),
  },
  {
    id: "zucchini-yogurt-borani",
    nameFa: "خوراک کدو، سیب‌زمینی و ماست چکیده",
    prepMinutes: 25,
    servingGrams: 260,
    per100g: { kcal: 96, protein_g: 4.1, carb_g: 12.6, fat_g: 3.4, fiber_g: 2.3 },
    nutritionSourceFa: "تطبیق با جدول مواد غذایی پایه نورا",
    ingredients: [
      { nameFa: "کدو", gramsPerServing: 130, unitHintFa: "۱٫۵ عدد متوسط" },
      { nameFa: "سیب‌زمینی", gramsPerServing: 70, unitHintFa: "نصف عدد" },
      { nameFa: "ماست", gramsPerServing: 60, unitHintFa: "۴ قاشق غذاخوری" },
      { nameFa: "سیر", gramsPerServing: 5, unitHintFa: "۱ حبه" },
      { nameFa: "پیاز", gramsPerServing: 30, unitHintFa: "نصف عدد" },
    ],
    containsExclusions: ["dairy"],
    stepsFa: [
      "کدو و سیب‌زمینی مکعبی را همراه پیاز نگینی و مقدار کمی آب ۱۵ دقیقه بپزید.",
      "پس از خنک شدن نسبی، با ماست و سیر رنده‌شده سرو کنید.",
    ],
    image: assetPath("/meals/dinner.png"),
  },
  {
    id: "adasi-lentil",
    nameFa: "عدسی لعاب‌دار با سیب‌زمینی و لیموترش",
    prepMinutes: 45,
    servingGrams: 300,
    per100g: { kcal: 112, protein_g: 6.4, carb_g: 18.2, fat_g: 1.6, fiber_g: 4.8 },
    nutritionSourceFa: "تطبیق با جدول مواد غذایی پایه نورا",
    ingredients: [
      { nameFa: "عدس", gramsPerServing: 75, unitHintFa: "نصف پیمانه" },
      { nameFa: "سیب‌زمینی", gramsPerServing: 60, unitHintFa: "نصف عدد متوسط" },
      { nameFa: "پیاز", gramsPerServing: 40, unitHintFa: "نصف عدد" },
      { nameFa: "هویج", gramsPerServing: 35, unitHintFa: "نصف عدد" },
      { nameFa: "لیموترش", gramsPerServing: 10, unitHintFa: "۱ قاشق آب‌لیمو" },
    ],
    containsExclusions: [],
    stepsFa: [
      "پیاز نگینی را با زردچوبه و ادویه ملایم تفت دهید.",
      "عدس خیس‌خورده، سیب‌زمینی و هویج خردشده را با آب اضافه کنید و ۳۵ دقیقه بپزید تا لعاب بیندازد.",
      "هنگام سرو آب لیموترش تازه اضافه کنید.",
    ],
    image: assetPath("/meals/dinner.png"),
  },
  {
    id: "karafs-stew-chicken",
    nameFa: "خورشت کرفس با فیله مرغ و برنج",
    prepMinutes: 60,
    servingGrams: 340,
    per100g: { kcal: 148, protein_g: 12.1, carb_g: 14.5, fat_g: 4.8, fiber_g: 2.2 },
    nutritionSourceFa: "تطبیق با جدول دستورپخت نورا",
    ingredients: [
      { nameFa: "کرفس", gramsPerServing: 110, unitHintFa: "۳ ساقه خردشده" },
      { nameFa: "فیله مرغ", gramsPerServing: 100, unitHintFa: "۳ تکه متوسط" },
      { nameFa: "سبزی‌های معطر", gramsPerServing: 35, unitHintFa: "نعناع و جعفری" },
      { nameFa: "پیاز", gramsPerServing: 40, unitHintFa: "نصف عدد" },
      { nameFa: "برنج", gramsPerServing: 90, unitHintFa: "۶ قاشق پخته" },
      { nameFa: "لیموترش", gramsPerServing: 10, unitHintFa: "۱ قاشق آب‌لیمو" },
    ],
    containsExclusions: ["poultry", "vegetarian"],
    stepsFa: [
      "پیاز و فیله مرغ را با زردچوبه تفت دهید تا رنگ مرغ تغییر کند.",
      "ساقه‌های کرفس و سبزی معطر (نعناع و جعفری) را اضافه و سبک تفت دهید، سپس با آب ۴۰ دقیقه بپزید.",
      "در ۱۰ دقیقه‌ی پایانی آب لیموترش تازه بیفزایید و همراه برنج سرو کنید.",
    ],
    image: assetPath("/food-art/food-046.png"),
  },
  {
    id: "ghormeh-sabzi-beans",
    nameFa: "خورش قورمه‌سبزی با لوبیا و برنج",
    prepMinutes: 90,
    servingGrams: 360,
    per100g: { kcal: 149, protein_g: 14.9, carb_g: 1.5, fat_g: 8.8, fiber_g: 0.3 },
    nutritionSourceFa: "جدول دستورپخت نورا (خورش قورمه سبزی)",
    ingredients: [
      { nameFa: "سبزی‌های معطر", gramsPerServing: 95, unitHintFa: "سبزی قورمه ساطوری" },
      { nameFa: "لوبیا", gramsPerServing: 50, unitHintFa: "نصف پیمانه پخته" },
      { nameFa: "پیاز", gramsPerServing: 40, unitHintFa: "نصف عدد" },
      { nameFa: "برنج", gramsPerServing: 120, unitHintFa: "۷ قاشق پخته" },
      { nameFa: "لیموترش", gramsPerServing: 10, unitHintFa: "۱ عدد لیمو عمانی / ترش" },
    ],
    containsExclusions: [],
    stepsFa: [
      "پیاز خردشده را تفت دهید و سبزی معطر قورمه را روی حرارت ملایم سرخ کنید.",
      "لوبیای خیس‌خورده و آب را اضافه کرده و روی شعله‌ی ملایم بگذارید تا جا بیفتد.",
      "در نیم‌ساعت آخر چاشنی لیمو را اضافه کنید و همراه برنج سرو نمایید.",
    ],
    image: assetPath("/food-art/food-046.png"),
  },
  {
    id: "estamboli-rice-veggies",
    nameFa: "استانبولی‌پلو با سیب‌زمینی و گوجه‌فرنگی",
    prepMinutes: 45,
    servingGrams: 320,
    per100g: { kcal: 165, protein_g: 5, carb_g: 26, fat_g: 5, fiber_g: null },
    nutritionSourceFa: "جدول غذاهای اصیل ایرانی نورا (PERSIAN_FOODS)",
    ingredients: [
      { nameFa: "برنج", gramsPerServing: 110, unitHintFa: "نصف پیمانه خشک" },
      { nameFa: "سیب‌زمینی", gramsPerServing: 80, unitHintFa: "۱ عدد کوچک نگینی" },
      { nameFa: "گوجه‌فرنگی", gramsPerServing: 90, unitHintFa: "۱ عدد رنده‌شده" },
      { nameFa: "پیاز", gramsPerServing: 35, unitHintFa: "نصف عدد" },
      { nameFa: "هویج", gramsPerServing: 35, unitHintFa: "نصف عدد نگینی" },
    ],
    containsExclusions: [],
    stepsFa: [
      "پیاز، سیب‌زمینی و هویج نگینی را با ادویه ملایم تفت دهید.",
      "گوجه‌فرنگی رنده‌شده را اضافه کنید و ۵ دقیقه بجوشانید.",
      "برنج خیس‌خورده را بیفزایید و به روش کته ۲۵ تا ۳۰ دقیقه دم بگذارید.",
    ],
    image: assetPath("/meals/lunch.png"),
  },
];

export interface RankedRecipeResult {
  recipe: DiscoveryRecipe;
  matched: string[];
  missing: string[];
}

export function rankDiscoveryRecipes(params: {
  selectedIngredients: string[];
  maxMinutes: number | null;
  exclusions: ExclusionId[];
}): RankedRecipeResult[] {
  const { selectedIngredients, maxMinutes, exclusions } = params;
  const selectedSet = new Set(selectedIngredients);

  return DISCOVERY_RECIPES.filter((recipe) => {
    // Hard safety/dietary exclusions are never bypassed
    for (const ex of exclusions) {
      if (recipe.containsExclusions.includes(ex)) return false;
    }
    // Verified cooking time constraint
    if (maxMinutes !== null && recipe.prepMinutes > maxMinutes) return false;
    return true;
  })
    .map((recipe) => {
      const matched: string[] = [];
      const missing: string[] = [];
      for (const ing of recipe.ingredients) {
        if (selectedSet.has(ing.nameFa)) matched.push(ing.nameFa);
        else missing.push(ing.nameFa);
      }
      return { recipe, matched, missing };
    })
    .filter((entry) =>
      selectedIngredients.length > 0 ? entry.matched.length > 0 : true
    )
    .sort((a, b) => {
      if (b.matched.length !== a.matched.length) {
        return b.matched.length - a.matched.length;
      }
      if (a.missing.length !== b.missing.length) {
        return a.missing.length - b.missing.length;
      }
      return a.recipe.prepMinutes - b.recipe.prepMinutes;
    });
}
