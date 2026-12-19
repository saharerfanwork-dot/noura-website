"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookMarked,
  Calendar,
  Check,
  Clock,
  ExternalLink,
  FlaskConical,
  Search,
  X,
} from "lucide-react";
import {
  SCIENTIFIC_ARTICLES,
  ScientificArticle,
} from "../../../data/scientificArticles";
import { assetPath } from "../../../lib/assetPath";

function normalizeFa(text: string): string {
  return text
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Compact, horizontal Scientific Articles section («مقالات علمی»), visually aligned
 * with «دانستنی‌های کوتاه». Includes live Persian keyword search, clear button,
 * empty state, and verified PubMed reader modal.
 */
export const ScientificArticlesSection: React.FC = () => {
  const [selected, setSelected] = useState<ScientificArticle | null>(null);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = normalizeFa(query);
    if (!q) return SCIENTIFIC_ARTICLES;
    return SCIENTIFIC_ARTICLES.filter((article) => {
      const haystack = normalizeFa(
        [
          article.title,
          article.summary,
          article.category,
          article.primarySourceLabel,
          article.keywords.join(" "),
          article.sections.map((s) => `${s.heading} ${s.body}`).join(" "),
        ].join(" ")
      );
      return haystack.includes(q);
    });
  }, [query]);

  return (
    <section
      id="scientific-articles"
      className="border-t border-[#1D1A18]/8 bg-[#FFF4E9] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-[#0D424D] shadow-sm">
            <FlaskConical className="h-3.5 w-3.5 text-[#FE8B03]" />
            <span>پژوهش‌محور و مستند</span>
          </div>
          <h2 className="mt-3 text-[clamp(1.75rem,3.5vw,2.6rem)] font-black leading-tight text-[#1D1A18]">
            مقالات علمی
          </h2>
          <p className="mt-2.5 text-sm leading-7 text-[#1D1A18]/68">
            مقالات کوتاه مستند بر پایه‌ی پژوهش‌های معتبر PubMed، WHO و نشریات
            پزشکی داوری‌شده با لینک منبع اصلی.
          </p>

          {/* Compact RTL Scientific Article Search Bar */}
          <div className="relative mx-auto mt-6 max-w-md">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1D1A18]/45"
            />
            <input
              type="search"
              dir="rtl"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در مقالات علمی..."
              aria-label="جستجو در مقالات علمی"
              className="w-full rounded-full border border-[#1D1A18]/12 bg-white py-2.5 pl-10 pr-11 text-sm font-medium text-[#1D1A18] placeholder-[#1D1A18]/45 shadow-sm transition focus:border-[#FE8B03] focus:outline-none focus:ring-2 focus:ring-[#FE8B03]/20"
            />
            {query.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="پاک کردن جستجو"
                className="absolute left-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-[#FFF4E9] text-[#1D1A18]/65 transition hover:bg-[#FE8B03] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Compact Horizontal Cards: 4-across on Desktop, Horizontal Carousel on Tablet/Mobile */}
        {filtered.length === 0 ? (
          <div className="mx-auto mt-10 max-w-md rounded-2xl border border-[#1D1A18]/8 bg-white px-6 py-10 text-center shadow-sm">
            <p className="text-sm font-bold text-[#1D1A18]/75">
              مقاله‌ای با این کلیدواژه پیدا نشد.
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-4 rounded-full bg-[#FFF4E9] px-5 py-2 text-xs font-extrabold text-[#0D424D] transition hover:bg-[#FE8B03] hover:text-white"
            >
              نمایش همه‌ی مقالات
            </button>
          </div>
        ) : (
          <div className="mt-10 flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:pb-0">
            {filtered.map((article) => (
              <article
                key={article.id}
                className="group flex w-[275px] shrink-0 snap-start flex-col overflow-hidden rounded-[1.5rem] border border-[#1D1A18]/8 bg-white shadow-[0_12px_32px_-24px_rgba(29,26,24,0.2)] transition hover:-translate-y-1 hover:shadow-lg sm:w-[295px] lg:w-auto"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#FFF4E9]">
                  <img
                    src={assetPath(article.coverImage)}
                    alt={article.coverAlt}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#0D424D] shadow-sm">
                    {article.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-[#1D1A18]/52">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-[#FE8B03]" />
                      <span>{article.publishedJalali}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#0D424D]" />
                      <span>{article.readingTimeFa}</span>
                    </span>
                  </div>

                  <h3 className="mt-2 line-clamp-2 text-[15px] font-black leading-snug text-[#1D1A18]">
                    {article.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[#1D1A18]/66">
                    {article.summary}
                  </p>

                  <div className="mt-auto pt-4">
                    <button
                      type="button"
                      onClick={() => setSelected(article)}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FE8B03] transition hover:text-[#0D424D]"
                    >
                      <span>مطالعه مقاله</span>
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Full Scientific Article Reader Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sci-article-title"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] bg-[#FFF4E9] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="بستن مقاله علمی"
              className="absolute left-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#1D1A18]/10 bg-white text-[#1D1A18] transition hover:border-[#FE8B03]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="rounded-full bg-[#0D424D] px-3 py-1 text-white">
                {selected.category}
              </span>
              <span className="rounded-full bg-white px-3 py-1 text-[#1D1A18]/70">
                {selected.publishedJalali}
              </span>
              <span className="rounded-full bg-white px-3 py-1 text-[#1D1A18]/70">
                {selected.readingTimeFa}
              </span>
            </div>

            <h3
              id="sci-article-title"
              className="mt-4 text-2xl font-black leading-snug text-[#1D1A18]"
            >
              {selected.title}
            </h3>

            <div className="mt-5 overflow-hidden rounded-2xl border border-[#1D1A18]/8 bg-white">
              <img
                src={assetPath(selected.coverImage)}
                alt={selected.coverAlt}
                className="aspect-[16/8] w-full object-cover"
              />
            </div>

            <div className="mt-6 space-y-4">
              {selected.sections.map((sec) => (
                <div
                  key={sec.heading}
                  className="rounded-2xl border border-[#1D1A18]/8 bg-white p-5"
                >
                  <h4 className="text-sm font-black text-[#0D424D]">
                    {sec.heading}
                  </h4>
                  <p className="mt-2 text-sm leading-7 text-[#1D1A18]/78">
                    {sec.body}
                  </p>
                </div>
              ))}

              <div className="rounded-2xl border border-[#1D1A18]/8 bg-white p-5">
                <h4 className="text-sm font-black text-[#1D1A18]">
                  یافته‌های کلیدی
                </h4>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-[#1D1A18]/80">
                  {selected.keyFindings.map((finding) => (
                    <li key={finding} className="flex items-start gap-2.5">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-[#FE8B03]" />
                      <span>{finding}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#0D424D]/15 bg-[#0D424D]/5 p-4 text-xs leading-6 text-[#0D424D]">
                <strong>تذکر علمی:</strong> {selected.disclaimer}
              </div>

              <div className="rounded-2xl border border-[#1D1A18]/10 bg-white p-5">
                <div className="flex items-center gap-2 text-xs font-black text-[#1D1A18]">
                  <BookMarked className="h-4 w-4 text-[#FE8B03]" />
                  <span>منابع علمی قابل استناد</span>
                </div>
                <ul className="mt-3 space-y-3">
                  {selected.references.map((ref) => (
                    <li key={ref.url} className="text-xs leading-5" dir="ltr">
                      <div className="font-semibold text-[#1D1A18]/85">
                        {ref.label}
                      </div>
                      <div className="mt-0.5 text-[#1D1A18]/55">
                        {ref.journal}
                        {ref.pmid ? ` · PMID: ${ref.pmid}` : ""}
                        {ref.doi ? ` · DOI: ${ref.doi}` : ""}
                      </div>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 font-bold text-[#0D424D] underline underline-offset-4 hover:text-[#FE8B03]"
                      >
                        <span>مشاهده‌ی منبع اصلی در PubMed</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
