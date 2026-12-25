import type { Product } from "@/generated/prisma/client";
import type { MarketPricePresentation, ProductRecord } from "@/data/products";
import { buildUkAffiliateUrl } from "@/lib/admin/amazon";
import { buildUsAffiliateUrl } from "@/lib/admin/amazon-us";
import type { PublicMarket } from "@/lib/market/types";
import { applyEditorialSlice } from "@/lib/market/editorial";
import { resolveDirectDestination, resolveDirectMerchant, resolveRetailerDestination } from "@/lib/market/destinations";

function asProductRecord(value: unknown): ProductRecord {
  return value as ProductRecord;
}

function ukPrice(row: Product): MarketPricePresentation {
  if (row.priceCurrency === "GBP" && row.priceAmount != null) {
    return {
      formatted: `£${row.priceAmount}`,
      qualifier: "Amazon",
      verified: true,
      kind: "amazon",
      currency: "GBP",
      amount: row.priceAmount,
    };
  }
  return {
    formatted: null,
    qualifier: null,
    verified: false,
    kind: "unverified",
    currency: null,
    amount: null,
  };
}

function usPrice(row: Product, base: ProductRecord): MarketPricePresentation {
  if (row.priceAmountUs != null) {
    return {
      formatted: `$${row.priceAmountUs}`,
      qualifier: "Amazon",
      verified: true,
      kind: "amazon",
      currency: "USD",
      amount: row.priceAmountUs,
    };
  }
  const ukGbpCommerce = row.priceCurrency === "GBP" && row.priceAmount != null;
  const corruptedUsd =
    ukGbpCommerce && row.priceAmount != null && base.msrpUsd === row.priceAmount && !base.referenceMsrpUsd;
  const referenceUsd = base.referenceMsrpUsd ?? (corruptedUsd ? 0 : base.msrpUsd);
  if (ukGbpCommerce && referenceUsd > 0 && referenceUsd !== row.priceAmount) {
    return {
      formatted: `$${referenceUsd}`,
      qualifier: "MSRP",
      verified: false,
      referenceOnly: true,
      kind: "msrp",
      currency: "USD",
      amount: referenceUsd,
    };
  }
  if (!ukGbpCommerce && referenceUsd > 0) {
    return {
      formatted: `$${referenceUsd}`,
      qualifier: "MSRP",
      verified: true,
      referenceOnly: true,
      kind: "msrp",
      currency: "USD",
      amount: referenceUsd,
    };
  }
  return {
    formatted: null,
    qualifier: null,
    verified: false,
    kind: "unverified",
    currency: null,
    amount: null,
  };
}

/**
 * Combines normalized Prisma columns with the stored public JSON record for one market.
 * Admin UK columns win for UK commerce; US columns win for US Amazon; never cross-market ASINs.
 */
export function mergeProductRow(row: Product, market: PublicMarket): ProductRecord {
  const base = asProductRecord(row.record);
  const pricePresentation = market === "UK" ? ukPrice(row) : usPrice(row, base);

  const imageSource = row.imageSource?.trim() || "illustration";
  const hasCatalogPhoto =
    Boolean(row.imageUrl?.trim()) &&
    imageSource !== "illustration" &&
    imageSource !== "amazon-api";

  const authorizedImageUrl = hasCatalogPhoto
    ? row.imageUrl!.trim()
    : base.authorizedImageUrl;

  let asin: string | undefined;
  let affiliateUrl: string | undefined;
  const amazonMarket: "UK" | "US" = market === "UK" ? "UK" : "US";

  if (market === "UK") {
    asin = row.asin ?? undefined;
    affiliateUrl = row.affiliateUrl ?? undefined;
    if (!affiliateUrl && asin) affiliateUrl = buildUkAffiliateUrl(asin);
  } else {
    asin = row.asinUs ?? undefined;
    affiliateUrl = row.affiliateUrlUs ?? undefined;
    if (!affiliateUrl && asin) affiliateUrl = buildUsAffiliateUrl(asin);
  }

  const directUrl = resolveDirectDestination({
    market,
    slug: row.slug,
    storedUkUrl: row.retailerUrlUk,
    storedUsUrl: row.retailerUrlUs,
    seedUrl: base.affiliateLinks.direct.url,
  });
  const directMerchant = resolveDirectMerchant({
    market,
    slug: row.slug,
    fallback: base.affiliateLinks.direct.merchant,
  });

  const retailerUrl = resolveRetailerDestination({
    market,
    storedUsUrl: row.retailerUrlUs,
    seedUrl: base.affiliateLinks.retailer?.url,
  });
  const retailer = base.affiliateLinks.retailer && retailerUrl
    ? {
        ...base.affiliateLinks.retailer,
        url: retailerUrl,
      }
    : undefined;

  const verifiedDate =
    market === "UK"
      ? row.lastVerifiedDate ?? base.lastVerifiedDate
      : row.lastVerifiedDateUs ?? base.lastVerifiedDate;

  const merged: ProductRecord = {
    ...base,
    id: row.id,
    slug: row.slug,
    name: row.name,
    brandSlug: row.brandSlug || base.brandSlug,
    brandName: row.brandName,
    gender: row.gender === "women" ? "women" : row.gender === "junior" ? "junior" : "men",
    categories: row.categories.length ? row.categories : base.categories,
    msrpUsd: pricePresentation.amount ?? base.msrpUsd,
    msrpLabel: pricePresentation.formatted
      ? `${pricePresentation.formatted} ${pricePresentation.qualifier ?? ""}`.trim()
      : base.msrpLabel,
    priceCurrency: pricePresentation.currency ?? base.priceCurrency,
    marketPrice: pricePresentation,
    shortSummary: row.description?.trim() || base.shortSummary,
    lastVerifiedDate: verifiedDate,
    authorizedImageUrl,
    catalogImageSource: imageSource,
    affiliateLinks: {
      ...base.affiliateLinks,
      direct: {
        merchant: directMerchant,
        url: directUrl,
      },
      amazon: {
        searchQuery:
          base.affiliateLinks.amazon.searchQuery || `${row.brandName} ${row.name}`,
        asin,
        affiliateUrl,
        market: amazonMarket,
      },
      retailer,
    },
  };
  const presented = applyEditorialSlice(merged, market);
  if (market === "UK" && presented.editorialDistinction?.includes("$")) {
    return {
      ...presented,
      editorialDistinction: presented.editorialDistinction
        .replace(/\s*Under \$[0-9]+/i, " Value")
        .replace(/\$[0-9]+/g, "")
        .replace(/\s+/g, " ")
        .trim(),
    };
  }
  return presented;
}