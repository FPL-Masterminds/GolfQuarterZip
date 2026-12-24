import { config } from "dotenv";
import { resolve } from "node:path";

config({ path: resolve(process.cwd(), ".env.local") });

async function main() {
  const { prisma } = await import("../src/lib/prisma");
  const { mergeProductRow } = await import("../src/lib/merge-product-record");
  const row = await prisma.product.findUnique({
    where: { slug: "under-armour-drive-midlayer-mens" },
  });
  if (!row) throw new Error("UA product missing");
  const uk = mergeProductRow(row, "UK");
  const us = mergeProductRow(row, "US");
  console.log("UK price:", uk.marketPrice?.formatted, uk.affiliateLinks.amazon.affiliateUrl);
  console.log("US price:", us.marketPrice?.formatted, us.affiliateLinks.amazon.asin ?? "(search only)", us.affiliateLinks.amazon.market);
  if (uk.affiliateLinks.amazon.asin !== "B0G1RY6FNB") throw new Error("UK ASIN wrong");
  if (us.affiliateLinks.amazon.asin) throw new Error("US should not reuse UK ASIN");
  if (us.marketPrice?.verified) throw new Error("UA US live commerce must not be marked verified without US ASIN/affiliate");
  if (!us.marketPrice?.referenceOnly || us.marketPrice.amount !== 85) {
    throw new Error(`Expected US reference MSRP $85, got ${JSON.stringify(us.marketPrice)}`);
  }
  await prisma.$disconnect();
}

void main();