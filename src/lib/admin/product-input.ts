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
import { validateUsCommerce, type ValidatedUsCommerce } from "@/lib/admin/product-input-us";

export interface ProductInput {
  name: string;
  brandName: string;
  asin: string;
  amazonUkUrl: string;
  affiliateUrl: string;
  availabilityUk: string;
  retailerUrlUk: string;
  categories: string[];
  gender: string;
  price: string;
  priceCurrency: string;
  asinUs: string;
  amazonUsUrl: string;
  affiliateUrlUs: string;
  priceUs: string;
  availabilityUs: string;
  retailerUrlUs: string;
  sourceNoteUs: string;
  lastVerifiedDateUs: string;
  description: string;
  shortSummaryUk: string;
  shortSummaryUs: string;
  bestForUk: string;
  bestForUs: string;
  editorialAssessmentUk: string;
  editorialAssessmentUs: string;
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
  gender: "men" | "women" | "junior";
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
  availabilityUk: string | null;
  retailerUrlUk: string | null;
  usCommerce: ValidatedUsCommerce;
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
  if (match?.slug) return match.slug;
  return brandName
    .trim()
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function validateProductInput(
  input: ProductInput,
  options?: { publishing?: boolean; partialUpdate?: boolean; touchedFields?: ReadonlySet<string> },
): {
  errors: string[];
  value?: ValidatedProduct;
} {
  const errors: string[] = [];
  const partial = Boolean(options?.partialUpdate);
  const touched = options?.touchedFields;
  const isTouched = (field: string) => !partial || !touched || touched.has(field);

  const name = input.name.trim();
  const brandName = input.brandName.trim();
  if (!partial || isTouched("name")) {
    if (!name) errors.push("Product name is required.");
  }
  if (!partial || isTouched("brandName")) {
    if (!brandName) errors.push("Brand is required.");
  }

  const asinTouched = isTouched("asin") || isTouched("amazonUkUrl");
  let asin = input.asin.trim() ? normaliseAsin(input.asin) : "";
  const pasted = input.amazonUkUrl.trim() || input.asin.trim();
  if (!asin && pasted && (!partial || asinTouched)) asin = asinFromAmazonUrl(pasted) ?? "";
  if (asin && !isAsin(asin) && (!partial || asinTouched)) errors.push("[UK] ASIN must be 10 letters or numbers.");

  let amazonUkUrl = input.amazonUkUrl.trim();
  if (amazonUkUrl && (!partial || isTouched("amazonUkUrl") || isTouched("asin"))) {
    const fromUrl = asinFromAmazonUrl(amazonUkUrl);
    if (!fromUrl) errors.push("[UK] Amazon URL must be a product address containing an ASIN.");
    else if (asin && fromUrl !== asin) errors.push("[UK] Amazon URL and ASIN do not match.");
    else asin = fromUrl;
    try {
      const host = new URL(amazonUkUrl).hostname.replace(/^www\./, "");
      if (host !== "amazon.co.uk") errors.push("[UK] Amazon product URL must be on amazon.co.uk.");
    } catch {
      errors.push("[UK] Amazon product URL is not a valid web address.");
    }
  } else if (asin && (!partial || asinTouched)) {
    amazonUkUrl = canonicalUkProductUrl(asin);
  }

  let affiliateUrl = input.affiliateUrl.trim();
  if (!affiliateUrl && asin && (!partial || isTouched("affiliateUrl") || isTouched("asin") || isTouched("amazonUkUrl"))) {
    affiliateUrl = buildUkAffiliateUrl(asin);
  }
  if (
    affiliateUrl &&
    asin &&
    (!partial || isTouched("affiliateUrl") || isTouched("asin") || isTouched("amazonUkUrl"))
  ) {
    const problem = validateUkAffiliateUrl(affiliateUrl, asin);
    if (problem) errors.push(`[UK] ${problem}`);
  } else if (affiliateUrl && !asin && (!partial || isTouched("affiliateUrl"))) {
    errors.push("[UK] An affiliate URL needs a matching ASIN.");
  }

  const usChecked = validateUsCommerce(input, { partial, touched });
  errors.push(...usChecked.errors);

  const categories = input.categories.filter((category) =>
    ADMIN_CATEGORIES.some((item) => item.id === category),
  );
  if ((!partial || isTouched("categories")) && categories.length === 0) {
    errors.push("Choose at least one category.");
  }

  const gender =
    input.gender === "women" ? "women" : input.gender === "men" ? "men" : input.gender === "junior" ? "junior" : null;
  if (!partial || isTouched("gender")) {
    if (!gender) errors.push("Gender must be men, women, or junior.");
  }

  let priceAmount: number | null = null;
  if (input.price.trim() && (!partial || isTouched("price"))) {
    const parsed = Number(input.price);
    if (!Number.isFinite(parsed) || parsed < 0) errors.push("Price must be a number.");
    else priceAmount = parsed;
  } else if (input.price.trim()) {
    const parsed = Number(input.price);
    if (Number.isFinite(parsed) && parsed >= 0) priceAmount = parsed;
  }
  const priceCurrency =
    input.priceCurrency === "GBP" || input.priceCurrency === "USD" ? input.priceCurrency : null;
  if (priceAmount !== null && !priceCurrency && (!partial || isTouched("price") || isTouched("priceCurrency"))) {
    errors.push("Choose pounds or dollars for the price.");
  }

  const imageSource = input.imageSource.trim();
  const imageTouched = isTouched("imageUrl") || isTouched("imageSource");
  if (imageSource && !ALLOWED_IMAGE_SOURCES.has(imageSource) && (!partial || imageTouched)) {
    errors.push("Image source is not one of the allowed sources.");
  }
  if (input.imageUrl.trim() && imageSource === "amazon-api" && (!partial || imageTouched)) {
    errors.push("Amazon API images cannot be stored permanently. Leave the image blank until the API is connected.");
  }
  if (input.imageUrl.trim() && (!partial || isTouched("imageUrl"))) {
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
  if (input.warmthRating.trim() && ![1, 2, 3, 4, 5].includes(warmth ?? 0) && (!partial || isTouched("warmthRating"))) {
    errors.push("Warmth must be a whole number from 1 to 5.");
  }
  const weightClass = ["Lightweight", "Midweight", "Thermal / Cold Weather", "Waterproof Shell"].includes(input.weightClass)
    ? (input.weightClass as ProductRecord["weightClass"])
    : null;
  if (input.weightClass.trim() && !weightClass && (!partial || isTouched("weightClass"))) {
    errors.push("Weight class is not one of the catalogue values.");
  }
  const weatherProtection = [
    "Breathable Knit",
    "UPF 50+ Sun",
    "Water-Repellent (DWR)",
    "Wind & Water Resistant",
    "15,000mm Waterproof",
  ].includes(input.weatherProtection)
    ? (input.weatherProtection as ProductRecord["weatherProtection"])
    : null;
  if (input.weatherProtection.trim() && !weatherProtection && (!partial || isTouched("weatherProtection"))) {
    errors.push("Weather protection is not one of the catalogue values.");
  }

  const requirePublication = (options?.publishing || status === "published") && !partial;
  const hasUkCommerce =
    Boolean(asin && affiliateUrl && priceAmount != null && priceCurrency) &&
    Boolean(input.sourceNote.trim() && input.lastVerifiedDate.trim());
  const hasUsCommerce =
    Boolean(
      usChecked.value?.asinUs &&
        usChecked.value?.affiliateUrlUs &&
        usChecked.value?.priceAmountUs != null &&
        input.sourceNoteUs.trim() &&
        input.lastVerifiedDateUs.trim(),
    );
  if (requirePublication) {
    if (!asin && !usChecked.value?.asinUs) errors.push("A published product needs at least one market ASIN.");
    if (!affiliateUrl && !usChecked.value?.affiliateUrlUs) {
      errors.push("A published product needs at least one affiliate URL.");
    }
    if (!hasUkCommerce && !hasUsCommerce) {
      errors.push(
        "A published product needs verified commerce in at least one market (ASIN, affiliate, price, verification date, and source note for that market).",
      );
    }
    if (asin && affiliateUrl && priceAmount != null && priceCurrency) {
      if (!input.sourceNote.trim()) errors.push("[UK] Record where the UK product information came from.");
      if (!input.lastVerifiedDate.trim()) errors.push("[UK] A published UK price needs a verification date.");
    }
    if (usChecked.value?.asinUs && usChecked.value?.affiliateUrlUs && usChecked.value.priceAmountUs != null) {
      if (!input.sourceNoteUs.trim()) errors.push("[US] Record where the US product information came from.");
      if (!input.lastVerifiedDateUs.trim()) errors.push("[US] A published US price needs a verification date.");
    }
    if (!input.fabricComposition.trim()) errors.push("A published product needs a verified fabric composition.");
    if (warmth === null) errors.push("A published product needs a verified warmth rating.");
    if (!input.temperatureRange.trim()) errors.push("A published product needs a verified temperature range.");
    if (!weightClass) errors.push("A published product needs a weight class.");
    if (!weatherProtection) errors.push("A published product needs weather protection.");
  }

  const resolvedGender =
    gender ??
    (partial && input.gender === "women"
      ? "women"
      : partial && input.gender === "men"
        ? "men"
        : partial && input.gender === "junior"
          ? "junior"
          : null);
  if (errors.length > 0 || !resolvedGender || !isPublicationStatus(status)) return { errors };

  const resolvedCategories =
    categories.length > 0
      ? categories
      : input.categories.filter((category) => ADMIN_CATEGORIES.some((item) => item.id === category));

  if (!partial && resolvedCategories.length === 0) return { errors };
  if (partial && resolvedCategories.length === 0) return { errors: [...errors, "Choose at least one category."] };

  let resolvedPrice = priceAmount;
  if (resolvedPrice === null && partial && input.price.trim()) {
    const parsed = Number(input.price);
    if (Number.isFinite(parsed) && parsed >= 0) resolvedPrice = parsed;
  }
  let resolvedCurrency: "USD" | "GBP" | null = priceCurrency;
  if (!resolvedCurrency && partial && (input.priceCurrency === "GBP" || input.priceCurrency === "USD")) {
    resolvedCurrency = input.priceCurrency;
  }

  let resolvedWarmth = warmth;
  if (resolvedWarmth === null && partial && input.warmthRating.trim()) {
    const parsed = Number(input.warmthRating);
    if ([1, 2, 3, 4, 5].includes(parsed)) resolvedWarmth = parsed as 1 | 2 | 3 | 4 | 5;
  }
  let resolvedWeight = weightClass;
  if (!resolvedWeight && partial && input.weightClass.trim()) {
    resolvedWeight = ["Lightweight", "Midweight", "Thermal / Cold Weather", "Waterproof Shell"].includes(
      input.weightClass,
    )
      ? (input.weightClass as ProductRecord["weightClass"])
      : null;
  }
  let resolvedWeather = weatherProtection;
  if (!resolvedWeather && partial && input.weatherProtection.trim()) {
    resolvedWeather = [
      "Breathable Knit",
      "UPF 50+ Sun",
      "Water-Repellent (DWR)",
      "Wind & Water Resistant",
      "15,000mm Waterproof",
    ].includes(input.weatherProtection)
      ? (input.weatherProtection as ProductRecord["weatherProtection"])
      : null;
  }

  const resolvedImageSource = imageTouched
    ? imageSource || (input.imageUrl.trim() ? null : "illustration")
    : input.imageSource.trim() || (input.imageUrl.trim() ? null : "illustration");

  let resolvedAsin = asin || null;
  if (!resolvedAsin && partial && input.asin.trim()) resolvedAsin = normaliseAsin(input.asin);
  let resolvedAmazonUrl = amazonUkUrl || null;
  if (!resolvedAmazonUrl && partial && input.amazonUkUrl.trim()) resolvedAmazonUrl = input.amazonUkUrl.trim();
  let resolvedAffiliate = affiliateUrl || null;
  if (!resolvedAffiliate && partial && input.affiliateUrl.trim()) resolvedAffiliate = input.affiliateUrl.trim();

  return {
    errors,
    value: {
      name,
      brandSlug: brandSlugFor(brandName),
      brandName,
      asin: resolvedAsin,
      amazonUkUrl: resolvedAmazonUrl,
      affiliateUrl: resolvedAffiliate,
      categories: resolvedCategories,
      gender: resolvedGender,
      priceAmount: resolvedPrice,
      priceCurrency: resolvedCurrency,
      description: input.description.trim() || null,
      imageUrl: input.imageUrl.trim() || null,
      imageSource: resolvedImageSource,
      attributes: input.attributes.trim() || null,
      sourceNote: input.sourceNote.trim() || null,
      lastVerifiedDate: input.lastVerifiedDate.trim() || null,
      status,
      slug: slugify(`${brandName}-${name}`),
      fabricComposition: input.fabricComposition.trim() || null,
      warmthRating:
        resolvedWarmth === 1 ||
        resolvedWarmth === 2 ||
        resolvedWarmth === 3 ||
        resolvedWarmth === 4 ||
        resolvedWarmth === 5
          ? resolvedWarmth
          : null,
      temperatureRange: input.temperatureRange.trim() || null,
      weatherProtection: resolvedWeather,
      weightClass: resolvedWeight,
      fitProfile: input.fitProfile.trim() || null,
      sizeRun: input.sizeRun.trim() || null,
      availabilityUk: input.availabilityUk.trim() || null,
      retailerUrlUk: input.retailerUrlUk.trim() || null,
      usCommerce:
        usChecked.value ?? {
          asinUs: null,
          amazonUsUrl: null,
          affiliateUrlUs: null,
          priceAmountUs: null,
          availabilityUs: null,
          retailerUrlUs: null,
          sourceNoteUs: null,
          lastVerifiedDateUs: null,
        },
    },
  };
}

export function buildEditorialByMarket(
  input: Pick<
    ProductInput,
    | "shortSummaryUk"
    | "shortSummaryUs"
    | "bestForUk"
    | "bestForUs"
    | "editorialAssessmentUk"
    | "editorialAssessmentUs"
  >,
  existing?: ProductRecord,
): ProductRecord["editorialByMarket"] {
  const uk = { ...existing?.editorialByMarket?.uk };
  const us = { ...existing?.editorialByMarket?.us };
  if (input.shortSummaryUk.trim()) uk.shortSummary = input.shortSummaryUk.trim();
  if (input.bestForUk.trim()) uk.bestFor = input.bestForUk.trim();
  if (input.editorialAssessmentUk.trim()) uk.editorialAssessment = input.editorialAssessmentUk.trim();
  if (input.shortSummaryUs.trim()) us.shortSummary = input.shortSummaryUs.trim();
  if (input.bestForUs.trim()) us.bestFor = input.bestForUs.trim();
  if (input.editorialAssessmentUs.trim()) us.editorialAssessment = input.editorialAssessmentUs.trim();
  const result: NonNullable<ProductRecord["editorialByMarket"]> = {};
  if (Object.keys(uk).length) result.uk = uk;
  if (Object.keys(us).length) result.us = us;
  if (!Object.keys(result).length) return existing?.editorialByMarket;
  return { ...existing?.editorialByMarket, ...result };
}

/** Builds the public record from verified admin fields. Blank optional facts stay blank. */
export function toPublicRecord(
  id: string,
  value: ValidatedProduct,
  existing?: ProductRecord,
  editorialInput?: Pick<
    ProductInput,
    | "shortSummaryUk"
    | "shortSummaryUs"
    | "bestForUk"
    | "bestForUs"
    | "editorialAssessmentUk"
    | "editorialAssessmentUs"
  >,
): ProductRecord {
  const ukGbpUpdate = value.priceCurrency === "GBP" && value.priceAmount != null;
  const referenceMsrpUsd =
    existing?.referenceMsrpUsd ??
    (ukGbpUpdate && existing?.msrpUsd != null && existing.msrpUsd !== value.priceAmount
      ? existing.msrpUsd
      : value.priceCurrency === "USD" && value.priceAmount != null
        ? value.priceAmount
        : existing?.msrpUsd ?? 0);
  const recordMsrpUsd =
    ukGbpUpdate
      ? referenceMsrpUsd
      : value.priceCurrency === "USD" && value.priceAmount != null
        ? value.priceAmount
        : referenceMsrpUsd;
  const editorialByMarket = editorialInput
    ? buildEditorialByMarket(editorialInput, existing)
    : existing?.editorialByMarket;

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
    msrpUsd: recordMsrpUsd,
    referenceMsrpUsd,
    msrpLabel: `$${recordMsrpUsd} MSRP`,
    priceCurrency: "USD",
    editorialByMarket,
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
