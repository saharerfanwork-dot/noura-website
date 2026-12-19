"use client";

import React, { useState } from "react";
import { ArrowLeft, BookOpen, Clock, X } from "lucide-react";
import { LESSONS_SAMPLE, LessonSample } from "../../../data/nouraData";
import { assetPath } from "../../../lib/assetPath";

const BLOG_IMAGES: Record<string, string> = {
  energy: "/meals/breakfast.png",
  protein: "/meals/lunch.png",
  fiber: "/meals/dinner.png",
};

/**
 * Section G: Curated blog preview grounded in Nora's real `LESSONS_SAMPLE`
 * scientific content, with an in-page editorial reader modal.
 */
export const BlogPreviewSection: React.FC = () => {
  const articles = LESSONS_SAMPLE.slice(0, 3);
  const [activeArticle, setActiveArticle] = useState<LessonSample | null>(null);

  return (
    <section
      id="blog"
      className="border-t border-[#1D1A18]/8 bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-extrabold tracking-wide text-[#0D424D]">
            مجله و آموزش سلامت
          </div>
          <h2 className="mt-3 text-[clamp(1.75rem,3.5vw,2.6rem)] font-black leading-tight text-[#1D1A18]">
            مطلب‌های کوتاه، علمی و کاربردی
          </h2>
          <p className="mt-3 text-sm leading-7 text-[#1D1A18]/68">
            برگرفته از درس‌های ۲ دقیقه‌ای بخش «کشف» در اپلیکیشن نورا.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {articles.map((article) => {
            const imgSrc = BLOG_IMAGES[article.id] ?? "/meals/snack.png";
            return (
              <article
                key={article.id}
                className="group flex flex-col overflow-hidden rounded-[1.8rem] border border-[#1D1A18]/8 bg-[#FFF4E9]/45 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#FFF4E9]">
                  <img
                    src={assetPath(imgSrc)}
                    alt={article.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-[#0D424D]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>خواندن در ۲ دقیقه</span>
                  </div>
                  <h3 className="mt-2.5 text-lg font-black leading-snug text-[#1D1A18]">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-[#1D1A18]/68">
                    {article.sub}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveArticle(article)}
                    className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-extrabold text-[#FE8B03] transition hover:text-[#0D424D]"
                  >
                    <span>مطالعه‌ی مطلب</span>
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-[2rem] bg-[#FFF4E9] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveArticle(null)}
              aria-label="بستن مقاله"
              className="absolute left-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#1D1A18]/10 bg-white text-[#1D1A18]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#0D424D]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>درس کوتاه نورا</span>
            </div>
            <h3 className="mt-3 text-2xl font-black text-[#1D1A18]">
              {activeArticle.title}
            </h3>
            <p className="mt-1 text-xs font-bold text-[#1D1A18]/55">
              منبع علمی: {activeArticle.source}
            </p>

            <div className="mt-6 space-y-4">
              {activeArticle.cards.map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-[#1D1A18]/8 bg-white p-5"
                >
                  {card.big && (
                    <div className="mb-2 text-2xl font-black text-[#FE8B03]">
                      {card.big}
                    </div>
                  )}
                  <h4 className="text-sm font-black text-[#1D1A18]">
                    {card.title}
                  </h4>
                  <p className="mt-1.5 text-sm leading-7 text-[#1D1A18]/75">
                    {card.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
