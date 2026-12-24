import {
  asinFromAmazonUrl,
  isAsin,
  normaliseAsin,
} from "@/lib/admin/amazon";
import {
  buildUsAffiliateUrl,
  canonicalUsProductUrl,
  validateUsAffiliateUrl,
} from "@/lib/admin/amazon-us";
import type { ProductInput } from "@/lib/admin/product-input";

export interface ValidatedUsCommerce {
  asinUs: string | null;
  amazonUsUrl: string | null;
  affiliateUrlUs: string | null;
  priceAmountUs: number | null;
  availabilityUs: string | null;
  retailerUrlUs: string | null;
  sourceNoteUs: string | null;
  lastVerifiedDateUs: string | null;
}

const US_FIELDS = new Set([
  "asinUs",
  "amazonUsUrl",
  "affiliateUrlUs",
  "priceUs",
  "availabilityUs",
  "retailerUrlUs",
  "sourceNoteUs",
  "lastVerifiedDateUs",
]);

export function isUsField(field: string): boolean {
  return US_FIELDS.has(field);
}

export function validateUsCommerce(
  input: ProductInput,
  options: { partial: boolean; touched?: ReadonlySet<string> },
): { errors: string[]; value?: ValidatedUsCommerce } {
  const errors: string[] = [];
  const partial = options.partial;
  const touched = options.touched;
  const isTouched = (field: string) => !partial || !touched || touched.has(field);

  const asinTouched = isTouched("asinUs") || isTouched("amazonUsUrl");
  let asinUs = input.asinUs.trim() ? normaliseAsin(input.asinUs) : "";
  const pasted = input.amazonUsUrl.trim() || input.asinUs.trim();
  if (!asinUs && pasted && (!partial || asinTouched)) asinUs = asinFromAmazonUrl(pasted) ?? "";
  if (asinUs && !isAsin(asinUs) && (!partial || asinTouched)) {
    errors.push("[US] ASIN must be 10 letters or numbers.");
  }

  let amazonUsUrl = input.amazonUsUrl.trim();
  if (amazonUsUrl && (!partial || asinTouched)) {
    const fromUrl = asinFromAmazonUrl(amazonUsUrl);
    if (!fromUrl) errors.push("[US] Amazon URL must contain an ASIN.");
    else if (asinUs && fromUrl !== asinUs) errors.push("[US] Amazon URL and ASIN do not match.");
    else asinUs = fromUrl;
    try {
      const host = new URL(amazonUsUrl).hostname.replace(/^www\./, "");
      if (host !== "amazon.com") errors.push("[US] Amazon product URL must be on amazon.com.");
    } catch {
      errors.push("[US] Amazon product URL is not valid.");
    }
  } else if (asinUs && (!partial || asinTouched)) {
    amazonUsUrl = canonicalUsProductUrl(asinUs);
  }

  let affiliateUrlUs = input.affiliateUrlUs.trim();
  if (!affiliateUrlUs && asinUs && (!partial || isTouched("affiliateUrlUs") || asinTouched)) {
    affiliateUrlUs = buildUsAffiliateUrl(asinUs);
  }
  if (affiliateUrlUs && asinUs && (!partial || isTouched("affiliateUrlUs") || asinTouched)) {
    const problem = validateUsAffiliateUrl(affiliateUrlUs, asinUs);
    if (problem) errors.push(`[US] ${problem}`);
  } else if (affiliateUrlUs && !asinUs && (!partial || isTouched("affiliateUrlUs"))) {
    errors.push("[US] Affiliate URL requires a matching ASIN.");
  }

  let priceAmountUs: number | null = null;
  if (input.priceUs.trim() && (!partial || isTouched("priceUs"))) {
    const parsed = Number(input.priceUs);
    if (!Number.isFinite(parsed) || parsed < 0) errors.push("[US] Price must be a number.");
    else priceAmountUs = parsed;
  } else if (input.priceUs.trim()) {
    const parsed = Number(input.priceUs);
    if (Number.isFinite(parsed) && parsed >= 0) priceAmountUs = parsed;
  }

  if (errors.length) return { errors };

  return {
    errors,
    value: {
      asinUs: asinUs || null,
      amazonUsUrl: amazonUsUrl || null,
      affiliateUrlUs: affiliateUrlUs || null,
      priceAmountUs,
      availabilityUs: input.availabilityUs.trim() || null,
      retailerUrlUs: input.retailerUrlUs.trim() || null,
      sourceNoteUs: input.sourceNoteUs.trim() || null,
      lastVerifiedDateUs: input.lastVerifiedDateUs.trim() || null,
    },
  };
}