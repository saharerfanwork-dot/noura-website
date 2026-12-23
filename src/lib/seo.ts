/**
 * Centralized SEO & URL configuration for the Nora website and blog.
 * Canonical public URL defaults to the live GitHub Pages deployment
 * and can be overridden via NEXT_PUBLIC_SITE_URL when a custom domain is connected.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://saharerfanwork-dot.github.io/noura-website"
).replace(/\/+$/, "");

export const SITE_NAME_FA = "نورا | همراه همیشگی سلامت شما";
export const SITE_BRAND_FA = "نورا";
export const SITE_DEFAULT_DESCRIPTION =
  "نورا یک اپلیکیشن فارسی، آرام و علمی برای مدیریت تغذیه، کاهش وزن اصولی، خواب، چرخه قاعدگی، فستینگ، آب روزانه و فعالیت بدنی است.";

/**
 * Builds a canonical absolute URL with trailing slash matching `trailingSlash: true`
 * in Next.js static export configuration.
 */
export function canonicalUrl(path: string): string {
  const hashIdx = path.indexOf("#");
  const basePath = hashIdx >= 0 ? path.slice(0, hashIdx) : path;
  const hash = hashIdx >= 0 ? path.slice(hashIdx) : "";
  const clean = basePath.startsWith("/") ? basePath : `/${basePath}`;
  const withSlash = clean.endsWith("/") ? clean : `${clean}/`;
  return `${SITE_URL}${withSlash}${hash}`;
}

/**
 * Builds an absolute URL for public static assets (used in Open Graph & JSON-LD).
 */
export function absoluteAssetUrl(asset: string): string {
  if (/^https?:\/\//.test(asset)) return asset;
  const clean = asset.startsWith("/") ? asset : `/${asset}`;
  return `${SITE_URL}${clean}`;
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_BRAND_FA,
    alternateName: "Nora Health",
    url: canonicalUrl("/site/"),
    logo: absoluteAssetUrl("/brand/icon-512.png"),
    description: SITE_DEFAULT_DESCRIPTION,
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME_FA,
    url: canonicalUrl("/site/"),
    inLanguage: "fa-IR",
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}
