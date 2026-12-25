import { config } from "dotenv";
import { resolve } from "node:path";
import { seedFromAvailableResearch } from "../src/lib/acquisition/research-seed";
import { prisma } from "../src/lib/prisma";

config({ path: resolve(process.cwd(), ".env.local") });

async function main() {
  const result = await seedFromAvailableResearch();
  const total = await prisma.acquisitionCandidate.count();
  const review = await prisma.acquisitionCandidate.count({ where: { status: "review" } });
  const duplicates = await prisma.acquisitionCandidate.count({
    where: { duplicateKind: { in: ["exact", "uncertain"] } },
  });
  console.log(JSON.stringify({ ...result, total, review, duplicates }, null, 2));
  await prisma.$disconnect();
}

void main();
