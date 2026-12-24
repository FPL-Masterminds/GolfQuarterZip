export const UK_ASSOCIATE_TAG = process.env.AMAZON_UK_ASSOCIATE_TAG || "golfquarterzi-21";

const ASIN_PATTERN = /^[A-Z0-9]{10}$/;

export function normaliseAsin(value: string): string {
  return value.trim().toUpperCase();
}

export function isAsin(value: string): boolean {
  return ASIN_PATTERN.test(normaliseAsin(value));
}

/** Pulls an ASIN out of a pasted Amazon URL. This only reads the address. */
export function asinFromAmazonUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (isAsin(trimmed)) return normaliseAsin(trimmed);
  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, "");
    if (host !== "amazon.co.uk" && host !== "amazon.com") return null;
    const match = url.pathname.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})/i);
    return match ? normaliseAsin(match[1]) : null;
  } catch {
    return null;
  }
}

export function canonicalUkProductUrl(asin: string): string {
  return `https://www.amazon.co.uk/dp/${normaliseAsin(asin)}`;
}

/**
 * Builds the standard Amazon UK Associates product link from a checked ASIN.
 * A pasted SiteStripe or Creators API link is kept only when it already points
 * at the same UK product and carries this Associates ID.
 */
export function buildUkAffiliateUrl(asin: string): string {
  return `${canonicalUkProductUrl(asin)}?tag=${encodeURIComponent(UK_ASSOCIATE_TAG)}`;
}

export function validateUkAffiliateUrl(affiliateUrl: string, asin: string): string | null {
  let url: URL;
  try {
    url = new URL(affiliateUrl);
  } catch {
    return "Affiliate URL is not a valid web address.";
  }
  const host = url.hostname.replace(/^www\./, "");
  if (host !== "amazon.co.uk") return "Affiliate URL must be on amazon.co.uk.";
  const found = asinFromAmazonUrl(affiliateUrl);
  if (!found) return "Affiliate URL does not contain a product ASIN.";
  if (found !== normaliseAsin(asin)) return "Affiliate URL is for a different product.";
  if (url.searchParams.get("tag") !== UK_ASSOCIATE_TAG) {
    return `Affiliate URL must include the Associates ID ${UK_ASSOCIATE_TAG}.`;
  }
  return null;
}
