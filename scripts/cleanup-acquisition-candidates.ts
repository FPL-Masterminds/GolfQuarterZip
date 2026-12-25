import { config } from "dotenv";
import path from "node:path";

config({ path: path.resolve(process.cwd(), ".env.local") });

async function main() {
  const { prisma } = await import("../src/lib/prisma");
  const { isRelevantGolfMidlayer } = await import("../src/lib/acquisition/terminology");
  const { manufacturerStyleFromSku, normaliseStyleCode } = await import("../src/lib/acquisition/normalise");
  const { rematchReviewCandidates } = await import("../src/lib/acquisition/ingest");

  const candidates = await prisma.acquisitionCandidate.findMany({
    where: { status: "review" },
  });

  let rejected = 0;
  let restyled = 0;
  for (const candidate of candidates) {
    const relevant = isRelevantGolfMidlayer({
      name: candidate.name,
      brandName: candidate.brandName,
      category: candidate.category ?? undefined,
      description: candidate.description ?? undefined,
    });
    if (!relevant) {
      await prisma.acquisitionCandidate.update({
        where: { id: candidate.id },
        data: { status: "rejected", reviewNote: "Rejected by catalogue relevance rules." },
      });
      rejected += 1;
      continue;
    }

    const nextStyle =
      candidate.brandSlug === "galvin-green"
        ? normaliseStyleCode(manufacturerStyleFromSku(candidate.sku ?? undefined) ?? candidate.styleCode ?? undefined)
        : normaliseStyleCode(manufacturerStyleFromSku(candidate.styleCode ?? undefined) ?? candidate.styleCode ?? undefined);
    if (nextStyle && nextStyle !== candidate.styleCode) {
      await prisma.acquisitionCandidate.update({
        where: { id: candidate.id },
        data: { styleCode: nextStyle },
      });
      restyled += 1;
    }
  }

  const rematch = await rematchReviewCandidates();
  const review = await prisma.acquisitionCandidate.count({ where: { status: "review" } });
  const rejectedTotal = await prisma.acquisitionCandidate.count({ where: { status: "rejected" } });
  const duplicates = await prisma.acquisitionCandidate.count({
    where: { status: "review", duplicateKind: { in: ["exact", "uncertain"] } },
  });
  const unique = await prisma.acquisitionCandidate.count({
    where: { status: "review", duplicateKind: "none" },
  });
  console.log(JSON.stringify({ rejected, restyled, rematch, review, rejectedTotal, duplicates, unique }, null, 2));
  await prisma.$disconnect();
}

void main();
