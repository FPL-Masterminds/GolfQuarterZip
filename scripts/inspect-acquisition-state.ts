import { config } from "dotenv";
import path from "node:path";

config({ path: path.resolve(process.cwd(), ".env.local") });

async function main() {
  const { prisma } = await import("../src/lib/prisma");
  const { modelName } = await import("../src/lib/acquisition/normalise");

  const [
    products,
    published,
    unpublished,
    candidates,
    jobs,
    imports,
    offers,
  ] = await Promise.all([
    prisma.product.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        brandName: true,
        brandSlug: true,
        gender: true,
        status: true,
        styleCode: true,
        gtin: true,
        asin: true,
        asinUs: true,
        affiliateUrl: true,
        affiliateUrlUs: true,
        priceAmount: true,
        priceAmountUs: true,
        priceCurrency: true,
        retailerUrlUk: true,
        retailerUrlUs: true,
        availabilityUk: true,
        availabilityUs: true,
        imageUrl: true,
        imageSource: true,
        catalogueLevel: true,
        verificationLevel: true,
      },
    }),
    prisma.product.count({ where: { status: "published" } }),
    prisma.product.count({ where: { status: { not: "published" } } }),
    prisma.acquisitionCandidate.findMany({
      include: { offers: true },
      orderBy: [{ brandName: "asc" }, { name: "asc" }],
    }),
    prisma.acquisitionJob.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.acquisitionImport.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.retailerOffer.count(),
  ]);

  const byStatus: Record<string, number> = {};
  const byDuplicate: Record<string, number> = {};
  const byVerification: Record<string, number> = {};
  const byBrand: Record<string, number> = {};
  for (const candidate of candidates) {
    byStatus[candidate.status] = (byStatus[candidate.status] ?? 0) + 1;
    byDuplicate[candidate.duplicateKind ?? "null"] = (byDuplicate[candidate.duplicateKind ?? "null"] ?? 0) + 1;
    byVerification[candidate.verificationLevel] = (byVerification[candidate.verificationLevel] ?? 0) + 1;
    byBrand[candidate.brandName] = (byBrand[candidate.brandName] ?? 0) + 1;
  }

  const review = candidates.filter((candidate) => candidate.status === "review");
  const models = new Map<string, typeof review>();
  for (const candidate of review) {
    const key = `${candidate.brandSlug}::${modelName(candidate.name)}`;
    const list = models.get(key) ?? [];
    list.push(candidate);
    models.set(key, list);
  }

  const puma = products.find((product) => product.slug.includes("cloudspun") || product.name.toLowerCase().includes("cloudspun"));
  const drake = products.find((product) => product.id === "gg-drake-insula");
  const pumaCandidate = candidates.find((candidate) => candidate.name.toLowerCase().includes("cloudspun"));

  console.log(
    JSON.stringify(
      {
        published,
        unpublished,
        productCount: products.length,
        candidateCount: candidates.length,
        reviewCount: review.length,
        distinctReviewModels: models.size,
        byStatus,
        byDuplicate,
        byVerification,
        byBrand,
        offerCount: offers,
        jobs: jobs.map((job) => ({ id: job.id, type: job.type, status: job.status, sourceName: job.sourceName })),
        imports: imports.map((item) => ({
          sourceName: item.sourceName,
          received: item.received,
          valid: item.valid,
          duplicates: item.duplicates,
          rejected: item.rejected,
          created: item.created,
          updated: item.updated,
        })),
        puma,
        drake,
        pumaCandidate: pumaCandidate
          ? {
              id: pumaCandidate.id,
              status: pumaCandidate.status,
              name: pumaCandidate.name,
              styleCode: pumaCandidate.styleCode,
              matchedProductId: pumaCandidate.matchedProductId,
              sourceUrl: pumaCandidate.sourceUrl,
            }
          : null,
        products: products.map((product) => ({
          id: product.id,
          slug: product.slug,
          name: product.name,
          brandName: product.brandName,
          status: product.status,
          styleCode: product.styleCode,
          asin: product.asin,
          asinUs: product.asinUs,
          affiliateUrl: product.affiliateUrl,
          affiliateUrlUs: product.affiliateUrlUs,
          priceAmount: product.priceAmount,
          priceAmountUs: product.priceAmountUs,
          retailerUrlUk: product.retailerUrlUk,
          retailerUrlUs: product.retailerUrlUs,
        })),
        reviewSample: review.slice(0, 20).map((candidate) => ({
          id: candidate.id,
          name: candidate.name,
          brandName: candidate.brandName,
          styleCode: candidate.styleCode,
          gender: candidate.gender,
          category: candidate.category,
          duplicateKind: candidate.duplicateKind,
          duplicateOfProductId: candidate.duplicateOfProductId,
          duplicateOfCandidateId: candidate.duplicateOfCandidateId,
          confidenceScore: candidate.confidenceScore,
          verificationLevel: candidate.verificationLevel,
          ukAvailable: candidate.ukAvailable,
          usAvailable: candidate.usAvailable,
          sourceUrl: candidate.sourceUrl,
          offerCount: candidate.offers.length,
          hasDescription: Boolean(candidate.description),
          hasMaterial: Boolean(candidate.material),
        })),
        modelGroups: [...models.entries()]
          .sort((a, b) => b[1].length - a[1].length)
          .slice(0, 25)
          .map(([key, rows]) => ({
            key,
            count: rows.length,
            names: rows.map((row) => row.name),
            styles: [...new Set(rows.map((row) => row.styleCode))],
            markets: rows.map((row) => `${row.ukAvailable ? "UK" : "-"}/${row.usAvailable ? "US" : "-"}`),
            duplicates: rows.map((row) => row.duplicateKind),
          })),
      },
      null,
      2,
    ),
  );
  await prisma.$disconnect();
}

void main();
