import type { Metadata } from "next";
import type { CommercialPageConfig } from "@/data/commercial-pages";
import { commercialConfigForMarket, type CommercialPageWithMarkets } from "@/lib/market/commercial-copy";
import { CommercialPageTemplate } from "@/components/CommercialPageTemplate";
import { getRequestMarket } from "@/lib/market/server";
import { hreflangAlternates, marketCanonical } from "@/lib/market/seo";
import { marketPath } from "@/lib/market/paths";

export function buildCommercialMetadata(
  config: CommercialPageWithMarkets,
  market: Awaited<ReturnType<typeof getRequestMarket>>,
): Metadata {
  const resolved = commercialConfigForMarket(config, market);
  return {
    title: resolved.metaTitle,
    description: resolved.metaDescription,
    alternates: {
      canonical: marketCanonical(`/${resolved.slug}/`, market),
      languages: hreflangAlternates(`/${resolved.slug}/`),
    },
    openGraph: {
      title: resolved.metaTitle,
      description: resolved.metaDescription,
      url: marketPath(`/${resolved.slug}/`, market),
      images: [{ url: "/images/social/og-default.jpg", width: 1200, height: 630 }],
    },
  };
}

export async function CommercialPage({ config }: { config: CommercialPageWithMarkets }) {
  const market = await getRequestMarket();
  const resolved = commercialConfigForMarket(config, market);
  return <CommercialPageTemplate config={resolved} market={market} />;
}