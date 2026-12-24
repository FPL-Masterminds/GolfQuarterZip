import type { Product } from "@/generated/prisma/client";
import type { ProductRecord } from "@/data/products";
import { buildUkAffiliateUrl } from "@/lib/admin/amazon";

function asProductRecord(value: unknown): ProductRecord {
  return value as ProductRecord;
}

function priceLabel(amount: number, currency: "USD" | "GBP"): string {
  const symbol = currency === "GBP" ? "£" : "$";
  return `${symbol}${amount} MSRP`;
}

/**
 * Combines normalized Prisma columns with the stored public JSON record.
 * Admin columns win for commerce facts (ASIN, affiliate URL, price, photograph).
 */
export function mergeProductRow(row: Product): ProductRecord {
  const base = asProductRecord(row.record);
  const currency: "USD" | "GBP" =
    row.priceCurrency === "GBP" || row.priceCurrency === "USD"
      ? row.priceCurrency
      : base.priceCurrency === "GBP"
        ? "GBP"
        : "USD";
  const amount = row.priceAmount ?? base.msrpUsd;

  const imageSource = row.imageSource?.trim() || "illustration";
  const hasCatalogPhoto =
    Boolean(row.imageUrl?.trim()) &&
    imageSource !== "illustration" &&
    imageSource !== "amazon-api";

  const asin = row.asin ?? base.affiliateLinks.amazon.asin;
  let affiliateUrl = row.affiliateUrl ?? base.affiliateLinks.amazon.affiliateUrl;
  if (!affiliateUrl && asin) affiliateUrl = buildUkAffiliateUrl(asin);

  const authorizedImageUrl = hasCatalogPhoto
    ? row.imageUrl!.trim()
    : base.authorizedImageUrl;

  return {
    ...base,
    id: row.id,
    slug: row.slug,
    name: row.name,
    brandSlug: row.brandSlug || base.brandSlug,
    brandName: row.brandName,
    gender: row.gender === "women" ? "women" : "men",
    categories: row.categories.length ? row.categories : base.categories,
    msrpUsd: amount,
    msrpLabel: priceLabel(amount, currency),
    priceCurrency: currency,
    shortSummary: row.description?.trim() || base.shortSummary,
    lastVerifiedDate: row.lastVerifiedDate ?? base.lastVerifiedDate,
    authorizedImageUrl,
    catalogImageSource: imageSource,
    affiliateLinks: {
      ...base.affiliateLinks,
      direct: {
        ...base.affiliateLinks.direct,
      },
      amazon: {
        ...base.affiliateLinks.amazon,
        asin: asin ?? undefined,
        affiliateUrl: affiliateUrl ?? undefined,
        market: "UK",
        searchQuery:
          base.affiliateLinks.amazon.searchQuery || `${row.brandName} ${row.name}`,
      },
    },
  };
}