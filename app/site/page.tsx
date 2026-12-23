import type { Metadata } from "next";
import { SiteApp } from "../../src/site/SiteApp";
import {
  SITE_DEFAULT_DESCRIPTION,
  SITE_NAME_FA,
  absoluteAssetUrl,
  canonicalUrl,
} from "../../src/lib/seo";

export const metadata: Metadata = {
  title: { absolute: SITE_NAME_FA },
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
    images: [
      {
        url: absoluteAssetUrl("/brand/icon-512.png"),
        width: 512,
        height: 512,
        alt: "لوگوی اپلیکیشن نورا",
      },
    ],
  },
};

export default function EmbeddedSitePage() {
  return <SiteApp />;
}
