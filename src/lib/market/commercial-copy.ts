import type { CommercialPageConfig } from "@/data/commercial-pages";
import { localizeUkPublicCopy } from "@/lib/market/editorial";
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
  const resolved = !slice
    ? config
    : {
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
  if (market !== "UK") return resolved;
  const L = localizeUkPublicCopy;
  return {
    ...resolved,
    navLabel: L(resolved.navLabel),
    eyebrow: L(resolved.eyebrow),
    h1: L(resolved.h1),
    metaTitle: L(resolved.metaTitle),
    metaDescription: L(resolved.metaDescription),
    intro: L(resolved.intro),
    quickVerdictBullets: resolved.quickVerdictBullets.map(L),
    buyingCriteriaTitle: L(resolved.buyingCriteriaTitle),
    buyingCriteria: resolved.buyingCriteria.map((item) => ({
      heading: L(item.heading),
      body: L(item.body),
    })),
    picks: resolved.picks.map((pick) => ({
      ...pick,
      awardLabel: L(pick.awardLabel),
      verdict: L(pick.verdict),
    })),
    faqs: resolved.faqs.map((faq) => ({
      question: L(faq.question),
      answer: L(faq.answer),
    })),
  };
}