import { writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "dotenv";

config({ path: path.resolve(process.cwd(), ".env.local") });

async function main() {
  const { prisma } = await import("../src/lib/prisma");
  const { modelName } = await import("../src/lib/acquisition/normalise");
  const candidates = await prisma.acquisitionCandidate.findMany({
    where: { status: "review" },
    include: { offers: true },
    orderBy: [{ brandName: "asc" }, { name: "asc" }],
  });
  const rows = candidates.map((candidate) => ({
    id: candidate.id,
    brandName: candidate.brandName,
    brandSlug: candidate.brandSlug,
    name: candidate.name,
    model: modelName(candidate.name),
    styleCode: candidate.styleCode,
    sku: candidate.sku,
    gender: candidate.gender,
    category: candidate.category,
    colour: candidate.colour,
    material: candidate.material,
    description: candidate.description?.slice(0, 280) ?? null,
    duplicateKind: candidate.duplicateKind,
    duplicateOfProductId: candidate.duplicateOfProductId,
    duplicateOfCandidateId: candidate.duplicateOfCandidateId,
    matchedProductId: candidate.matchedProductId,
    confidenceScore: candidate.confidenceScore,
    verificationLevel: candidate.verificationLevel,
    ukAvailable: candidate.ukAvailable,
    usAvailable: candidate.usAvailable,
    sourceName: candidate.sourceName,
    sourceUrl: candidate.sourceUrl,
    offers: candidate.offers.map((offer) => ({
      market: offer.market,
      retailer: offer.retailer,
      productUrl: offer.productUrl,
      priceAmount: offer.priceAmount,
      currency: offer.currency,
    })),
  }));
  const out = path.join(process.cwd(), "research", "catalogue-acquisition", "review-candidates-snapshot.json");
  await writeFile(out, JSON.stringify(rows, null, 2), "utf8");
  console.log(JSON.stringify({ count: rows.length, out }, null, 2));
  await prisma.$disconnect();
}

void main();
