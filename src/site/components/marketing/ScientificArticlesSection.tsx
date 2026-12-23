"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Clock,
  FlaskConical,
  Search,
  X,
} from "lucide-react";
import {
  BLOG_ARTICLE_SUMMARIES,
  BlogArticleSummary,
} from "../../../data/blog/summaries";
import {
  BLOG_CATEGORIES,
  BlogCategoryId,
  getBlogCategory,
} from "../../../data/blog/types";
import { assetPath } from "../../../lib/assetPath";

const PAGE_SIZE = 6;

function normalizeFa(text: string): string {
  return text
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function toFa(n: number | string): string {
  return String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

/**
 * Interleave articles round-robin across all 6 categories (prioritizing featured
 * and pillar articles first) so the initial 6-card homepage view showcases one
 * standout article from every category with distinct editorial visuals.
 */
function buildBalancedList(items: BlogArticleSummary[]): BlogArticleSummary[] {
  const groups = BLOG_CATEGORIES.map((cat) =>
    items
      .filter((a) => a.category === cat.id)
      .sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          Number(b.articleType === "pillar") -
            Number(a.articleType === "pillar") ||
          Number(b.popular) - Number(a.popular)
      )
  );
  const out: BlogArticleSummary[] = [];
  const maxLen = Math.max(0, ...groups.map((g) => g.length));
  for (let i = 0; i < maxLen; i++) {
    for (const g of groups) {
      if (i < g.length) out.push(g[i]);
    }
  }
  return out;
}

const ORDERED_SUMMARIES = buildBalancedList(BLOG_ARTICLE_SUMMARIES);

/**
 * Integrated «وبلاگ نورا» section directly on the Nora homepage (#blog).
 * Houses all 18 SEO-ready, PubMed-verified articles across 6 categories with
 * live Persian search, category filtering, and progressive «مشاهده مقالات بیشتر».
 * Each card links to its standalone indexable /site/blog/[slug]/ article page.
 */
export const ScientificArticlesSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<
    BlogCategoryId | "all"
  >("all");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: ORDERED_SUMMARIES.length };
    for (const article of ORDERED_SUMMARIES) {
      counts[article.category] = (counts[article.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = normalizeFa(query);
    return ORDERED_SUMMARIES.filter((article) => {
      if (selectedCategory !== "all" && article.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const cat = getBlogCategory(article.category);
      const haystack = normalizeFa(
        [
          article.title,
          article.excerpt,
          article.primaryKeyword,
          article.keywords.join(" "),
          article.quickAnswer,
          cat.nameFa,
          article.articleTypeLabelFa,
        ].join(" ")
      );
      return haystack.includes(q);
    });
  }, [selectedCategory, query]);

  const displayed = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  const remaining = Math.max(0, filtered.length - displayed.length);

  const handleCategoryChange = (cat: BlogCategoryId | "all") => {
    setSelectedCategory(cat);
    setVisibleCount(PAGE_SIZE);
  };

  const handleQueryChange = (val: string) => {
    setQuery(val);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section
      id="blog"
      className="scroll-mt-20 border-t border-[#1D1A18]/8 bg-[#FFF4E9] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Heading & Intro */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-[#0D424D] shadow-sm">
            <FlaskConical className="h-3.5 w-3.5 text-[#FE8B03]" />
            <span>
              {toFa(ORDERED_SUMMARIES.length)} مقاله‌ی علمی · مستند به PubMed و WHO
            </span>
          </div>
          <h2 className="mt-3 text-[clamp(1.85rem,3.6vw,2.7rem)] font-black leading-tight text-[#1D1A18]">
            وبلاگ نورا
          </h2>
          <p className="mt-2.5 text-sm leading-7 text-[#1D1A18]/68">
            راهنماهای علمی، کاربردی و فارسی در ۶ حوزه‌ی سلامت — از کاهش وزن اصولی،
            تغذیه و فستینگ تا خواب، چرخه‌ی قاعدگی، ورزش و آبرسانی با لینک منبع اصلی.
          </p>
        </div>

        {/* Search & 6 Category Filters */}
        <div className="mt-8 flex flex-col gap-4">
          <div className="relative mx-auto w-full max-w-lg">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1D1A18]/45"
            />
            <input
              type="search"
              dir="rtl"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="جستجو در وبلاگ نورا (مثلاً: استپ وزنی، فستینگ، خواب، PMS)..."
              aria-label="جستجو در مقالات وبلاگ نورا"
              className="w-full rounded-full border border-[#1D1A18]/12 bg-white py-2.5 pl-10 pr-11 text-sm font-medium text-[#1D1A18] placeholder-[#1D1A18]/45 shadow-sm transition focus:border-[#FE8B03] focus:outline-none focus:ring-2 focus:ring-[#FE8B03]/20"
            />
            {query.trim().length > 0 && (
              <button
                type="button"
                onClick={() => handleQueryChange("")}
                aria-label="پاک کردن جستجو"
                className="absolute left-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-[#FFF4E9] text-[#1D1A18]/65 transition hover:bg-[#FE8B03] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div
            className="flex flex-wrap items-center justify-center gap-2"
            role="tablist"
            aria-label="فیلتر دسته‌بندی مقالات وبلاگ نورا"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => handleCategoryChange("all")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                selectedCategory === "all"
                  ? "bg-[#0D424D] text-white shadow-sm"
                  : "border border-[#1D1A18]/10 bg-white text-[#1D1A18]/78 hover:border-[#FE8B03] hover:text-[#1D1A18]"
              }`}
            >
              <span>همه</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold ${
                  selectedCategory === "all"
                    ? "bg-white/20 text-white"
                    : "bg-[#FFF4E9] text-[#1D1A18]/58"
                }`}
              >
                {toFa(categoryCounts.all ?? 0)}
              </span>
            </button>

            {BLOG_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                    active
                      ? "bg-[#0D424D] text-white shadow-sm"
                      : "border border-[#1D1A18]/10 bg-white text-[#1D1A18]/78 hover:border-[#FE8B03] hover:text-[#1D1A18]"
                  }`}
                >
                  <span>{cat.shortNameFa}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#FFF4E9] text-[#1D1A18]/58"
                    }`}
                  >
                    {toFa(categoryCounts[cat.id] ?? 0)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Status Count */}
        <div className="mt-5 text-center text-xs font-bold text-[#1D1A18]/55">
          {filtered.length === 0
            ? "مقاله‌ای مطابق با جستجوی شما پیدا نشد"
            : `نمایش ${toFa(displayed.length)} از ${toFa(filtered.length)} مقاله‌ی علمی`}
        </div>

        {/* Compact Editorial Grid (3×2 initially) */}
        {filtered.length === 0 ? (
          <div className="mx-auto mt-8 max-w-md rounded-2xl border border-[#1D1A18]/8 bg-white px-6 py-10 text-center shadow-sm">
            <p className="text-sm font-bold text-[#1D1A18]/75">
              مقاله‌ای با این کلیدواژه پیدا نشد.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
                setVisibleCount(PAGE_SIZE);
              }}
              className="mt-4 rounded-full bg-[#0D424D] px-5 py-2 text-xs font-extrabold text-white transition hover:bg-[#FE8B03]"
            >
              نمایش همه‌ی مقالات
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayed.map((article) => {
              const cat = getBlogCategory(article.category);
              return (
                <article
                  key={article.slug}
                  className="group flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-[#1D1A18]/8 bg-white shadow-[0_14px_34px_-26px_rgba(29,26,24,0.22)] transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <Link
                    href={`/site/blog/${article.slug}/`}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-[#FFF4E9]"
                  >
                    <img
                      src={assetPath(article.coverImage)}
                      alt={article.coverAlt}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#0D424D] shadow-sm">
                      {article.articleTypeLabelFa}
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[#1D1A18]/52">
                      <Link
                        href={`/site/blog/category/${article.category}/`}
                        className="rounded-full bg-[#FFF4E9] px-2.5 py-0.5 text-[#0D424D] transition hover:text-[#FE8B03]"
                      >
                        {cat.shortNameFa}
                      </Link>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-[#0D424D]" />
                        <span>{article.readingTimeFa}</span>
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-black leading-snug text-[#1D1A18]">
                      <Link
                        href={`/site/blog/${article.slug}/`}
                        className="transition group-hover:text-[#0D424D]"
                      >
                        {article.title}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-6 text-[#1D1A18]/68">
                      {article.excerpt}
                    </p>

                    <div className="mt-auto flex items-center justify-between border-t border-[#1D1A18]/6 pt-4 text-[11px] font-bold text-[#1D1A18]/50">
                      <span>{article.publishedJalali}</span>
                      <Link
                        href={`/site/blog/${article.slug}/`}
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-[#FE8B03] transition hover:text-[#0D424D]"
                      >
                        <span>مطالعه مقاله</span>
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Load More / Show Less Pagination */}
        {filtered.length > PAGE_SIZE && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {remaining > 0 && (
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="inline-flex items-center gap-2 rounded-full bg-[#0D424D] px-7 py-3 text-xs font-black text-white shadow-sm transition hover:bg-[#FE8B03]"
              >
                <span>
                  مشاهده مقالات بیشتر ({toFa(Math.min(PAGE_SIZE, remaining))}+)
                </span>
                <ChevronDown className="h-4 w-4" />
              </button>
            )}
            {visibleCount > PAGE_SIZE && (
              <button
                type="button"
                onClick={() => {
                  setVisibleCount(PAGE_SIZE);
                  document
                    .getElementById("blog")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#1D1A18]/12 bg-white px-5 py-3 text-xs font-extrabold text-[#1D1A18]/75 transition hover:border-[#0D424D] hover:text-[#0D424D]"
              >
                <span>نمایش کمتر</span>
                <ChevronUp className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
