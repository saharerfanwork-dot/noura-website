import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BookMarked,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  FlaskConical,
  Info,
  Lightbulb,
  List,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BlogArticle, getBlogCategory } from "../../../data/blog/types";
import { ShortHealthFact } from "../../../data/shortHealthFacts";
import { assetPath } from "../../../lib/assetPath";

interface BlogArticleViewProps {
  article: BlogArticle;
  relatedArticles: BlogArticle[];
  relatedFacts: ShortHealthFact[];
}

export const BlogArticleView: React.FC<BlogArticleViewProps> = ({
  article,
  relatedArticles,
  relatedFacts,
}) => {
  const category = getBlogCategory(article.category);

  const tocItems = [
    ...article.sections.map((sec) => ({ id: sec.id, heading: sec.heading })),
    ...(article.faqs.length > 0 ? [{ id: "faq", heading: "پرسش‌های متداول" }] : []),
    { id: "references", heading: "منابع علمی" },
  ];

  return (
    <article className="bg-[#FFF4E9] pb-20 pt-8 sm:pt-12">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="مسیر صفحه"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs font-bold text-[#1D1A18]/55"
        >
          <Link href="/site/" className="hover:text-[#FE8B03]">
            نورا
          </Link>
          <span>/</span>
          <Link href="/site/#blog" className="hover:text-[#FE8B03]">
            وبلاگ
          </Link>
          <span>/</span>
          <Link
            href={`/site/blog/category/${article.category}/`}
            className="hover:text-[#FE8B03]"
          >
            {category.nameFa}
          </Link>
          <span className="hidden sm:inline">/</span>
          <span className="hidden max-w-md truncate text-[#0D424D] sm:inline">
            {article.title}
          </span>
        </nav>

        {/* Article Header */}
        <header className="mx-auto max-w-3xl text-center lg:mx-0 lg:max-w-4xl lg:text-right">
          <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
            <Link
              href={`/site/blog/category/${article.category}/`}
              className="rounded-full bg-[#0D424D] px-3.5 py-1 text-xs font-extrabold text-white transition hover:bg-[#FE8B03]"
            >
              {category.nameFa}
            </Link>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#FE8B03] shadow-sm">
              {article.articleTypeLabelFa}
            </span>
          </div>

          <h1 className="mt-4 text-[clamp(1.75rem,3.6vw,2.75rem)] font-black leading-[1.28] text-[#1D1A18]">
            {article.title}
          </h1>

          <p className="mt-4 text-sm leading-8 text-[#1D1A18]/74 sm:text-base">
            {article.excerpt}
          </p>

          {/* Transparent Editorial Meta Bar */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-y border-[#1D1A18]/10 py-3.5 text-xs font-bold text-[#1D1A18]/65 lg:justify-start">
            <span className="inline-flex items-center gap-1.5 text-[#0D424D]">
              <FlaskConical className="h-3.5 w-3.5 text-[#FE8B03]" />
              {article.authorLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#FE8B03]" />
              انتشار: {article.publishedJalali}
            </span>
            {article.updatedAt !== article.publishedAt && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#0D424D]" />
                به‌روزرسانی: {article.updatedJalali}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#0D424D]" />
              {article.readingTimeFa}
            </span>
          </div>

          <div className="mt-3 flex items-start justify-center gap-2 text-[11.5px] leading-6 text-[#1D1A18]/60 lg:justify-start">
            <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-[#0D424D]" />
            <span>{article.reviewNotice}</span>
          </div>
        </header>

        {/* Featured Image */}
        <div className="mt-8 overflow-hidden rounded-[2rem] border border-[#1D1A18]/8 bg-white shadow-[0_22px_54px_-32px_rgba(29,26,24,0.22)]">
          <img
            src={assetPath(article.coverImage)}
            alt={article.coverAlt}
            width={1200}
            height={675}
            className="aspect-[16/9] max-h-[480px] w-full object-cover"
          />
        </div>

        {/* Main Content + Sticky Desktop TOC */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Desktop Sticky Sidebar TOC */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 space-y-5">
              <div className="rounded-2xl border border-[#1D1A18]/8 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-black text-[#0D424D]">
                  <List className="h-4 w-4 text-[#FE8B03]" />
                  <span>فهرست مطالب</span>
                </div>
                <nav className="mt-3 space-y-2" aria-label="فهرست مطالب مقاله">
                  {tocItems.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="block rounded-lg px-2 py-1 text-xs font-bold leading-5 text-[#1D1A18]/72 transition hover:bg-[#FFF4E9] hover:text-[#0D424D]"
                    >
                      {item.heading}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="rounded-2xl border border-[#FE8B03]/25 bg-white p-5 shadow-sm">
                <div className="inline-flex items-center gap-1 rounded-full bg-[#FFF4E9] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#FE8B03]">
                  <Sparkles className="h-3 w-3" />
                  <span>{article.noraFeatureCta.badge}</span>
                </div>
                <h2 className="mt-2.5 text-sm font-black leading-6 text-[#1D1A18]">
                  {article.noraFeatureCta.title}
                </h2>
                <p className="mt-1.5 text-xs leading-6 text-[#1D1A18]/66">
                  {article.noraFeatureCta.description}
                </p>
                <Link
                  href={article.noraFeatureCta.href}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#FE8B03] px-4 py-2.5 text-xs font-black text-white transition hover:bg-[#0D424D]"
                >
                  <span>{article.noraFeatureCta.buttonLabel}</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </aside>

          {/* Article Body */}
          <div className="space-y-6 lg:col-span-9">
            {/* Quick Answer */}
            <div className="rounded-[1.6rem] border border-[#0D424D]/18 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-2 text-xs font-black text-[#0D424D]">
                <Info className="h-4 w-4 text-[#FE8B03]" />
                <span>پاسخ کوتاه</span>
              </div>
              <p className="mt-2.5 text-sm font-bold leading-8 text-[#1D1A18] sm:text-[15px]">
                {article.quickAnswer}
              </p>
            </div>

            {/* Mobile Collapsible TOC */}
            <details className="rounded-2xl border border-[#1D1A18]/10 bg-white p-4 lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-black text-[#0D424D]">
                <span className="inline-flex items-center gap-2">
                  <List className="h-4 w-4 text-[#FE8B03]" />
                  فهرست مطالب
                </span>
                <ChevronDown className="h-4 w-4" />
              </summary>
              <nav className="mt-3 space-y-1.5 border-t border-[#1D1A18]/6 pt-3">
                {tocItems.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="block rounded-lg px-2 py-1 text-xs font-bold text-[#1D1A18]/72 hover:bg-[#FFF4E9]"
                  >
                    {item.heading}
                  </a>
                ))}
              </nav>
            </details>

            {/* Key Takeaways */}
            {article.keyTakeaways.length > 0 && (
              <div className="rounded-[1.6rem] border border-[#FE8B03]/22 bg-[#FFFAF3] p-5 sm:p-6">
                <h2 className="flex items-center gap-2 text-sm font-black text-[#1D1A18] sm:text-base">
                  <CheckCircle2 className="h-4 w-4 text-[#FE8B03]" />
                  <span>نکات کلیدی این مقاله</span>
                </h2>
                <ul className="mt-3.5 space-y-2.5 text-sm leading-7 text-[#1D1A18]/82">
                  {article.keyTakeaways.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FE8B03]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Structured Editorial Sections */}
            {article.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 rounded-[1.8rem] border border-[#1D1A18]/8 bg-white p-6 shadow-sm sm:p-8"
              >
                <h2 className="text-xl font-black leading-snug text-[#1D1A18] sm:text-2xl">
                  {section.heading}
                </h2>

                <div className="mt-4 space-y-4">
                  {section.paragraphs.map((p, idx) => (
                    <p
                      key={idx}
                      className="text-sm leading-8 text-[#1D1A18]/82 sm:text-[15.5px]"
                    >
                      {p}
                    </p>
                  ))}
                </div>

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-5 space-y-2.5 text-sm leading-7 text-[#1D1A18]/82 sm:text-[15px]">
                    {section.bullets.map((b, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-[#0D424D]/75" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.subsections && section.subsections.length > 0 && (
                  <div className="mt-6 space-y-5 border-t border-[#1D1A18]/8 pt-5">
                    {section.subsections.map((sub) => (
                      <div key={sub.id} id={sub.id} className="scroll-mt-24">
                        <h3 className="text-base font-black text-[#0D424D] sm:text-lg">
                          {sub.heading}
                        </h3>
                        <div className="mt-2 space-y-3">
                          {sub.paragraphs.map((p, idx) => (
                            <p
                              key={idx}
                              className="text-sm leading-8 text-[#1D1A18]/80 sm:text-[15px]"
                            >
                              {p}
                            </p>
                          ))}
                        </div>
                        {sub.bullets && sub.bullets.length > 0 && (
                          <ul className="mt-3 space-y-2 text-sm leading-7 text-[#1D1A18]/80">
                            {sub.bullets.map((b, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FE8B03]" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {section.table && (
                  <div className="mt-6 overflow-x-auto rounded-2xl border border-[#1D1A18]/10">
                    {section.table.caption && (
                      <div className="border-b border-[#1D1A18]/8 bg-[#FFF4E9]/70 px-4 py-2.5 text-xs font-extrabold text-[#0D424D]">
                        {section.table.caption}
                      </div>
                    )}
                    <table className="min-w-[520px] w-full border-collapse text-right text-xs sm:text-sm">
                      <thead className="bg-[#0D424D] text-white">
                        <tr>
                          {section.table.headers.map((h) => (
                            <th key={h} className="px-4 py-3 font-extrabold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1D1A18]/8 bg-white">
                        {section.table.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className={rIdx % 2 === 1 ? "bg-[#FFF4E9]/35" : "bg-white"}
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 leading-6 ${
                                  cIdx === 0
                                    ? "font-bold text-[#1D1A18]"
                                    : "text-[#1D1A18]/78"
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.callout && (
                  <div
                    className={`mt-6 rounded-2xl border p-4 sm:p-5 ${
                      section.callout.type === "warning"
                        ? "border-[#C51E3A]/20 bg-[#C51E3A]/5"
                        : section.callout.type === "evidence"
                        ? "border-[#0D424D]/18 bg-[#0D424D]/5"
                        : "border-[#FE8B03]/25 bg-[#FFF4E9]/85"
                    }`}
                  >
                    <div
                      className={`flex items-center gap-2 text-xs font-black sm:text-sm ${
                        section.callout.type === "warning"
                          ? "text-[#9E1630]"
                          : section.callout.type === "evidence"
                          ? "text-[#0D424D]"
                          : "text-[#B56000]"
                      }`}
                    >
                      {section.callout.type === "warning" ? (
                        <AlertCircle className="h-4 w-4 shrink-0" />
                      ) : section.callout.type === "evidence" ? (
                        <FlaskConical className="h-4 w-4 shrink-0" />
                      ) : (
                        <Lightbulb className="h-4 w-4 shrink-0" />
                      )}
                      <span>{section.callout.title}</span>
                    </div>
                    <p className="mt-2 text-xs leading-7 text-[#1D1A18]/80 sm:text-sm">
                      {section.callout.body}
                    </p>
                  </div>
                )}
              </section>
            ))}

            {/* FAQ Section */}
            {article.faqs.length > 0 && (
              <section
                id="faq"
                className="scroll-mt-24 rounded-[1.8rem] border border-[#1D1A18]/8 bg-white p-6 shadow-sm sm:p-8"
              >
                <h2 className="text-xl font-black text-[#1D1A18] sm:text-2xl">
                  پرسش‌های متداول
                </h2>
                <div className="mt-5 divide-y divide-[#1D1A18]/8">
                  {article.faqs.map((faq) => (
                    <details key={faq.question} className="group py-4">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-black text-[#1D1A18] transition hover:text-[#0D424D] sm:text-[15px]">
                        <span>{faq.question}</span>
                        <ChevronDown className="h-4 w-4 shrink-0 text-[#FE8B03] transition group-open:rotate-180" />
                      </summary>
                      <p className="mt-3 text-sm leading-7 text-[#1D1A18]/78">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Nora App CTA Banner */}
            <div className="flex flex-col items-start justify-between gap-5 rounded-[1.8rem] border border-[#FE8B03]/25 bg-gradient-to-l from-[#0D424D] to-[#125461] p-6 text-white shadow-lg sm:flex-row sm:items-center sm:p-8">
              <div className="max-w-lg">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-extrabold text-[#FFD499]">
                  <Sparkles className="h-3 w-3" />
                  {article.noraFeatureCta.badge}
                </span>
                <h2 className="mt-2.5 text-lg font-black leading-snug sm:text-xl">
                  {article.noraFeatureCta.title}
                </h2>
                <p className="mt-1.5 text-xs leading-6 text-white/82 sm:text-sm">
                  {article.noraFeatureCta.description}
                </p>
              </div>
              <Link
                href={article.noraFeatureCta.href}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#FE8B03] px-6 py-3 text-xs font-black text-white shadow-md transition hover:bg-white hover:text-[#0D424D]"
              >
                <span>{article.noraFeatureCta.buttonLabel}</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>

            {/* Medical Disclaimer */}
            <div className="rounded-2xl border border-[#0D424D]/15 bg-[#0D424D]/5 p-5 text-xs leading-7 text-[#0D424D] sm:text-[13px]">
              <strong>تذکر مهم پزشکی:</strong> {article.medicalDisclaimer}
            </div>

            {/* Scientific References */}
            <section
              id="references"
              className="scroll-mt-24 rounded-[1.8rem] border border-[#1D1A18]/10 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center gap-2 text-base font-black text-[#0D424D] sm:text-lg">
                <BookMarked className="h-5 w-5 text-[#FE8B03]" />
                <span>منابع علمی قابل استناد</span>
              </div>
              <ol className="mt-4 space-y-4 text-xs leading-6" dir="ltr">
                {article.references.map((ref, idx) => (
                  <li
                    key={ref.url}
                    className="rounded-xl border border-[#1D1A18]/8 bg-[#FFF4E9]/45 p-4"
                  >
                    <div className="font-bold text-[#1D1A18]">
                      {idx + 1}. {ref.title}
                    </div>
                    <div className="mt-1 text-[#1D1A18]/70">
                      {ref.authorsOrOrg} — {ref.journalOrPublisher} ({ref.year})
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[#0D424D]">
                      {ref.pmid && <span>PMID: {ref.pmid}</span>}
                      {ref.doi && <span>DOI: {ref.doi}</span>}
                    </div>
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 font-bold text-[#0D424D] underline underline-offset-4 hover:text-[#FE8B03]"
                    >
                      <span>View primary source on PubMed</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>

        {/* Related Short Health Facts from the 200-fact Library */}
        {relatedFacts.length > 0 && (
          <section className="mt-16">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-black text-[#1D1A18]">
                  دانستنی‌های کوتاه مرتبط
                </h2>
                <p className="mt-1 text-xs text-[#1D1A18]/60">
                  برگرفته از کتابخانه‌ی ۲۰۰ دانستنی مستند نورا
                </p>
              </div>
              <Link
                href="/site/#short-facts"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[#FE8B03] hover:text-[#0D424D]"
              >
                <span>مشاهده همه</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {relatedFacts.map((fact) => (
                <div
                  key={fact.id}
                  className="flex flex-col rounded-2xl border border-[#1D1A18]/8 bg-white p-5 shadow-sm"
                >
                  <span className="w-fit rounded-full bg-[#FFF4E9] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#0D424D]">
                    {fact.evidenceType}
                  </span>
                  <h3 className="mt-2.5 text-sm font-black leading-snug text-[#1D1A18]">
                    {fact.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-6 text-[#1D1A18]/70">
                    {fact.fact}
                  </p>
                  <a
                    href={fact.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex items-center gap-1 pt-3 text-[11px] font-extrabold text-[#0D424D] hover:text-[#FE8B03]"
                  >
                    <span>منبع در PubMed</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-5 text-xl font-black text-[#1D1A18]">
              مقالات مرتبط که احتمالاً برایتان مفید است
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedArticles.slice(0, 3).map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/site/blog/${rel.slug}/`}
                  className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#1D1A18]/8 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#FFF4E9]">
                    <img
                      src={assetPath(rel.coverImage)}
                      alt={rel.coverAlt}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-[11px] font-extrabold text-[#0D424D]">
                      {getBlogCategory(rel.category).shortNameFa}
                    </span>
                    <h3 className="mt-1.5 text-sm font-black leading-snug text-[#1D1A18] group-hover:text-[#FE8B03]">
                      {rel.title}
                    </h3>
                    <div className="mt-auto flex items-center justify-between pt-3 text-[11px] font-bold text-[#1D1A18]/50">
                      <span>{rel.readingTimeFa}</span>
                      <ArrowLeft className="h-3.5 w-3.5 text-[#FE8B03]" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
};
