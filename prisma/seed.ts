import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { PRODUCTS } from "../src/data/products";

config({ path: ".env.local" });

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  for (const product of PRODUCTS) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: {},
      create: {
        id: product.id,
        slug: product.slug,
        name: product.name,
        brandSlug: product.brandSlug,
        brandName: product.brandName,
        gender: product.gender,
        status: "published",
        categories: product.categories,
        asin: product.affiliateLinks.amazon.asin ?? null,
        amazonUkUrl: null,
        affiliateUrl: null,
        priceAmount: product.msrpUsd,
        priceCurrency: "USD",
        description: product.shortSummary,
        imageUrl: product.authorizedImageUrl ?? null,
        imageSource: product.authorizedImageUrl ? "existing" : "illustration",
        lastVerifiedDate: product.lastVerifiedDate,
        sourceNote: "Existing published catalogue record",
        record: JSON.parse(JSON.stringify(product)),
      },
    });
  }
  console.log(`Seeded ${PRODUCTS.length} existing products as published.`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Seed failed");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
