/**
 * Harvest genuine golf midlayers from official manufacturer Shopify catalogues.
 * Does not download or store product images.
 * Run: npx tsx scripts/harvest-manufacturer-catalogues.ts
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "dotenv";
import { mapTableToProducts } from "../src/lib/acquisition/adapters";
import { shopifyProductsToTable } from "../src/lib/acquisition/shopify";

config({ path: path.resolve(process.cwd(), ".env.local") });

interface CatalogueSource {
  brandName: string;
  retailer: string;
  market: "UK" | "US";
  currency: string;
  baseUrl: string;
  collections: string[];
  localFiles?: Record<string, string>;
}

const SOURCES: CatalogueSource[] = [
  {
    brandName: "Galvin Green",
    retailer: "Galvin Green",
    market: "US",
    currency: "USD",
    baseUrl: "https://www.galvingreen.com",
    collections: ["men-golf-mid-layers", "women-golf-mid-layers", "men-mid-layers-sweaters"],
  },
  {
    brandName: "Galvin Green",
    retailer: "Galvin Green",
    market: "UK",
    currency: "GBP",
    baseUrl: "https://www.galvingreen.com/en-gb",
    collections: ["men-golf-mid-layers", "women-golf-mid-layers", "men-mid-layers-sweaters"],
  },
  {
    brandName: "Callaway",
    retailer: "Callaway Apparel",
    market: "US",
    currency: "USD",
    baseUrl: "https://www.callawayapparel.com",
    collections: ["quarter-zips", "all-golf-layering"],
    localFiles: {
      "quarter-zips": "research/catalogue-acquisition/raw/callaway-quarter-zips.json",
      "all-golf-layering": "research/catalogue-acquisition/raw/callaway-all-golf-layering.json",
    },
  },
  {
    brandName: "TravisMathew",
    retailer: "TravisMathew",
    market: "US",
    currency: "USD",
    baseUrl: "https://travismathew.com",
    collections: ["mens-golf-quarter-zips", "cloud-sweater", "mens-cloud-fleece", "womens-cloud-sweater", "womens-cloud-fleece"],
  },
  {
    brandName: "PUMA",
    retailer: "PUMA Golf",
    market: "US",
    currency: "USD",
    baseUrl: "https://www.pumagolf.com",
    collections: ["mens-1-4-zips", "womens-1-4-zips", "womens-sweaters", "boys-clothing-layering", "girls-clothing-layering"],
  },
  {
    brandName: "Macade",
    retailer: "Macade Golf",
    market: "US",
    currency: "USD",
    baseUrl: "https://macadegolf.com",
    collections: ["men-layers", "men-sweaters", "women-layers", "women-sweaters"],
  },
  {
    brandName: "Zero Restriction",
    retailer: "Zero Restriction",
    market: "US",
    currency: "USD",
    baseUrl: "https://www.zerorestriction.com",
    collections: ["mens-quarterzips", "mens-pullovers", "womens-quarter-zips", "womens-pullovers"],
  },
  {
    brandName: "J.Lindeberg",
    retailer: "J.Lindeberg",
    market: "UK",
    currency: "GBP",
    baseUrl: "https://www.jlindeberg.com/en-gb",
    collections: ["mens-golf-base-mid-layers", "womens-golf-base-mid-layers", "mens-quarter-zips", "womens-quarter-zip"],
  },
  {
    brandName: "J.Lindeberg",
    retailer: "J.Lindeberg",
    market: "US",
    currency: "USD",
    baseUrl: "https://www.jlindebergusa.com",
    collections: ["mens-golf-mid-layers", "womens-golf-mid-layers", "mens-golf-sweaters-1", "womens-golf-sweaters-1"],
  },
];

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "GolfQuarterZipCatalogueResearch/1.0",
    },
  });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response.json();
}

async function fetchCollectionProducts(source: CatalogueSource, handle: string) {
  const localFile = source.localFiles?.[handle];
  if (localFile) {
    try {
      const payload = JSON.parse(await readFile(path.join(process.cwd(), localFile), "utf8")) as { products?: unknown[] };
      if (payload.products?.length) return payload.products;
    } catch {
      // Fall through to the live catalogue if the saved file is missing.
    }
  }
  const products: unknown[] = [];
  for (let page = 1; page <= 8; page += 1) {
    const url = `${source.baseUrl}/collections/${handle}/products.json?limit=250&page=${page}`;
    const payload = (await fetchJson(url)) as { products?: unknown[] };
    const batch = payload.products ?? [];
    products.push(...batch);
    if (batch.length < 250) break;
  }
  return products;
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

async function main() {
  const { recordAcquisitionImport } = await import("../src/lib/acquisition/history");
  const { ingestNormalisedProducts, rematchReviewCandidates } = await import("../src/lib/acquisition/ingest");
  const { prisma } = await import("../src/lib/prisma");
  const rows: Record<string, string>[] = [];
  const failures: string[] = [];

  for (const source of SOURCES) {
    for (const collection of source.collections) {
      try {
        const products = await fetchCollectionProducts(source, collection);
        const table = shopifyProductsToTable(products as never, source);
        rows.push(...table.rows);
        console.log(`${source.brandName} ${source.market} ${collection}: ${table.rows.length} rows`);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        failures.push(`${source.brandName} ${collection}: ${message}`);
        console.error(`FAIL ${source.brandName} ${collection}: ${message}`);
      }
    }
  }

  const unique = new Map<string, Record<string, string>>();
  for (const row of rows) {
    const key = `${row.brandName}|${row.market}|${row.styleCode || row.name}`.toLowerCase();
    if (!unique.has(key)) unique.set(key, row);
  }
  const deduped = [...unique.values()];
  const headers = Object.keys(deduped[0] ?? { name: "" });
  const csv = [headers.join(","), ...deduped.map((row) => headers.map((header) => csvEscape(row[header] ?? "")).join(","))].join("\n");
  const outDir = path.join(process.cwd(), "research/catalogue-acquisition");
  await mkdir(outDir, { recursive: true });
  const outFile = path.join(outDir, "manufacturer-shopify-batch-2026-12-25.csv");
  await writeFile(outFile, csv, "utf8");

  const mapped = mapTableToProducts({
    table: { headers, rows: deduped },
    network: "manufacturer",
    mapping: {},
    sourceName: "Official manufacturer Shopify catalogues 2026-12-25",
    filters: { brands: [], categories: [], genders: [], markets: [] },
  });
  const ingested = await ingestNormalisedProducts({
    products: mapped.products,
    sourceName: "Official manufacturer Shopify catalogues 2026-12-25",
  });
  await recordAcquisitionImport({
    sourceName: "Official manufacturer Shopify catalogues 2026-12-25",
    received: deduped.length,
    valid: mapped.products.length,
    duplicates: ingested.duplicates,
    rejected: mapped.rejected.length,
    created: ingested.created,
    updated: ingested.updated,
    errors: [...mapped.rejected, ...failures.map((reason) => ({ reason }))],
  });
  const rematch = await rematchReviewCandidates();
  const total = await prisma.acquisitionCandidate.count();
  const review = await prisma.acquisitionCandidate.count({ where: { status: "review" } });
  const duplicates = await prisma.acquisitionCandidate.count({ where: { duplicateKind: { in: ["exact", "uncertain"] } } });
  console.log(
    JSON.stringify(
      {
        harvested: deduped.length,
        mapped: mapped.products.length,
        rejected: mapped.rejected.length,
        ingested,
        rematch,
        total,
        review,
        duplicates,
        failures,
        outFile,
      },
      null,
      2,
    ),
  );
  await prisma.$disconnect();
}

void main();
