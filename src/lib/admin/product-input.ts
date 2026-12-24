import type { ProductRecord } from "@/data/products";
import { BRANDS } from "@/data/brands";
import {
  asinFromAmazonUrl,
  buildUkAffiliateUrl,
  canonicalUkProductUrl,
  isAsin,
  normaliseAsin,
  validateUkAffiliateUrl,
} from "@/lib/admin/amazon";
import { ADMIN_CATEGORIES, isPublicationStatus, type PublicationStatus } from "@/lib/admin/categories";

export interface ProductInput {
  name: string;
  brandName: string;
  asin: string;
  amazonUkUrl: string;
  affiliateUrl: string;
  categories: string[];
  gender: string;
  price: string;
  priceCurrency: string;
  description: string;
  imageUrl: string;
  imageSource: string;
  attributes: string;
  sourceNote: string;
  lastVerifiedDate: string;
  status: string;
  fabricComposition: string;
  warmthRating: string;
  temperatureRange: string;
  weatherProtection: string;
  weightClass: string;
  fitProfile: string;
  sizeRun: string;
}

export interface ValidatedProduct {
  name: string;
  brandSlug: string;
  brandName: string;
  asin: string | null;
  amazonUkUrl: string | null;
  affiliateUrl: string | null;
  categories: string[];
  gender: "men" | "women";
  priceAmount: number | null;
  priceCurrency: "USD" | "GBP" | null;
  description: string | null;
  imageUrl: string | null;
  imageSource: string | null;
  attributes: string | null;
  sourceNote: string | null;
  lastVerifiedDate: string | null;
  status: PublicationStatus;
  slug: string;
  fabricComposition: string | null;
  warmthRating: 1 | 2 | 3 | 4 | 5 | null;
  temperatureRange: string | null;
  weatherProtection: ProductRecord["weatherProtection"] | null;
  weightClass: ProductRecord["weightClass"] | null;
  fitProfile: string | null;
  sizeRun: string | null;
}

const ALLOWED_IMAGE_SOURCES = new Set([
  "illustration",
  "manufacturer",
  "licensed",
  "amazon-api",
  "existing",
]);

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

function brandSlugFor(brandName: string): string {
  const match = BRANDS.find((brand) => brand.name.toLowerCase() === brandName.trim().toLowerCase());
  return match?.slug ?? "";
}

export function validateProductInput(input: ProductInput, options?: { publishing?: boolean }): {
  errors: string[];
  value?: ValidatedProduct;
} {
  const errors: string[] = [];
  const name = input.name.trim();
  const brandName = input.brandName.trim();
  if (!name) errors.push("Product name is required.");
  if (!brandName) errors.push("Brand is required.");

  let asin = input.asin.trim() ? normaliseAsin(input.asin) : "";
  const pasted = input.amazonUkUrl.trim() || input.asin.trim();
  if (!asin && pasted) asin = asinFromAmazonUrl(pasted) ?? "";
  if (asin && !isAsin(asin)) errors.push("ASIN must be 10 letters or numbers.");

  let amazonUkUrl = input.amazonUkUrl.trim();
  if (amazonUkUrl) {
    const fromUrl = asinFromAmazonUrl(amazonUkUrl);
    if (!fromUrl) errors.push("Amazon URL must be a product address containing an ASIN.");
    else if (asin && fromUrl !== asin) errors.push("Amazon URL and ASIN do not match.");
    else asin = fromUrl;
    try {
      const host = new URL(amazonUkUrl).hostname.replace(/^www\./, "");
      if (host !== "amazon.co.uk") errors.push("Amazon product URL must be on amazon.co.uk.");
    } catch {
      errors.push("Amazon product URL is not a valid web address.");
    }
  } else if (asin) {
    amazonUkUrl = canonicalUkProductUrl(asin);
  }

  let affiliateUrl = input.affiliateUrl.trim();
  if (!affiliateUrl && asin) affiliateUrl = buildUkAffiliateUrl(asin);
  if (affiliateUrl && asin) {
    const problem = validateUkAffiliateUrl(affiliateUrl, asin);
    if (problem) errors.push(problem);
  } else if (affiliateUrl && !asin) {
    errors.push("An affiliate URL needs a matching ASIN.");
  }

  const categories = input.categories.filter((category) =>
    ADMIN_CATEGORIES.some((item) => item.id === category),
  );
  if (categories.length === 0) errors.push("Choose at least one category.");

  const gender = input.gender === "women" ? "women" : input.gender === "men" ? "men" : null;
  if (!gender) errors.push("Gender must be men or women.");

  let priceAmount: number | null = null;
  if (input.price.trim()) {
    const parsed = Number(input.price);
    if (!Number.isFinite(parsed) || parsed < 0) errors.push("Price must be a number.");
    else priceAmount = parsed;
  }
  const priceCurrency =
    input.priceCurrency === "GBP" || input.priceCurrency === "USD" ? input.priceCurrency : null;
  if (priceAmount !== null && !priceCurrency) errors.push("Choose pounds or dollars for the price.");

  const imageSource = input.imageSource.trim();
  if (imageSource && !ALLOWED_IMAGE_SOURCES.has(imageSource)) {
    errors.push("Image source is not one of the allowed sources.");
  }
  if (input.imageUrl.trim() && imageSource === "amazon-api") {
    errors.push("Amazon API images cannot be stored permanently. Leave the image blank until the API is connected.");
  }
  if (input.imageUrl.trim()) {
    try {
      const image = new URL(input.imageUrl.trim());
      if (image.protocol !== "https:") errors.push("Image address must start with https.");
    } catch {
      errors.push("Image address is not a valid web address.");
    }
  }

  const status = input.status.trim() || "candidate";
  if (!isPublicationStatus(status)) errors.push("Publication status is not valid.");

  const warmth = input.warmthRating.trim() ? Number(input.warmthRating) : null;
  if (input.warmthRating.trim() && ![1, 2, 3, 4, 5].includes(warmth ?? 0)) {
    errors.push("Warmth must be a whole number from 1 to 5.");
  }
  const weightClass = ["Lightweight", "Midweight", "Thermal / Cold Weather", "Waterproof Shell"].includes(input.weightClass)
    ? (input.weightClass as ProductRecord["weightClass"])
    : null;
  if (input.weightClass.trim() && !weightClass) errors.push("Weight class is not one of the catalogue values.");
  const weatherProtection = [
    "Breathable Knit",
    "UPF 50+ Sun",
    "Water-Repellent (DWR)",
    "Wind & Water Resistant",
    "15,000mm Waterproof",
  ].includes(input.weatherProtection)
    ? (input.weatherProtection as ProductRecord["weatherProtection"])
    : null;
  if (input.weatherProtection.trim() && !weatherProtection) {
    errors.push("Weather protection is not one of the catalogue values.");
  }

  if (options?.publishing || status === "published") {
    if (!asin) errors.push("A published product needs an ASIN.");
    if (!affiliateUrl) errors.push("A published product needs an affiliate URL.");
    if (!input.sourceNote.trim()) errors.push("Record where the product information came from.");
    if (!input.lastVerifiedDate.trim()) errors.push("A published product needs a verification date.");
    if (priceAmount === null) errors.push("A published product needs a verified price. Leave it unpublished if the price is unknown.");
    if (!input.fabricComposition.trim()) errors.push("A published product needs a verified fabric composition.");
    if (warmth === null) errors.push("A published product needs a verified warmth rating.");
    if (!input.temperatureRange.trim()) errors.push("A published product needs a verified temperature range.");
    if (!weightClass) errors.push("A published product needs a weight class.");
    if (!weatherProtection) errors.push("A published product needs weather protection.");
  }

  if (errors.length > 0 || !gender || !isPublicationStatus(status)) return { errors };

  return {
    errors,
    value: {
      name,
      brandSlug: brandSlugFor(brandName),
      brandName,
      asin: asin || null,
      amazonUkUrl: amazonUkUrl || null,
      affiliateUrl: affiliateUrl || null,
      categories,
      gender,
      priceAmount,
      priceCurrency,
      description: input.description.trim() || null,
      imageUrl: input.imageUrl.trim() || null,
      imageSource: imageSource || (input.imageUrl.trim() ? null : "illustration"),
      attributes: input.attributes.trim() || null,
      sourceNote: input.sourceNote.trim() || null,
      lastVerifiedDate: input.lastVerifiedDate.trim() || null,
      status,
      slug: slugify(`${brandName}-${name}`),
      fabricComposition: input.fabricComposition.trim() || null,
      warmthRating: warmth === 1 || warmth === 2 || warmth === 3 || warmth === 4 || warmth === 5 ? warmth : null,
      temperatureRange: input.temperatureRange.trim() || null,
      weatherProtection,
      weightClass,
      fitProfile: input.fitProfile.trim() || null,
      sizeRun: input.sizeRun.trim() || null,
    },
  };
}

/** Builds the public record from verified admin fields. Blank optional facts stay blank. */
export function toPublicRecord(id: string, value: ValidatedProduct, existing?: ProductRecord): ProductRecord {
  const price = value.priceAmount ?? existing?.msrpUsd ?? 0;
  const currency = value.priceCurrency ?? existing?.priceCurrency ?? "USD";
  const symbol = currency === "GBP" ? "£" : "$";
  return {
    id,
    slug: existing?.slug ?? value.slug,
    brandSlug: value.brandSlug || existing?.brandSlug || "",
    brandName: value.brandName,
    name: value.name,
    styleCode: existing?.styleCode,
    gender: value.gender,
    weightClass: value.weightClass ?? existing?.weightClass ?? "Midweight",
    warmthRating: value.warmthRating ?? existing?.warmthRating ?? 3,
    temperatureRange: value.temperatureRange ?? existing?.temperatureRange ?? "",
    weatherProtection: value.weatherProtection ?? existing?.weatherProtection ?? "Breathable Knit",
    msrpUsd: price,
    msrpLabel: `${symbol}${price}`,
    priceCurrency: currency,
    priceTier: existing?.priceTier ?? (value.categories.includes("premium") ? "Premium" : value.categories.includes("affordable") ? "Budget" : "Mid-Tier"),
    fabricComposition: value.fabricComposition ?? existing?.fabricComposition ?? "",
    fitProfile: value.fitProfile ?? existing?.fitProfile ?? "",
    sizeRun: value.sizeRun ?? existing?.sizeRun ?? "",
    careInstructions: existing?.careInstructions ?? "",
    colorways: existing?.colorways?.length ? existing.colorways : [{ name: "Unspecified", hex: "#5C6570" }],
    garmentVisual: existing?.garmentVisual ?? {
      silhouette: value.gender === "women" ? "womens-athletic" : "classic",
      weave: "smooth-knit",
      zipStyle: "exposed-metal",
    },
    authorizedImageUrl:
      value.imageUrl && value.imageSource !== "amazon-api" ? value.imageUrl : existing?.authorizedImageUrl,
    editorialDistinction: existing?.editorialDistinction,
    bestFor: existing?.bestFor ?? "",
    shortSummary: value.description ?? existing?.shortSummary ?? "",
    manufacturerSpecs: value.attributes
      ? value.attributes.split("\n").map((line) => line.trim()).filter(Boolean)
      : existing?.manufacturerSpecs ?? [],
    buyerObservations: existing?.buyerObservations ?? [],
    editorialAssessment: existing?.editorialAssessment ?? "",
    pros: existing?.pros ?? [],
    cons: existing?.cons ?? [],
    categories: value.categories,
    featured: existing?.featured ?? false,
    lastVerifiedDate: value.lastVerifiedDate ?? existing?.lastVerifiedDate ?? "",
    affiliateLinks: {
      direct: existing?.affiliateLinks.direct ?? {
        merchant: "amazon",
        url: value.affiliateUrl ?? value.amazonUkUrl ?? "",
      },
      amazon: {
        asin: value.asin ?? existing?.affiliateLinks.amazon.asin,
        searchQuery: existing?.affiliateLinks.amazon.searchQuery ?? `${value.brandName} ${value.name}`,
        market: value.affiliateUrl ? "UK" : existing?.affiliateLinks.amazon.market,
        affiliateUrl: value.affiliateUrl ?? existing?.affiliateLinks.amazon.affiliateUrl,
      },
      retailer: existing?.affiliateLinks.retailer,
    },
    alternativeSlugs: existing?.alternativeSlugs ?? [],
  };
}
