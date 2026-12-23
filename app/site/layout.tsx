import type { Metadata } from "next";
import {
  SITE_DEFAULT_DESCRIPTION,
  SITE_NAME_FA,
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
  canonicalUrl,
} from "../../src/lib/seo";

export const metadata: Metadata = {
  title: {
    default: SITE_NAME_FA,
    template: "%s | نورا",
  },
  description: SITE_DEFAULT_DESCRIPTION,
  alternates: {
    canonical: canonicalUrl("/site/"),
  },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "نورا",
    title: SITE_NAME_FA,
    description: SITE_DEFAULT_DESCRIPTION,
    url: canonicalUrl("/site/"),
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const orgLd = buildOrganizationJsonLd();
  const webLd = buildWebsiteJsonLd();

  return (
    <div dir="rtl" lang="fa">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webLd) }}
      />
      {children}
    </div>
  );
}
