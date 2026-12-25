import { IMPORT_CSV_FIELDS } from "@/lib/admin/import-partial";
import type { AcquisitionCandidate, RetailerOffer } from "@/generated/prisma/client";

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function candidateToImportRow(
  candidate: AcquisitionCandidate & { offers: RetailerOffer[] },
): Record<(typeof IMPORT_CSV_FIELDS)[number], string> {
  const uk = candidate.offers.find((offer) => offer.market === "UK");
  const us = candidate.offers.find((offer) => offer.market === "US");
  const categories = [
    candidate.gender === "women" ? "womens" : candidate.gender === "junior" ? "junior" : "mens",
    candidate.category ?? "midlayers",
  ]
    .filter(Boolean)
    .join("|");
  return {
    slug: "",
    name: candidate.name,
    brandName: candidate.brandName,
    asin: candidate.amazonAsinUk ?? "",
    amazonUkUrl: candidate.amazonAsinUk ? `https://www.amazon.co.uk/dp/${candidate.amazonAsinUk}` : "",
    affiliateUrl: "",
    availabilityUk: uk?.availability ?? "",
    retailerUrlUk: uk?.productUrl ?? "",
    categories,
    gender: candidate.gender === "women" || candidate.gender === "junior" || candidate.gender === "men" ? candidate.gender : "",
    price: uk?.priceAmount != null ? String(uk.priceAmount) : "",
    priceCurrency: uk?.currency ?? "",
    asinUs: candidate.amazonAsinUs ?? "",
    amazonUsUrl: candidate.amazonAsinUs ? `https://www.amazon.com/dp/${candidate.amazonAsinUs}` : "",
    affiliateUrlUs: "",
    priceAmountUs: us?.priceAmount != null ? String(us.priceAmount) : "",
    availabilityUs: us?.availability ?? "",
    retailerUrlUs: us?.productUrl ?? "",
    lastVerifiedDateUs: "",
    sourceNoteUs: us ? `${candidate.sourceName} ${us.productUrl ?? ""}`.trim() : "",
    description: candidate.description ?? "",
    imageUrl: "",
    imageSource: "illustration",
    attributes: candidate.material ?? "",
    sourceNote: uk ? `${candidate.sourceName} ${uk.productUrl ?? ""}`.trim() : candidate.sourceName,
    lastVerifiedDate: "",
    fabricComposition: candidate.material ?? "",
    warmthRating: "",
    temperatureRange: "",
    weatherProtection: "",
    weightClass: "",
    fitProfile: "",
    sizeRun: "",
  };
}

export function candidatesToCsv(candidates: Array<AcquisitionCandidate & { offers: RetailerOffer[] }>): string {
  const header = IMPORT_CSV_FIELDS.join(",");
  const rows = candidates.map((candidate) => {
    const row = candidateToImportRow(candidate);
    return IMPORT_CSV_FIELDS.map((field) => csvEscape(row[field] ?? "")).join(",");
  });
  return [header, ...rows].join("\n");
}

export function acquisitionTemplateCsv(): string {
  return [
    "name,brandName,styleCode,sku,gtin,gender,category,description,colour,material,sizeInfo,retailer,market,productUrl,affiliateUrl,price,currency,availability,imageUrl,imageLicence,asinUk,asinUs,sourceName,sourceUrl",
    "Example Quarter-Zip,Example Brand,STYLE123,SKU123,1234567890123,men,midlayers,Manufacturer description,Navy,Known fabric only,S-XXL,Example Retailer,UK,https://example.com/product,,,GBP,,https://example.com/image.jpg,unconfirmed,,,Research file,https://example.com/product",
  ].join("\n");
}
