import type { Product } from "@/generated/prisma/client";
import type { ProductRecord } from "@/data/products";
import type { ProductInput } from "@/lib/admin/product-input";
import { validateProductInput } from "@/lib/admin/product-input";
import { asinFromAmazonUrl, normaliseAsin } from "@/lib/admin/amazon";
import { canonicalUsProductUrl } from "@/lib/admin/amazon-us";
/** CSV columns merged into ProductInput. `slug` is for matching only. */
export const IMPORT_CSV_FIELDS = [
  "slug",
  "name",
  "brandName",
  "asin",
  "amazonUkUrl",
  "affiliateUrl",
  "availabilityUk",
  "retailerUrlUk",
  "categories",
  "gender",
  "price",
  "priceCurrency",
  "asinUs",
  "amazonUsUrl",
  "affiliateUrlUs",
  "priceAmountUs",
  "availabilityUs",
  "retailerUrlUs",
  "lastVerifiedDateUs",
  "sourceNoteUs",
  "description",
  "imageUrl",
  "imageSource",
  "attributes",
  "sourceNote",
  "lastVerifiedDate",
  "fabricComposition",
  "warmthRating",
  "temperatureRange",
  "weatherProtection",
  "weightClass",
  "fitProfile",
  "sizeRun",
] as const;

export type ImportCsvField = (typeof IMPORT_CSV_FIELDS)[number];

const MERGE_FIELDS = IMPORT_CSV_FIELDS.filter((field) => field !== "slug");

const UK_COMMERCE_FIELDS = new Set<ImportCsvField>([
  "asin",
  "amazonUkUrl",
  "affiliateUrl",
  "availabilityUk",
  "retailerUrlUk",
  "price",
  "priceCurrency",
  "sourceNote",
  "lastVerifiedDate",
]);

const US_CSV_FIELDS = new Set<ImportCsvField>([
  "asinUs",
  "amazonUsUrl",
  "affiliateUrlUs",
  "priceAmountUs",
  "availabilityUs",
  "retailerUrlUs",
  "sourceNoteUs",
  "lastVerifiedDateUs",
]);

export function importFieldLabel(field: ImportCsvField): string {
  if (field === "priceAmountUs") return "[US] price";
  if (US_CSV_FIELDS.has(field)) return `[US] ${field}`;
  if (UK_COMMERCE_FIELDS.has(field)) return `[UK] ${field}`;
  return field;
}

export function isCsvCellBlank(value: string): boolean {
  return value.trim() === "";
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

function emptyProductInputPartial(): Omit<ProductInput, never> {
  return {
    name: "",
    brandName: "",
    asin: "",
    amazonUkUrl: "",
    affiliateUrl: "",
    availabilityUk: "",
    retailerUrlUk: "",
    categories: [],
    gender: "",
    price: "",
    priceCurrency: "",
    asinUs: "",
    amazonUsUrl: "",
    affiliateUrlUs: "",
    priceUs: "",
    availabilityUs: "",
    retailerUrlUs: "",
    sourceNoteUs: "",
    lastVerifiedDateUs: "",
    description: "",
    shortSummaryUk: "",
    shortSummaryUs: "",
    bestForUk: "",
    bestForUs: "",
    editorialAssessmentUk: "",
    editorialAssessmentUs: "",
    imageUrl: "",
    imageSource: "",
    attributes: "",
    sourceNote: "",
    lastVerifiedDate: "",
    status: "candidate",
    fabricComposition: "",
    warmthRating: "",
    temperatureRange: "",
    weatherProtection: "",
    weightClass: "",
    fitProfile: "",
    sizeRun: "",
  };
}

/** Maps a database row to the admin input shape (full baseline for partial merge). */
export function productToInput(product: Product): ProductInput {
  const record = product.record as unknown as ProductRecord;
  return {
    ...emptyProductInputPartial(),
    name: product.name,
    brandName: product.brandName,
    asin: product.asin ?? "",
    amazonUkUrl: product.amazonUkUrl ?? "",
    affiliateUrl: product.affiliateUrl ?? "",
    availabilityUk: product.availabilityUk ?? "",
    retailerUrlUk: product.retailerUrlUk ?? "",
    categories: [...product.categories],
    gender: product.gender,
    price: product.priceAmount?.toString() ?? "",
    priceCurrency: product.priceCurrency ?? "",
    asinUs: product.asinUs ?? "",
    amazonUsUrl: product.amazonUsUrl ?? "",
    affiliateUrlUs: product.affiliateUrlUs ?? "",
    priceUs: product.priceAmountUs?.toString() ?? "",
    availabilityUs: product.availabilityUs ?? "",
    retailerUrlUs: product.retailerUrlUs ?? "",
    sourceNoteUs: product.sourceNoteUs ?? "",
    lastVerifiedDateUs: product.lastVerifiedDateUs ?? "",
    description: product.description ?? "",
    shortSummaryUk: record.editorialByMarket?.uk?.shortSummary ?? "",
    shortSummaryUs: record.editorialByMarket?.us?.shortSummary ?? "",
    bestForUk: record.editorialByMarket?.uk?.bestFor ?? "",
    bestForUs: record.editorialByMarket?.us?.bestFor ?? "",
    editorialAssessmentUk: record.editorialByMarket?.uk?.editorialAssessment ?? "",
    editorialAssessmentUs: record.editorialByMarket?.us?.editorialAssessment ?? "",
    imageUrl: product.imageUrl ?? "",
    imageSource: product.imageSource ?? "illustration",
    attributes: record.manufacturerSpecs?.join("\n") ?? "",
    sourceNote: product.sourceNote ?? "",
    lastVerifiedDate: product.lastVerifiedDate ?? "",
    status: product.status,
    fabricComposition: record.fabricComposition ?? "",
    warmthRating: record.warmthRating?.toString() ?? "",
    temperatureRange: record.temperatureRange ?? "",
    weatherProtection: record.weatherProtection ?? "",
    weightClass: record.weightClass ?? "",
    fitProfile: record.fitProfile ?? "",
    sizeRun: record.sizeRun ?? "",
  };
}

export function parseCsvRowToPartial(
  headers: string[],
  row: string[],
  mapping: Record<string, string>,
): { csvSlug: string; partial: ProductInput; touched: Set<ImportCsvField> } {
  const partial = emptyProductInputPartial();
  const touched = new Set<ImportCsvField>();
  let csvSlug = "";

  for (const field of IMPORT_CSV_FIELDS) {
    const column = mapping[field];
    if (!column) continue;
    const columnIndex = headers.indexOf(column);
    if (columnIndex < 0) continue;
    const raw = row[columnIndex] ?? "";
    if (isCsvCellBlank(raw)) continue;

    if (field === "slug") {
      csvSlug = raw.trim();
      continue;
    }

    touched.add(field);
    if (field === "categories") {
      partial.categories = raw.split(/[|;]/).map((item) => item.trim()).filter(Boolean);
    } else if (field === "priceAmountUs") {
      partial.priceUs = raw;
    } else {
      partial[field] = raw;
    }
  }

  if (touched.has("asin") || touched.has("amazonUkUrl")) {
    if (!partial.asin && partial.amazonUkUrl) {
      partial.asin = asinFromAmazonUrl(partial.amazonUkUrl) ?? "";
    }
  }
  if (touched.has("asinUs") || touched.has("amazonUsUrl")) {
    if (!partial.asinUs && partial.amazonUsUrl) {
      partial.asinUs = asinFromAmazonUrl(partial.amazonUsUrl) ?? "";
    }
  }

  return { csvSlug, partial, touched };
}

export function mergePartialInput(
  baseline: ProductInput,
  partial: ProductInput,
  touched: ReadonlySet<ImportCsvField>,
): ProductInput {
  const merged = { ...baseline };
  for (const field of MERGE_FIELDS) {
    if (!touched.has(field)) continue;
    if (field === "categories") merged.categories = [...partial.categories];
    else if (field === "priceAmountUs") merged.priceUs = partial.priceUs;
    else merged[field as keyof ProductInput] = partial[field as keyof ProductInput] as never;
  }
  return merged;
}

function displayValue(field: ImportCsvField, value: ProductInput[keyof ProductInput] | string): string {
  if (field === "categories") return (value as string[]).join("|");
  if (field === "priceAmountUs") return String((value as string) ?? "");
  return String(value ?? "");
}

export function diffImportFields(
  baseline: ProductInput,
  merged: ProductInput,
  touched: ReadonlySet<ImportCsvField>,
): {
  changed: { field: ImportCsvField; label: string; from: string; to: string }[];
  unchanged: ImportCsvField[];
} {
  const changed: { field: ImportCsvField; label: string; from: string; to: string }[] = [];
  const unchanged: ImportCsvField[] = [];
  for (const field of MERGE_FIELDS) {
    if (!touched.has(field)) {
      unchanged.push(field);
      continue;
    }
    const key =
      field === "priceAmountUs"
        ? "priceUs"
        : (field as keyof ProductInput);
    const from = displayValue(field, baseline[key] as never);
    const to = displayValue(field, merged[key] as never);
    if (from === to) unchanged.push(field);
    else changed.push({ field, label: importFieldLabel(field), from, to });
  }
  return { changed, unchanged };
}

export type ImportMatchMethod =
  | "slug"
  | "asin"
  | "amazonUkUrl"
  | "asinUs"
  | "amazonUsUrl"
  | "derivedSlug"
  | null;

export type ImportMatchResult =
  | { kind: "matched"; method: ImportMatchMethod; product: Product }
  | { kind: "unmatched" }
  | { kind: "conflict"; message: string };

export function resolveImportMatch(
  candidates: {
    slug?: Product | null;
    asin?: Product | null;
    amazonUkUrl?: Product | null;
    asinUs?: Product | null;
    amazonUsUrl?: Product | null;
    derivedSlug?: Product | null;
  },
): ImportMatchResult {
  const preferSlug = candidates.slug ?? null;
  if (preferSlug) {
    const others = [
      candidates.asin,
      candidates.amazonUkUrl,
      candidates.asinUs,
      candidates.amazonUsUrl,
      candidates.derivedSlug,
    ].filter((item): item is Product => Boolean(item) && item!.id !== preferSlug.id);
    if (others.length > 0) {
      return {
        kind: "conflict",
        message: `Slug matches ${preferSlug.slug}, but ASIN/URL/name also match a different product.`,
      };
    }
    return { kind: "matched", method: "slug", product: preferSlug };
  }
  if (candidates.asin) return { kind: "matched", method: "asin", product: candidates.asin };
  if (candidates.amazonUkUrl) return { kind: "matched", method: "amazonUkUrl", product: candidates.amazonUkUrl };
  if (candidates.asinUs) return { kind: "matched", method: "asinUs", product: candidates.asinUs };
  if (candidates.amazonUsUrl) return { kind: "matched", method: "amazonUsUrl", product: candidates.amazonUsUrl };
  if (candidates.derivedSlug) return { kind: "matched", method: "derivedSlug", product: candidates.derivedSlug };
  return { kind: "unmatched" };
}

export function derivedSlugFromRow(partial: ProductInput): string | null {
  const name = partial.name.trim();
  const brand = partial.brandName.trim();
  if (!name || !brand) return null;
  return slugify(`${brand}-${name}`);
}

export function validateImportRow(options: {
  merged: ProductInput;
  touched: ReadonlySet<ImportCsvField>;
  partialUpdate: boolean;
  publishingNew: boolean;
}) {
  const touchedForValidation = new Set<string>(options.touched);
  if (options.touched.has("priceAmountUs")) touchedForValidation.add("priceUs");
  return validateProductInput(options.merged, {
    partialUpdate: options.partialUpdate,
    touchedFields: touchedForValidation,
    publishing: options.publishingNew,
  });
}

export function asinFromRow(partial: ProductInput): string | null {
  const raw = partial.asin.trim();
  if (raw) return normaliseAsin(raw);
  if (partial.amazonUkUrl.trim()) return asinFromAmazonUrl(partial.amazonUkUrl);
  return null;
}

export function asinUsFromRow(partial: ProductInput): string | null {
  const raw = partial.asinUs.trim();
  if (raw) return normaliseAsin(raw);
  if (partial.amazonUsUrl.trim()) return asinFromAmazonUrl(partial.amazonUsUrl);
  return null;
}

export function amazonUsUrlFromRow(partial: ProductInput): string | null {
  const url = partial.amazonUsUrl.trim();
  if (url) return url;
  const asin = asinUsFromRow(partial);
  return asin ? canonicalUsProductUrl(asin) : null;
}