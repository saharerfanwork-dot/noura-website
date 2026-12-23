import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import {
  BLOG_CATEGORIES,
  BlogCategoryId,
  getArticlesByCategory,
  getBlogCategory,
} from "../../../../../src/data/blog";
import { SHORT_FACTS_BY_CATEGORY } from "../../../../../src/data/shortHealthFacts";
import { assetPath } from "../../../../../src/lib/assetPath";
import {
  absoluteAssetUrl,
  buildBreadcrumbJsonLd,
  canonicalUrl,
} from "../../../../../src/lib/seo";
import { BlogFooter, BlogHeader } from "../../../../../src/site/components/blog/BlogChrome";

export function generateStaticParams() {
  return BLOG_CATEGORIES.map((cat) => ({ category: cat.id }));
}

export function generateMetadata({
  params,
}: {
  params: { category: string };
}): Metadata {
  const cat = BLOG_CATEGORIES.find((c) => c.id === params.category);
  if (!cat) return {};

  const url = canonicalUrl(`/site/blog/category/${cat.id}/`);
  const cleanTitle = cat.metaTitle.replace(/\s*\|\s*نورا\s*$/, "");
  return {
    title: { absolute: `${cleanTitle} | نورا` },
    description: cat.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "fa_IR",
      siteName: "نورا",
      title: cat.metaTitle,
      description: cat.metaDescription,
      url,
      images: [
        {
          url: absoluteAssetUrl(cat.featuredImage),
          width: 800,
          height: 500,
          alt: cat.featuredImageAlt,
        },
      ],
    },
  };
}

function toFa(n: number): string {
  return String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

export default function BlogCategoryPage({
  params,
}: {
  params: { category: string };
}) {
  const validCat = BLOG_CATEGORIES.find((c) => c.id === params.category);
  if (!validCat) notFound();

  const cat = getBlogCategory(validCat.id as BlogCategoryId);
  const articles = getArticlesByCategory(cat.id);
  const factSamples = cat.linkedFactCategories
    .flatMap((fc) => (SHORT_FACTS_BY_CATEGORY[fc] ?? []).slice(0, 2))
    .slice(0, 3);

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "نورا", path: "/site/" },
    { name: "وبلاگ", path: "/site/#blog" },
    { name: cat.nameFa, path: `/site/blog/category/${cat.id}/` },
  ]);

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: cat.nameFa,
    description: cat.metaDescription,
    url: canonicalUrl(`/site/blog/category/${cat.id}/`),
    inLanguage: "fa-IR",
  };

  return (
    <div className="noura-site flex min-h-screen flex-col bg-[#FFF4E9]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd) }}
      />
      <BlogHeader activeSection="category" />
      <main className="flex-1 bg-[#FFF4E9] pb-20 pt-10 sm:pt-14">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="مسیر صفحه"
            className="mb-6 flex items-center gap-2 text-xs font-bold text-[#1D1A18]/55"
          >
            <Link href="/site/" className="hover:text-[#FE8B03]">
              نورا
            </Link>
            <span>/</span>
            <Link href="/site/#blog" className="hover:text-[#FE8B03]">
              وبلاگ
            </Link>
            <span>/</span>
            <span className="text-[#0D424D]">{cat.nameFa}</span>
          </nav>

          <div className="rounded-[2rem] border border-[#1D1A18]/8 bg-white p-6 shadow-sm sm:p-10">
            <span
              className="inline-flex items-center gap-2 rounded-full bg-[#FFF4E9] px-3.5 py-1 text-xs font-extrabold text-[#0D424D]"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: cat.accentColor }}
              />
              {toFa(articles.length)} مقاله‌ی تخصصی
            </span>
            <h1 className="mt-4 text-[clamp(1.75rem,3.6vw,2.7rem)] font-black leading-tight text-[#1D1A18]">
              {cat.nameFa}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-8 text-[#1D1A18]/72 sm:text-base">
              {cat.descriptionFa}
            </p>

            {/* Other category links */}
            <div className="mt-6 flex flex-wrap gap-2">
              {BLOG_CATEGORIES.map((c) => (
                <Link
                  key={c.id}
                  href={`/site/blog/category/${c.id}/`}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                    c.id === cat.id
                      ? "bg-[#0D424D] text-white"
                      : "border border-[#1D1A18]/10 bg-[#FFF4E9]/60 text-[#1D1A18]/75 hover:border-[#FE8B03]"
                  }`}
                >
                  {c.shortNameFa}
                </Link>
              ))}
            </div>
          </div>

          {/* Articles Grid */}
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <article
                key={article.slug}
                className="group flex flex-col overflow-hidden rounded-[1.6rem] border border-[#1D1A18]/8 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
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
                  <div className="text-[11px] font-bold text-[#1D1A18]/52">
                    {article.readingTimeFa} · {article.publishedJalali}
                  </div>
                  <h2 className="mt-2.5 text-base font-black leading-snug text-[#1D1A18]">
                    <Link
                      href={`/site/blog/${article.slug}/`}
                      className="transition group-hover:text-[#0D424D]"
                    >
                      {article.title}
                    </Link>
                  </h2>
                  <p className="mt-2 line-clamp-3 text-xs leading-6 text-[#1D1A18]/68">
                    {article.excerpt}
                  </p>
                  <div className="mt-auto pt-4">
                    <Link
                      href={`/site/blog/${article.slug}/`}
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-[#FE8B03] hover:text-[#0D424D]"
                    >
                      <span>مطالعه مقاله</span>
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Related Short Health Facts */}
          {factSamples.length > 0 && (
            <section className="mt-14">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-black text-[#1D1A18]">
                  دانستنی‌های کوتاه مرتبط با {cat.shortNameFa}
                </h2>
                <Link
                  href="/site/#short-facts"
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-[#FE8B03] hover:text-[#0D424D]"
                >
                  <span>مشاهده همه</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {factSamples.map((fact) => (
                  <div
                    key={fact.id}
                    className="flex flex-col rounded-2xl border border-[#1D1A18]/8 bg-white p-5 shadow-sm"
                  >
                    <h3 className="text-sm font-black leading-snug text-[#1D1A18]">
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
        </div>
      </main>
      <BlogFooter />
    </div>
  );
}
