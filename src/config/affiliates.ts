import { MARKETS, type MarketCode, SITE_CONFIG } from "./site";

export type AffiliateMerchant =
  | "amazon"
  | "peter-millar"
  | "footjoy"
  | "nike"
  | "adidas"
  | "under-armour"
  | "puma"
  | "travismathew"
  | "callaway-apparel"
  | "galvin-green"
  | "zero-restriction"
  | "maelreg"
  | "pga-tour-superstore"
  | "tgw"
  | "clarkes-golf"
  | "function18";

export type AffiliateNetwork =
  | "Amazon Associates"
  | "CJ Affiliate"
  | "Impact"
  | "Awin"
  | "Partnerize"
  | "Avelon"
  | "Direct / Pending";

export interface AffiliatePartnerConfig {
  merchant: AffiliateMerchant;
  displayName: string;
  network: AffiliateNetwork;
  /**
   * Optional network tracking wrapper prefix configured via environment variable.
   * When unset, links resolve cleanly to the verified canonical merchant destination
   * so outbound links never break prior to network approval.
   */
  trackingPrefixEnv?: string;
  ctaLabel: string;
}

export const AFFILIATE_PARTNERS: Record<AffiliateMerchant, AffiliatePartnerConfig> = {
  amazon: {
    merchant: "amazon",
    displayName: "Amazon",
    network: "Amazon Associates",
    ctaLabel: "Check Price on Amazon",
  },
  "peter-millar": {
    merchant: "peter-millar",
    displayName: "Peter Millar",
    network: "Impact",
    trackingPrefixEnv: process.env.NEXT_PUBLIC_IMPACT_PETER_MILLAR_PREFIX,
    ctaLabel: "Shop at Peter Millar",
  },
  footjoy: {
    merchant: "footjoy",
    displayName: "FootJoy",
    network: "CJ Affiliate",
    trackingPrefixEnv: process.env.NEXT_PUBLIC_CJ_FOOTJOY_PREFIX,
    ctaLabel: "Shop at FootJoy",
  },
  nike: {
    merchant: "nike",
    displayName: "Nike",
    network: "CJ Affiliate",
    trackingPrefixEnv: process.env.NEXT_PUBLIC_CJ_NIKE_PREFIX,
    ctaLabel: "Shop at Nike",
  },
  adidas: {
    merchant: "adidas",
    displayName: "adidas US",
    network: "Impact",
    trackingPrefixEnv: process.env.NEXT_PUBLIC_IMPACT_ADIDAS_PREFIX,
    ctaLabel: "Shop at adidas",
  },
  "under-armour": {
    merchant: "under-armour",
    displayName: "Under Armour",
    network: "Awin",
    trackingPrefixEnv: process.env.NEXT_PUBLIC_AWIN_UA_PREFIX,
    ctaLabel: "Shop at Under Armour",
  },
  puma: {
    merchant: "puma",
    displayName: "PUMA Golf",
    network: "CJ Affiliate",
    trackingPrefixEnv: process.env.NEXT_PUBLIC_CJ_PUMA_PREFIX,
    ctaLabel: "Shop at PUMA Golf",
  },
  travismathew: {
    merchant: "travismathew",
    displayName: "TravisMathew",
    network: "CJ Affiliate",
    trackingPrefixEnv: process.env.NEXT_PUBLIC_CJ_TM_PREFIX,
    ctaLabel: "Shop at TravisMathew",
  },
  "callaway-apparel": {
    merchant: "callaway-apparel",
    displayName: "Callaway Apparel",
    network: "Direct / Pending",
    trackingPrefixEnv: process.env.NEXT_PUBLIC_CALLAWAY_APPAREL_PREFIX,
    ctaLabel: "Shop at Callaway Apparel",
  },
  "galvin-green": {
    merchant: "galvin-green",
    displayName: "Galvin Green",
    network: "Avelon",
    trackingPrefixEnv: process.env.NEXT_PUBLIC_AVELON_GG_PREFIX,
    ctaLabel: "Shop at Galvin Green",
  },
  "zero-restriction": {
    merchant: "zero-restriction",
    displayName: "Zero Restriction",
    network: "Direct / Pending",
    trackingPrefixEnv: process.env.NEXT_PUBLIC_ZR_PREFIX,
    ctaLabel: "Shop at Zero Restriction",
  },
  maelreg: {
    merchant: "maelreg",
    displayName: "MAELREG",
    network: "Direct / Pending",
    trackingPrefixEnv: process.env.NEXT_PUBLIC_MAELREG_PREFIX,
    ctaLabel: "Shop at MAELREG",
  },
  "pga-tour-superstore": {
    merchant: "pga-tour-superstore",
    displayName: "PGA TOUR Superstore",
    network: "Impact",
    trackingPrefixEnv: process.env.NEXT_PUBLIC_IMPACT_PGATSS_PREFIX,
    ctaLabel: "Check at PGA TOUR Superstore",
  },
  tgw: {
    merchant: "tgw",
    displayName: "TGW (The Golf Warehouse)",
    network: "CJ Affiliate",
    trackingPrefixEnv: process.env.NEXT_PUBLIC_CJ_TGW_PREFIX,
    ctaLabel: "Check at TGW",
  },
  "clarkes-golf": {
    merchant: "clarkes-golf",
    displayName: "Clarke's Golf",
    network: "Direct / Pending",
    ctaLabel: "Shop at Clarke's Golf",
  },
  function18: {
    merchant: "function18",
    displayName: "Function18",
    network: "Direct / Pending",
    ctaLabel: "Shop at Function18",
  },
};

/**
 * Returns the configured Amazon Associate tag for the requested market.
 * Set NEXT_PUBLIC_AMAZON_US_TAG in Cloudflare Pages / .env.local once approved.
 */
export function getAmazonTag(market: MarketCode = SITE_CONFIG.defaultMarket): string {
  if (market === "UK") return process.env.NEXT_PUBLIC_AMAZON_UK_TAG || "golfquarterzi-21";
  if (market === "CA") return process.env.NEXT_PUBLIC_AMAZON_CA_TAG || "golfquarterzip-20";
  return process.env.NEXT_PUBLIC_AMAZON_US_TAG || "golfquarterzip-20";
}

/**
 * Builds a compliant Amazon Associates URL without scraping or relying on fragile third-party ASINs.
 * Supports direct verified ASINs (when supplied via official Creators API / SiteStripe) or
 * exact brand + model search URLs with the configured Associate tag.
 */
export function buildAmazonUrl(options: {
  asin?: string;
  searchQuery: string;
  market?: MarketCode;
}): string {
  const market = options.market || SITE_CONFIG.defaultMarket;
  const domain = MARKETS[market].amazonDomain;
  const tag = getAmazonTag(market);

  if (options.asin) {
    return `https://${domain}/dp/${encodeURIComponent(options.asin)}?tag=${encodeURIComponent(tag)}`;
  }

  const params = new URLSearchParams({
    k: options.searchQuery,
    tag,
  });
  return `https://${domain}/s?${params.toString()}`;
}

/**
 * Builds a tracked outbound affiliate URL for direct brand or golf superstore partners.
 * Centralizing link decoration here allows switching networks or publisher IDs across
 * the entire site without editing individual product records or articles.
 */
export function buildMerchantUrl(
  merchant: AffiliateMerchant,
  destinationUrl: string,
  amazonOptions?: {
    asin?: string;
    searchQuery: string;
    market?: MarketCode;
    affiliateUrl?: string;
  }
): string {
  if (merchant === "amazon" && amazonOptions) {
    if (amazonOptions.affiliateUrl) return amazonOptions.affiliateUrl;
    const market =
      amazonOptions.market === "US" || amazonOptions.market === "UK" || amazonOptions.market === "CA"
        ? amazonOptions.market
        : SITE_CONFIG.defaultMarket;
    return buildAmazonUrl({
      asin: amazonOptions.asin,
      searchQuery: amazonOptions.searchQuery,
      market,
    });
  }

  const partner = AFFILIATE_PARTNERS[merchant];
  if (partner?.trackingPrefixEnv) {
    return `${partner.trackingPrefixEnv}${encodeURIComponent(destinationUrl)}`;
  }

  return destinationUrl;
}

/**
 * Future-ready interface for Amazon's Creators API (successor to PA-API 5.0, shut down May 2026).
 * Amazon Creators API unlocks after 10 qualifying sales within 30 days.
 * Until connected, the UI displays verified Manufacturer MSRP with explicit verification dates
 * and never implies live Amazon pricing.
 */
export interface LivePriceSnapshot {
  amountUsd: number;
  currency: "USD";
  merchant: AffiliateMerchant;
  retrievedAtIso: string;
  availability: "in_stock" | "limited" | "check_retailer";
}
