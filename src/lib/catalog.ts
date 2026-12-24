import { PRODUCTS, type ProductRecord } from "@/data/products";
import { prisma } from "@/lib/prisma";

function asRecord(value: unknown): ProductRecord {
  return value as ProductRecord;
}

async function publishedRows() {
  if (!process.env.DATABASE_URL) return null;
  const rows = await prisma.product.findMany({
    where: { status: "published" },
    orderBy: { name: "asc" },
  });
  return rows;
}

/** Public catalogue. Candidates and unpublished rows never appear here. */
export async function getPublishedProducts(): Promise<ProductRecord[]> {
  const rows = await publishedRows();
  if (!rows) return PRODUCTS;
  if (rows.length === 0) {
    const total = await prisma.product.count();
    if (total === 0) return PRODUCTS;
  }
  return rows.map((row) => asRecord(row.record));
}

export async function getPublishedProductBySlug(slug: string): Promise<ProductRecord | undefined> {
  const products = await getPublishedProducts();
  return products.find((product) => product.slug === slug);
}

export async function getPublishedProductsBySlugs(slugs: string[]): Promise<ProductRecord[]> {
  const products = await getPublishedProducts();
  return slugs
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is ProductRecord => Boolean(product));
}

export async function getPublishedProductsByBrand(brandSlug: string): Promise<ProductRecord[]> {
  const products = await getPublishedProducts();
  return products.filter(
    (product) =>
      product.brandSlug === brandSlug ||
      (brandSlug === "zero-restriction" && product.brandName === "Zero Restriction"),
  );
}
