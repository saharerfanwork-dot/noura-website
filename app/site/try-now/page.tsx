import type { Metadata } from "next";
import { SiteApp } from "../../../src/site/SiteApp";
import { canonicalUrl } from "../../../src/lib/seo";

export const metadata: Metadata = {
  title: "شروع کنید — محاسبه‌ی علمی نیاز کالری روزانه",
  description:
    "با ابزار فارسی نورا بر پایه‌ی معادله‌ی میفلین–سن‌ژئور، نیاز کالری روزانه، درشت‌مغذی‌ها و هدف شخصی سلامت خود را در چند ثانیه و به‌صورت محلی محاسبه کنید.",
  alternates: {
    canonical: canonicalUrl("/site/try-now/"),
  },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "نورا",
    title: "شروع کنید — محاسبه‌ی علمی نیاز کالری روزانه | نورا",
    description:
      "محاسبه‌ی رایگان و محلی نیاز کالری روزانه (BMR و TDEE) بر پایه‌ی معادله‌ی میفلین–سن‌ژئور.",
    url: canonicalUrl("/site/try-now/"),
  },
};

export default function TryNowPage() {
  return <SiteApp initialState={{ page: "try-now" }} />;
}
