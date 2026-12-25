import { readFile } from "node:fs/promises";
import path from "node:path";
import { PRODUCTS } from "@/data/products";
import { ingestNormalisedProducts } from "@/lib/acquisition/ingest";
import { recordAcquisitionImport } from "@/lib/acquisition/history";
import { buildNormalisedProduct } from "@/lib/acquisition/normalise";
import { parseCsvTable } from "@/lib/acquisition/parsers";
import { mapTableToProducts } from "@/lib/acquisition/adapters";
import type { DiscoveryFilters, NormalisedProduct } from "@/lib/acquisition/types";

const ALL_FILTERS: DiscoveryFilters = { brands: [], categories: [], genders: [], markets: [] };

export function productsFromExistingCatalogue(): NormalisedProduct[] {
  return PRODUCTS.map((product) => {
    const built = buildNormalisedProduct({
      fields: {
        name: product.name,
        brandName: product.brandName,
        styleCode: product.styleCode,
        gender: product.gender,
        category: product.categories.includes("winter")
          ? "winter"
          : product.categories.includes("lightweight")
            ? "lightweight"
            : "midlayers",
        description: product.shortSummary,
        material: product.fabricComposition,
        retailer: product.brandName,
        market: product.affiliateLinks.direct.url.includes(".co.uk") || product.affiliateLinks.direct.url.includes("/gb/")
          ? "UK"
          : "US",
        productUrl: product.affiliateLinks.direct.url,
        asinUk: product.affiliateLinks.amazon.market === "UK" ? product.affiliateLinks.amazon.asin : undefined,
        asinUs: product.affiliateLinks.amazon.market === "US" ? product.affiliateLinks.amazon.asin : undefined,
      },
      sourceName: "Existing GolfQuarterZip catalogue",
      sourceUrl: product.affiliateLinks.direct.url,
    });
    return built;
  }).filter((item): item is NormalisedProduct => Boolean(item));
}

function mapResearchRows(text: string, sourceName: string): NormalisedProduct[] {
  const table = parseCsvTable(text);
  return mapTableToProducts({
    table: {
      headers: table.headers,
      rows: table.rows.map((row) => ({
        ...row,
        name: row.name || row.product_name || "",
        brandName: row.brandName || row.brand || "",
        styleCode: row.styleCode || row.style_code || "",
        gender: row.gender || "",
        category: row.category || row.categories || "",
        productUrl: row.productUrl || row.uk_retailer_url || row.us_retailer_url || row.retailerUrlUk || "",
        retailer: row.retailer || row.uk_alternative_retailer || row.us_alternative_retailer || row.brandName || "",
        market: row.market || (row.uk_retailer_url ? "UK" : row.us_retailer_url ? "US" : ""),
        asinUk: row.asin && row.asin !== "none" ? row.asin : row.amazon_uk_asin && row.amazon_uk_asin !== "none" ? row.amazon_uk_asin : "",
        asinUs: row.asinUs && row.asinUs !== "none" ? row.asinUs : row.amazon_us_asin && row.amazon_us_asin !== "none" ? row.amazon_us_asin : "",
        description: row.description || row.notes || "",
      })),
    },
    network: "research",
    mapping: {},
    sourceName,
    filters: ALL_FILTERS,
  }).products;
}

export async function loadResearchCsvProducts(): Promise<NormalisedProduct[]> {
  const products: NormalisedProduct[] = [];
  try {
    const coverage = await readFile(
      path.join(/* turbopackIgnore: true */ process.cwd(), "research", "affiliate-programmes", "product-affiliate-coverage.csv"),
      "utf8",
    );
    products.push(...mapResearchRows(coverage, "product-affiliate-coverage.csv"));
  } catch {
    // Missing research files are reported by the caller as zero extra products.
  }
  try {
    const catalogue = await readFile(
      path.join(/* turbopackIgnore: true */ process.cwd(), "research", "catalogue-research-2026-12-24", "golfquarterzip-full-catalogue-import.csv"),
      "utf8",
    );
    products.push(...mapResearchRows(catalogue, "golfquarterzip-full-catalogue-import.csv"));
  } catch {
    // Missing research files are reported by the caller as zero extra products.
  }
  return products;
}

export async function seedFromAvailableResearch() {
  const existing = productsFromExistingCatalogue();
  const research = await loadResearchCsvProducts();
  const combined = [...existing, ...research];
  const ingested = await ingestNormalisedProducts({
    products: combined,
    sourceName: "Existing catalogue and research files",
  });
  await recordAcquisitionImport({
    sourceName: "Existing catalogue and research files",
    received: combined.length,
    valid: combined.length,
    duplicates: ingested.duplicates,
    rejected: 0,
    created: ingested.created,
    updated: ingested.updated,
  });
  return ingested;
}
