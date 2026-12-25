import { writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "dotenv";
import { classifyProduct } from "../src/lib/acquisition/classify";

config({ path: path.resolve(process.cwd(), ".env.local") });

async function main() {
  const { prisma } = await import("../src/lib/prisma");
  const [products, candidates, published] = await Promise.all([
    prisma.product.findMany({
      select: {
        id: true,
        name: true,
        brandName: true,
        status: true,
        slug: true,
        retailerUrlUk: true,
        retailerUrlUs: true,
        asin: true,
        asinUs: true,
        gender: true,
        styleCode: true,
      },
      orderBy: [{ brandName: "asc" }, { name: "asc" }],
    }),
    prisma.acquisitionCandidate.findMany({
      include: { offers: true },
      orderBy: [{ brandName: "asc" }, { name: "asc" }],
    }),
    prisma.product.count({ where: { status: "published" } }),
  ]);

  const imported = candidates.filter((candidate) => candidate.status === "imported");
  const review = candidates.filter((candidate) => candidate.status === "review");
  const rejected = candidates.filter((candidate) => candidate.status === "rejected");
  const merged = candidates.filter((candidate) => candidate.status === "merged");
  const genuine = products.filter((product) => product.status === "published" || product.status === "candidate");
  const originalPublishedIds = new Set(
    products.filter((product) => product.status === "published").map((product) => product.id),
  );

  const classify = (candidate: (typeof candidates)[number]) =>
    classifyProduct({
      name: candidate.name,
      brandName: candidate.brandName,
      description: candidate.description ?? undefined,
      category: candidate.category ?? undefined,
      material: candidate.material ?? undefined,
      styleCode: candidate.styleCode ?? undefined,
    }).catalogueClass;

  const colourwayGroups = new Set(merged.map((candidate) => candidate.duplicateOfCandidateId).filter(Boolean)).size;
  const ukUsMatches = imported.filter((candidate) => candidate.ukAvailable && candidate.usAvailable).length;
  const existingProductMatches = imported.filter(
    (candidate) => candidate.matchedProductId && originalPublishedIds.has(candidate.matchedProductId),
  ).length;

  const report = {
    initialCandidateCount: 291,
    distinctReviewModelsBeforeProcessing: 184,
    confirmedGolfMidlayers: imported.filter((candidate) => classify(candidate) === "A").length,
    likelyGolfMidlayers: review.filter((candidate) => classify(candidate) === "B").length,
    relatedGolfApparel: review.filter((candidate) => classify(candidate) === "C").length,
    rejectedProducts: rejected.length,
    exactDuplicates: merged.length,
    colourwayGroups,
    ukUsCatalogueMatches: ukUsMatches,
    existingProductMatches,
    automaticallyApproved: imported.length,
    productsImported: imported.length,
    remainingManualReview: review.length,
    genuineProductsInDatabase: genuine.length,
    publishedProducts: published,
    unpublishedGenuineProducts: genuine.filter((product) => product.status !== "published").length,
    quarantinedCatalogueRows: products.filter((product) => product.status === "rejected").length,
    productsWithVerifiedRetailerDestinations: genuine.filter((product) => product.retailerUrlUk || product.retailerUrlUs).length,
    productsWithVerifiedAmazonMatches: genuine.filter((product) => product.asin || product.asinUs).length,
    productsMissingCommercialInformation: genuine.filter(
      (product) => !product.retailerUrlUk && !product.retailerUrlUs && !product.asin && !product.asinUs,
    ).length,
    targetReached: genuine.length >= 150 && genuine.length <= 200,
    reviewQueue: review.map((candidate) => ({
      brandName: candidate.brandName,
      name: candidate.name,
      reason: candidate.reviewNote,
      score: candidate.confidenceScore,
      sourceUrl: candidate.sourceUrl,
    })),
    importedProducts: imported.map((candidate) => ({
      brandName: candidate.brandName,
      name: candidate.name,
      gender: candidate.gender,
      styleCode: candidate.styleCode,
      sourceUrl: candidate.sourceUrl,
      matchedProductId: candidate.matchedProductId,
    })),
    quarantinedProducts: products
      .filter((product) => product.status === "rejected")
      .map((product) => ({ id: product.id, brandName: product.brandName, name: product.name, slug: product.slug })),
  };

  const out = path.join(process.cwd(), "research/catalogue-acquisition/queue-final-report.json");
  await writeFile(out, JSON.stringify(report, null, 2));
  console.log(
    JSON.stringify(
      {
        out,
        ...report,
        importedProducts: report.importedProducts.length,
        reviewQueue: report.reviewQueue,
      },
      null,
      2,
    ),
  );
  await prisma.$disconnect();
}

void main();
