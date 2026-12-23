import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  BLOG_ARTICLES,
  getArticleBySlug,
  getBlogCategory,
  getRelatedArticles,
} from "../../../../src/data/blog";
import { SHORT_FACTS_BY_CATEGORY } from "../../../../src/data/shortHealthFacts";
import {
  absoluteAssetUrl,
  buildBreadcrumbJsonLd,
  canonicalUrl,
} from "../../../../src/lib/seo";
import { BlogArticleView } from "../../../../src/site/components/blog/BlogArticleView";
import { BlogFooter, BlogHeader } from "../../../../src/site/components/blog/BlogChrome";

export function generateStaticParams() {
  return BLOG_ARTICLES.map((article) => ({ slug: article.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const article = getArticleBySlug(params.slug);
  if (!article) return {};

  const url = canonicalUrl(`/site/blog/${article.slug}/`);
  const imageUrl = absoluteAssetUrl(article.coverImage);

  const cleanTitle = article.metaTitle.replace(/\s*\|\s*نورا\s*$/, "");

  return {
    title: { absolute: `${cleanTitle} | نورا` },
    description: article.metaDescription,
    keywords: article.keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "article",
      locale: "fa_IR",
      siteName: "نورا",
      title: article.metaTitle,
      description: article.metaDescription,
      url,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 500,
          alt: article.coverAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.metaTitle,
      description: article.metaDescription,
      images: [imageUrl],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function BlogArticlePage({
  params,
}: {
  params: { slug: string };
}) {
  const article = getArticleBySlug(params.slug);
  if (!article) notFound();

  const category = getBlogCategory(article.category);
  const relatedArticles = getRelatedArticles(article);
  const relatedFacts = (SHORT_FACTS_BY_CATEGORY[article.relatedFactCategory] ?? []).slice(0, 3);

  const pageUrl = canonicalUrl(`/site/blog/${article.slug}/`);
  const imageUrl = absoluteAssetUrl(article.coverImage);

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "نورا", path: "/site/" },
    { name: "وبلاگ", path: "/site/#blog" },
    { name: category.nameFa, path: `/site/blog/category/${category.id}/` },
    { name: article.title, path: `/site/blog/${article.slug}/` },
  ]);

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
    },
    headline: article.title,
    description: article.metaDescription,
    image: [imageUrl],
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    inLanguage: "fa-IR",
    articleSection: category.nameFa,
    keywords: article.keywords.join(", "),
    author: {
      "@type": "Organization",
      name: article.authorLabel,
    },
    publisher: {
      "@type": "Organization",
      name: "نورا",
      logo: {
        "@type": "ImageObject",
        url: absoluteAssetUrl("/brand/icon-512.png"),
      },
    },
    citation: article.references.map((r) => r.url),
  };

  const faqLd =
    article.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: article.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <div className="noura-site flex min-h-screen flex-col bg-[#FFF4E9]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      {faqLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
        />
      )}
      <BlogHeader activeSection="blog" />
      <main className="flex-1">
        <BlogArticleView
          article={article}
          relatedArticles={relatedArticles}
          relatedFacts={relatedFacts}
        />
      </main>
      <BlogFooter />
    </div>
  );
}
