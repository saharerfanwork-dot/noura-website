import { DIET_PLANS_ARTICLES } from "./articles/dietPlans";
import { EXERCISE_HYDRATION_ARTICLES } from "./articles/exerciseHydration";
import { MENSTRUAL_HEALTH_ARTICLES } from "./articles/menstrualHealth";
import { NUTRITION_ARTICLES } from "./articles/nutrition";
import { SLEEP_ARTICLES } from "./articles/sleep";
import { WEIGHT_MANAGEMENT_ARTICLES } from "./articles/weightManagement";
import {
  BLOG_CATEGORIES,
  BlogArticle,
  BlogCategoryId,
  BlogCategoryMeta,
  getBlogCategory,
} from "./types";

export { BLOG_CATEGORIES, getBlogCategory };
export type {
  BlogArticle,
  BlogCategoryId,
  BlogCategoryMeta,
};

/**
 * Complete library of 18 evidence-based Persian health & wellness blog articles.
 * Every scientific citation is live-verified via NCBI PubMed E-utilities.
 */
export const BLOG_ARTICLES: BlogArticle[] = [
  ...WEIGHT_MANAGEMENT_ARTICLES,
  ...NUTRITION_ARTICLES,
  ...DIET_PLANS_ARTICLES,
  ...SLEEP_ARTICLES,
  ...MENSTRUAL_HEALTH_ARTICLES,
  ...EXERCISE_HYDRATION_ARTICLES,
];

export function getArticleBySlug(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find((a) => a.slug === slug);
}

export function getArticlesByCategory(category: BlogCategoryId): BlogArticle[] {
  return BLOG_ARTICLES.filter((a) => a.category === category);
}

export function getFeaturedArticle(): BlogArticle {
  return BLOG_ARTICLES.find((a) => a.featured) ?? BLOG_ARTICLES[0];
}

export function getPopularArticles(): BlogArticle[] {
  return BLOG_ARTICLES.filter((a) => a.popular);
}

export function getPillarArticles(): BlogArticle[] {
  return BLOG_ARTICLES.filter((a) => a.articleType === "pillar");
}

export function getRelatedArticles(article: BlogArticle): BlogArticle[] {
  const bySlug = article.relatedSlugs
    .map((slug) => getArticleBySlug(slug))
    .filter((a): a is BlogArticle => Boolean(a) && a!.slug !== article.slug);

  if (bySlug.length >= 3) return bySlug.slice(0, 4);

  const fallback = BLOG_ARTICLES.filter(
    (a) =>
      a.slug !== article.slug &&
      !bySlug.some((b) => b.slug === a.slug) &&
      a.category === article.category
  );
  return [...bySlug, ...fallback].slice(0, 4);
}
