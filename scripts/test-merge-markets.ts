/**
 * Offline merge tests — no database writes.
 * Run: npx tsx scripts/test-merge-markets.ts
 */
import assert from "node:assert/strict";
import type { Product } from "../src/generated/prisma/client";
import { PRODUCTS } from "../src/data/products";
import { mergeProductRow } from "../src/lib/merge-product-record";

const sample = PRODUCTS[0];

function row(overrides: Partial<Product>): Product {
  return {
    id: sample.id,
    slug: sample.slug,
    name: sample.name,
    brandSlug: sample.brandSlug,
    brandName: sample.brandName,
    gender: sample.gender,
    status: "published",
    categories: sample.categories,
    asin: "B0UKTEST01",
    amazonUkUrl: "https://www.amazon.co.uk/dp/B0UKTEST01",
    affiliateUrl: "https://www.amazon.co.uk/dp/B0UKTEST01?tag=golfquarterzi-21",
    priceAmount: 55,
    priceCurrency: "GBP",
    availabilityUk: null,
    retailerUrlUk: null,
    asinUs: "B0USTEST01",
    amazonUsUrl: "https://www.amazon.com/dp/B0USTEST01",
    affiliateUrlUs: "https://www.amazon.com/dp/B0USTEST01?tag=us-20",
    priceAmountUs: 85,
    availabilityUs: null,
    retailerUrlUs: null,
    sourceNoteUs: null,
    lastVerifiedDateUs: "2026-01-01",
    description: sample.shortSummary,
    imageUrl: null,
    imageSource: "illustration",
    lastVerifiedDate: "2026-01-01",
    sourceNote: "test",
    record: JSON.parse(JSON.stringify({ ...sample, referenceMsrpUsd: 90, msrpUsd: 90 })),
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

const uk = mergeProductRow(row({}), "UK");
const us = mergeProductRow(row({}), "US");

assert.equal(uk.affiliateLinks.amazon.asin, "B0UKTEST01");
assert.equal(us.affiliateLinks.amazon.asin, "B0USTEST01");
assert.ok(uk.affiliateLinks.amazon.affiliateUrl?.includes("amazon.co.uk"));
assert.ok(us.affiliateLinks.amazon.affiliateUrl?.includes("amazon.com"));
assert.equal(uk.marketPrice?.verified, true);
assert.equal(uk.marketPrice?.currency, "GBP");
assert.equal(us.marketPrice?.verified, true);
assert.equal(us.marketPrice?.amount, 85);

const ukOnly = mergeProductRow(
  row({ asinUs: null, amazonUsUrl: null, affiliateUrlUs: null, priceAmountUs: null }),
  "US",
);
assert.equal(ukOnly.affiliateLinks.amazon.asin, undefined);
assert.equal(ukOnly.marketPrice?.referenceOnly, true);
assert.equal(ukOnly.marketPrice?.amount, 90);

console.log("All merge market tests passed.");