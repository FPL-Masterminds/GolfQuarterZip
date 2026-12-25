export type AcquisitionMarket = "UK" | "US" | "BOTH";
export type AcquisitionGender = "men" | "women" | "junior";
export type VerificationLevel = "verified" | "partially_verified" | "unverified";
export type DuplicateKind = "none" | "exact" | "uncertain";
export type CandidateStatus = "review" | "approved" | "rejected" | "merged" | "imported";
export type FeedNetwork = "awin" | "cj" | "impact" | "avelon" | "generic" | "manufacturer" | "research" | "amazon";
export type FeedFormat = "csv" | "xml" | "json" | "xlsx";

export interface FieldProvenance {
  field: string;
  sourceName: string;
  sourceUrl?: string;
  importedAt: string;
}

export interface NormalisedOffer {
  retailer: string;
  market: "UK" | "US";
  productUrl?: string;
  affiliateUrl?: string;
  retailerSku?: string;
  asin?: string;
  priceAmount?: number;
  currency?: string;
  availability?: string;
  sourceName: string;
  sourceUrl?: string;
}

export interface NormalisedImageRef {
  url: string;
  sourceName: string;
  licence: string;
  displayAllowed: boolean;
}

export interface NormalisedProduct {
  name: string;
  brandName: string;
  brandSlug: string;
  styleCode?: string;
  sku?: string;
  gtin?: string;
  gender?: AcquisitionGender;
  category?: string;
  description?: string;
  colour?: string;
  material?: string;
  sizeInfo?: string;
  offers: NormalisedOffer[];
  images: NormalisedImageRef[];
  amazonAsinUk?: string;
  amazonAsinUs?: string;
  sourceName: string;
  sourceUrl?: string;
  provenance: FieldProvenance[];
  raw: Record<string, string>;
}

export interface DiscoveryFilters {
  brands: string[];
  categories: string[];
  genders: AcquisitionGender[];
  markets: Array<"UK" | "US">;
}

export interface ConfidenceResult {
  score: number;
  completeness: number;
  verificationLevel: VerificationLevel;
  missing: string[];
}

export interface DuplicateMatch {
  kind: DuplicateKind;
  productId?: string;
  candidateId?: string;
  reason: string;
}

export const ACQUISITION_TEMPLATE_FIELDS = [
  "name",
  "brandName",
  "styleCode",
  "sku",
  "gtin",
  "gender",
  "category",
  "description",
  "colour",
  "material",
  "sizeInfo",
  "retailer",
  "market",
  "productUrl",
  "affiliateUrl",
  "price",
  "currency",
  "availability",
  "imageUrl",
  "imageLicence",
  "asinUk",
  "asinUs",
  "sourceName",
  "sourceUrl",
] as const;
