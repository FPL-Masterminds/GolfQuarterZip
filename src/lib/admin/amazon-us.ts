import { asinFromAmazonUrl, normaliseAsin } from "@/lib/admin/amazon";

export const US_ASSOCIATE_TAG =
  process.env.AMAZON_US_ASSOCIATE_TAG || process.env.NEXT_PUBLIC_AMAZON_US_TAG || "golfquarterzip-20";

export function canonicalUsProductUrl(asin: string): string {
  return `https://www.amazon.com/dp/${normaliseAsin(asin)}`;
}

export function buildUsAffiliateUrl(asin: string): string {
  return `${canonicalUsProductUrl(asin)}?tag=${encodeURIComponent(US_ASSOCIATE_TAG)}`;
}

export function validateUsAffiliateUrl(affiliateUrl: string, asin: string): string | null {
  let url: URL;
  try {
    url = new URL(affiliateUrl);
  } catch {
    return "Affiliate URL is not a valid web address.";
  }
  const host = url.hostname.replace(/^www\./, "");
  if (host !== "amazon.com") return "Affiliate URL must be on amazon.com.";
  const found = asinFromAmazonUrl(affiliateUrl);
  if (!found) return "Affiliate URL does not contain a product ASIN.";
  if (found !== normaliseAsin(asin)) return "Affiliate URL is for a different product.";
  const tag = url.searchParams.get("tag");
  if (tag !== US_ASSOCIATE_TAG) {
    return `Affiliate URL must include the Associates ID ${US_ASSOCIATE_TAG}.`;
  }
  return null;
}