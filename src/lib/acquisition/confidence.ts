import { classifyProduct } from "@/lib/acquisition/classify";
import { isGtinLike, isPlaceholderStyle } from "@/lib/acquisition/identity";
import type { ConfidenceResult, NormalisedProduct } from "@/lib/acquisition/types";

export type ConfidenceBand = "high" | "good" | "review" | "reject";

export function confidenceBand(score: number): ConfidenceBand {
  if (score >= 90) return "high";
  if (score >= 75) return "good";
  if (score >= 50) return "review";
  return "reject";
}

function officialSource(product: NormalisedProduct): boolean {
  const haystack = `${product.sourceName} ${product.sourceUrl ?? ""} ${product.offers.map((offer) => offer.productUrl ?? "").join(" ")}`.toLowerCase();
  return /manufacturer|shopify|adidas\.com|callawayapparel|footjoy|galvingreen|jlindeberg|pumagolf|zerorestriction|travismathew|underarmour|petermillar|macade|nike\.com/.test(
    haystack,
  );
}

function validUrl(value: string | undefined): boolean {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function scoreProduct(
  product: NormalisedProduct,
  extras?: { duplicateResolved?: boolean; classification?: ReturnType<typeof classifyProduct> },
): ConfidenceResult {
  const classification = extras?.classification ?? classifyProduct(product);
  const sourceUrl = product.sourceUrl ?? product.offers.find((offer) => offer.productUrl)?.productUrl;
  const checks: Array<[string, number, boolean]> = [
    ["manufacturerSource", 15, officialSource(product)],
    ["styleCode", 15, Boolean(product.styleCode) && !isGtinLike(product.styleCode) && !isPlaceholderStyle(product.styleCode)],
    ["description", 10, Boolean(product.description && product.description.trim().length >= 40)],
    ["classification", 20, classification.catalogueClass === "A"],
    ["gender", 10, Boolean(product.gender)],
    ["specifications", 10, Boolean(product.material || (product.description && product.description.length >= 80))],
    ["duplicateConfidence", 10, extras?.duplicateResolved !== false],
    ["sourceUrl", 10, validUrl(sourceUrl)],
  ];
  const score = checks.reduce((total, [, weight, ok]) => total + (ok ? weight : 0), 0);
  const missing = checks.filter(([, , ok]) => !ok).map(([field]) => field);
  const completeness = Math.round(
    (["brand", "name", "styleCode", "gender", "description", "sourceUrl"] as const).filter((field) => {
      if (field === "brand") return Boolean(product.brandName);
      if (field === "name") return Boolean(product.name);
      if (field === "styleCode") return Boolean(product.styleCode);
      if (field === "gender") return Boolean(product.gender);
      if (field === "description") return Boolean(product.description);
      return validUrl(sourceUrl);
    }).length / 6 * 100,
  );

  let verificationLevel: ConfidenceResult["verificationLevel"] = "unverified";
  if (product.brandName && product.name && validUrl(sourceUrl) && (product.styleCode || product.description)) {
    verificationLevel = missing.length <= 2 ? "verified" : "partially_verified";
  } else if (product.brandName && product.name && validUrl(sourceUrl)) {
    verificationLevel = "partially_verified";
  }

  if (classification.catalogueClass === "D") {
    return { score: Math.min(score, 49), completeness, verificationLevel, missing };
  }

  return { score, completeness, verificationLevel, missing };
}
