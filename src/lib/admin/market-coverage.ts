import type { Product } from "@/generated/prisma/client";

export type MarketCommerceStatus = "verified" | "none";

export interface ProductMarketCoverage {
  ukCommerce: MarketCommerceStatus;
  usCommerce: MarketCommerceStatus;
  usReferenceMsrp: boolean;
}

/** Verified live commercial data (ASIN/affiliate/price), not editorial reference MSRP alone. */
export function productMarketCoverage(product: Product, referenceMsrpUsd?: number | null): ProductMarketCoverage {
  const ukCommerce: MarketCommerceStatus =
    Boolean(product.asin?.trim()) &&
    Boolean(product.affiliateUrl?.trim()) &&
    product.priceCurrency === "GBP" &&
    product.priceAmount != null
      ? "verified"
      : "none";

  const usCommerce: MarketCommerceStatus =
    Boolean(product.asinUs?.trim()) &&
    Boolean(product.affiliateUrlUs?.trim()) &&
    product.priceAmountUs != null
      ? "verified"
      : "none";

  return {
    ukCommerce,
    usCommerce,
    usReferenceMsrp: typeof referenceMsrpUsd === "number" && referenceMsrpUsd > 0,
  };
}

import type { ProductInput } from "@/lib/admin/product-input";

export function coverageFromInput(input: ProductInput, referenceMsrpUsd?: number | null): ProductMarketCoverage {
  const ukCommerce: MarketCommerceStatus =
    Boolean(input.asin.trim()) &&
    Boolean(input.affiliateUrl.trim()) &&
    input.priceCurrency === "GBP" &&
    input.price.trim() &&
    Number.isFinite(Number(input.price))
      ? "verified"
      : "none";
  const usCommerce: MarketCommerceStatus =
    Boolean(input.asinUs.trim()) &&
    Boolean(input.affiliateUrlUs.trim()) &&
    input.priceUs.trim() &&
    Number.isFinite(Number(input.priceUs))
      ? "verified"
      : "none";
  return {
    ukCommerce,
    usCommerce,
    usReferenceMsrp: typeof referenceMsrpUsd === "number" && referenceMsrpUsd > 0,
  };
}

export function coverageLabel(coverage: ProductMarketCoverage): string {
  const uk = coverage.ukCommerce === "verified";
  const us = coverage.usCommerce === "verified";
  if (uk && us) return "UK + US commerce";
  if (uk) return "UK commerce only";
  if (us) return "US commerce only";
  if (coverage.usReferenceMsrp) return "US reference MSRP only";
  return "No verified commerce";
}