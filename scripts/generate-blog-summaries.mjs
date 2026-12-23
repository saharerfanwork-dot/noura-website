import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

/**
 * Generates src/data/blog/summaries.ts from the 6 full article modules so the
 * homepage #blog section ships only lightweight card/search metadata (~18 KB)
 * instead of bundling all 18 full article bodies (~445 KB) into client JS.
 */
const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "data", "blog", "articles");
const TYPES_FILE = path.join(ROOT, "src", "data", "blog", "types.ts");
const OUT_FILE = path.join(ROOT, "src", "data", "blog", "summaries.ts");

const cache = new Map();
function loadTs(filePath) {
  if (cache.has(filePath)) return cache.get(filePath);
  const src = fs.readFileSync(filePath, "utf8");
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  });
  const mod = { exports: {} };
  cache.set(filePath, mod.exports);
  const req = (id) => {
    if (id === "../types") return loadTs(TYPES_FILE);
    throw new Error(`Unexpected import in article module: ${id}`);
  };
  new Function("exports", "require", "module", outputText)(
    mod.exports,
    req,
    mod
  );
  cache.set(filePath, mod.exports);
  return mod.exports;
}

const modules = [
  ["weightManagement.ts", "WEIGHT_MANAGEMENT_ARTICLES"],
  ["nutrition.ts", "NUTRITION_ARTICLES"],
  ["dietPlans.ts", "DIET_PLANS_ARTICLES"],
  ["sleep.ts", "SLEEP_ARTICLES"],
  ["menstrualHealth.ts", "MENSTRUAL_HEALTH_ARTICLES"],
  ["exerciseHydration.ts", "EXERCISE_HYDRATION_ARTICLES"],
];

const summaries = modules.flatMap(([file, exportName]) => {
  const mod = loadTs(path.join(ARTICLES_DIR, file));
  const list = mod[exportName] ?? [];
  return list.map((a) => ({
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    category: a.category,
    articleType: a.articleType,
    articleTypeLabelFa: a.articleTypeLabelFa,
    featured: Boolean(a.featured),
    popular: Boolean(a.popular),
    primaryKeyword: a.primaryKeyword,
    keywords: a.keywords,
    publishedJalali: a.publishedJalali,
    readingTimeFa: a.readingTimeFa,
    coverImage: a.coverImage,
    coverAlt: a.coverAlt,
    quickAnswer: a.quickAnswer,
  }));
});

const out = `import { BlogCategoryId } from "./types";

export interface BlogArticleSummary {
  slug: string;
  title: string;
  excerpt: string;
  category: BlogCategoryId;
  articleType: "pillar" | "guide" | "comparison" | "faq";
  articleTypeLabelFa: string;
  featured: boolean;
  popular: boolean;
  primaryKeyword: string;
  keywords: string[];
  publishedJalali: string;
  readingTimeFa: string;
  coverImage: string;
  coverAlt: string;
  quickAnswer: string;
}

/**
 * Auto-generated lightweight card/search metadata for all ${summaries.length} Nora blog articles.
 * Full article bodies, tables, FAQs, and citations remain strictly inside their
 * server-rendered static /site/blog/[slug]/ pages.
 */
export const BLOG_ARTICLE_SUMMARIES: BlogArticleSummary[] = ${JSON.stringify(summaries, null, 2)};
`;

fs.writeFileSync(OUT_FILE, out, "utf8");
console.log(
  `Generated summaries.ts with ${summaries.length} articles (${(Buffer.byteLength(out) / 1024).toFixed(1)} KB).`
);
