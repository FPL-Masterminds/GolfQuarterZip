import type { CommercialPageConfig } from "@/data/commercial-pages";
import type { PublicMarket } from "@/lib/market/types";

export type CommercialMarketSlice = Partial<
  Pick<
    CommercialPageConfig,
    "navLabel" | "eyebrow" | "h1" | "metaTitle" | "metaDescription" | "intro" | "quickVerdictBullets" | "buyingCriteriaTitle"
  >
> & {
  buyingCriteria?: CommercialPageConfig["buyingCriteria"];
  faqs?: CommercialPageConfig["faqs"];
};

export type CommercialPageWithMarkets = CommercialPageConfig & {
  markets?: Partial<Record<Lowercase<PublicMarket>, CommercialMarketSlice>>;
};

/** Applies optional per-market editorial overrides without duplicating whole page configs. */
export function commercialConfigForMarket(
  config: CommercialPageWithMarkets,
  market: PublicMarket,
): CommercialPageConfig {
  const key = market.toLowerCase() as Lowercase<PublicMarket>;
  const slice = config.markets?.[key];
  if (!slice) return config;
  return {
    ...config,
    navLabel: slice.navLabel ?? config.navLabel,
    eyebrow: slice.eyebrow ?? config.eyebrow,
    h1: slice.h1 ?? config.h1,
    metaTitle: slice.metaTitle ?? config.metaTitle,
    metaDescription: slice.metaDescription ?? config.metaDescription,
    intro: slice.intro ?? config.intro,
    quickVerdictBullets: slice.quickVerdictBullets ?? config.quickVerdictBullets,
    buyingCriteriaTitle: slice.buyingCriteriaTitle ?? config.buyingCriteriaTitle,
    buyingCriteria: slice.buyingCriteria ?? config.buyingCriteria,
    faqs: slice.faqs ?? config.faqs,
  };
}