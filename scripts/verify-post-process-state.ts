import { readFile } from "node:fs/promises";
import path from "node:path";
import { config } from "dotenv";

config({ path: path.resolve(process.cwd(), ".env.local") });

async function main() {
  const { prisma } = await import("../src/lib/prisma");
  const before = JSON.parse(
    await readFile(path.join(process.cwd(), "research/catalogue-acquisition/published-commerce-before.json"), "utf8"),
  ) as Array<Record<string, unknown>>;

  const [published, unpublished, products, candidates, review] = await Promise.all([
    prisma.product.count({ where: { status: "published" } }),
    prisma.product.count({ where: { status: { not: "published" } } }),
    prisma.product.findMany({
      select: {
        id: true,
        slug: true,
        name: true,
        brandName: true,
        status: true,
        styleCode: true,
        asin: true,
        asinUs: true,
        affiliateUrl: true,
        affiliateUrlUs: true,
        priceAmount: true,
        priceAmountUs: true,
        retailerUrlUk: true,
        retailerUrlUs: true,
      },
    }),
    prisma.acquisitionCandidate.groupBy({ by: ["status"], _count: { status: true } }),
    prisma.acquisitionCandidate.findMany({
      where: { status: "review" },
      select: { brandName: true, name: true, reviewNote: true, confidenceScore: true, gender: true },
      orderBy: [{ brandName: "asc" }, { name: "asc" }],
    }),
  ]);

  const publishedNow = products.filter((product) => product.status === "published");
  const commerceDiffs = [];
  for (const row of before) {
    const current = publishedNow.find((product) => product.id === row.id);
    if (!current) {
      commerceDiffs.push({ id: row.id, issue: "missing published product" });
      continue;
    }
    for (const field of ["slug", "asin", "asinUs", "affiliateUrl", "affiliateUrlUs", "priceAmount", "priceAmountUs", "retailerUrlUk", "retailerUrlUs"] as const) {
      if (JSON.stringify(current[field] ?? null) !== JSON.stringify(row[field] ?? null)) {
        commerceDiffs.push({ id: row.id, field, before: row[field] ?? null, after: current[field] ?? null });
      }
    }
  }

  const slugCounts = new Map<string, number>();
  for (const product of products) slugCounts.set(product.slug, (slugCounts.get(product.slug) ?? 0) + 1);
  const duplicateSlugs = [...slugCounts.entries()].filter(([, count]) => count > 1);
  const publishedUnpublishedLeak = products.filter((product) => product.status === "published" && product.id.startsWith("admin-") && !before.some((row) => row.id === product.id));

  console.log(
    JSON.stringify(
      {
        published,
        unpublished,
        productCount: products.length,
        candidateStatus: Object.fromEntries(candidates.map((row) => [row.status, row._count.status])),
        reviewCount: review.length,
        review,
        commerceDiffs,
        duplicateSlugs,
        newlyPublishedAdmin: publishedUnpublishedLeak,
        unpublishedWithRetailer: products.filter((product) => product.status !== "published" && (product.retailerUrlUk || product.retailerUrlUs)).length,
        unpublishedWithAsin: products.filter((product) => product.status !== "published" && (product.asin || product.asinUs)).length,
      },
      null,
      2,
    ),
  );
  await prisma.$disconnect();
}

void main();
