import { PRODUCTS, type ProductRecord } from "@/data/products";
import { mergeProductRow } from "@/lib/merge-product-record";
import type { PublicMarket } from "@/lib/market/types";
import { prisma } from "@/lib/prisma";

async function publishedRows() {
  if (!process.env.DATABASE_URL) return null;
  const rows = await prisma.product.findMany({
    where: { status: "published" },
    orderBy: { name: "asc" },
  });
  return rows;
}

function mapRows(rows: Awaited<ReturnType<typeof publishedRows>>, market: PublicMarket): ProductRecord[] {
  if (!rows) return PRODUCTS.map((item) => mergeProductRowFromSeed(item, market));
  return rows.map((row) => mergeProductRow(row, market));
}

/** Seed fallback when DATABASE_URL is unset (local static build). */
function mergeProductRowFromSeed(product: ProductRecord, market: PublicMarket): ProductRecord {
  if (market === "UK") {
    return {
      ...product,
      marketPrice: {
        formatted: product.priceCurrency === "GBP" ? `£${product.msrpUsd}` : null,
        qualifier: product.priceCurrency === "GBP" ? "RRP" : null,
        verified: product.priceCurrency === "GBP",
        currency: product.priceCurrency === "GBP" ? "GBP" : null,
        amount: product.priceCurrency === "GBP" ? product.msrpUsd : null,
      },
      affiliateLinks: {
        ...product.affiliateLinks,
        amazon: { ...product.affiliateLinks.amazon, market: "UK" },
      },
    };
  }
  return {
    ...product,
    marketPrice: {
      formatted: `$${product.msrpUsd}`,
      qualifier: "MSRP",
      verified: true,
      currency: "USD",
      amount: product.msrpUsd,
    },
    affiliateLinks: {
      ...product.affiliateLinks,
      amazon: { ...product.affiliateLinks.amazon, market: "US" },
    },
  };
}

/** Public catalogue. Candidates and unpublished rows never appear here. */
export async function getPublishedProducts(market: PublicMarket = "UK"): Promise<ProductRecord[]> {
  const rows = await publishedRows();
  if (!rows) return mapRows(null, market);
  if (rows.length === 0) {
    const total = await prisma.product.count();
    if (total === 0) return mapRows(null, market);
  }
  return mapRows(rows, market);
}

export async function getPublishedProductBySlug(
  slug: string,
  market: PublicMarket = "UK",
): Promise<ProductRecord | undefined> {
  const products = await getPublishedProducts(market);
  return products.find((product) => product.slug === slug);
}

export async function getPublishedProductsBySlugs(
  slugs: string[],
  market: PublicMarket = "UK",
): Promise<ProductRecord[]> {
  const products = await getPublishedProducts(market);
  return slugs
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is ProductRecord => Boolean(product));
}

export async function getPublishedProductsByBrand(
  brandSlug: string,
  market: PublicMarket = "UK",
): Promise<ProductRecord[]> {
  const products = await getPublishedProducts(market);
  return products.filter(
    (product) =>
      product.brandSlug === brandSlug ||
      (brandSlug === "zero-restriction" && product.brandName === "Zero Restriction"),
  );
}