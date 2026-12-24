import type { Metadata } from "next";
import { COMMERCIAL_PAGES } from "@/data/commercial-pages";
import { CommercialPageTemplate } from "@/components/CommercialPageTemplate";

const config = COMMERCIAL_PAGES["lightweight-golf-quarter-zips"];

export const metadata: Metadata = {
  title: config.metaTitle,
  description: config.metaDescription,
  alternates: { canonical: `/${config.slug}/` },
  openGraph: {
    title: config.metaTitle,
    description: config.metaDescription,
    url: `/${config.slug}/`,
    images: [{ url: "/images/social/og-default.jpg", width: 1200, height: 630 }],
  },
};

export default function LightweightGolfQuarterZipsPage() {
  return <CommercialPageTemplate config={config} />;
}
