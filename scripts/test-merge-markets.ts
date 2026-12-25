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
    styleCode: sample.styleCode ?? null,
    gtin: null,
    catalogueLevel: 3,
    verificationLevel: "verified",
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
assert.equal(us.marketPrice?.kind, "amazon");
assert.equal(uk.marketPrice?.kind, "amazon");
assert.equal(uk.affiliateLinks.direct.url.includes("en-us"), false);
assert.ok(uk.affiliateLinks.direct.url.includes("petermillar.co.uk"));

const sweaterUk = mergeProductRow(
  row({
    slug: "under-armour-sweaterfleece-quarter-zip",
    record: JSON.parse(
      JSON.stringify({
        ...sample,
        slug: "under-armour-sweaterfleece-quarter-zip",
        editorialDistinction: "Best Fleece Under $85",
        referenceMsrpUsd: 80,
        msrpUsd: 80,
      }),
    ),
  }),
  "UK",
);
assert.equal(sweaterUk.editorialDistinction, "Best Fleece Value");

const driveUs = mergeProductRow(
  row({
    slug: "under-armour-drive-midlayer-mens",
    asinUs: null,
    amazonUsUrl: null,
    affiliateUrlUs: null,
    priceAmountUs: null,
    retailerUrlUs: "https://www.underarmour.com/en-us/p/ua_drive_midlayer_mens_1-4_zip/6013943.html",
    record: JSON.parse(
      JSON.stringify({
        ...sample,
        slug: "under-armour-drive-midlayer-mens",
        affiliateLinks: {
          direct: {
            merchant: "under-armour",
            url: "https://www.underarmour.com/en-us/p/ua_drive_midlayer_mens_1-4_zip/6013943.html",
          },
          amazon: { searchQuery: "Under Armour UA Drive Midlayer Mens 1/4 Zip Golf" },
          retailer: {
            merchant: "pga-tour-superstore",
            url: "https://www.pgatoursuperstore.com/search?q=Under+Armour+Drive+Midlayer",
          },
        },
      }),
    ),
  }),
  "US",
);
assert.equal(
  driveUs.affiliateLinks.direct.url,
  "https://www.underarmour.com/en-us/p/ua_drive_midlayer_mens_1-4_zip/6013943.html",
);
assert.equal(driveUs.affiliateLinks.retailer, undefined);
assert.equal(driveUs.affiliateLinks.amazon.asin, undefined);

const nikeUk = mergeProductRow(
  row({
    slug: "nike-victory-dri-fit-mens-half-zip",
    retailerUrlUk: "https://www.nike.com/gb/t/victory-mens-dri-fit-1-2-zip-golf-top",
    record: JSON.parse(
      JSON.stringify({
        ...sample,
        slug: "nike-victory-dri-fit-mens-half-zip",
        affiliateLinks: {
          direct: {
            merchant: "nike",
            url: "https://www.nike.com/w/golf-hoodies-and-pullovers-23q9wz6rive",
          },
          amazon: { searchQuery: "Nike Victory Dri-FIT Men's 1/2-Zip Golf Top" },
        },
      }),
    ),
  }),
  "UK",
);
assert.equal(
  nikeUk.affiliateLinks.direct.url,
  "https://www.clarkesgolf.co.uk/products/nike-dri-fit-victory-half-zip-golf-midlayer-fd5837",
);
assert.equal(nikeUk.affiliateLinks.direct.merchant, "clarkes-golf");
assert.equal(nikeUk.affiliateLinks.amazon.asin, "B0UKTEST01");

const ukOnly = mergeProductRow(
  row({ asinUs: null, amazonUsUrl: null, affiliateUrlUs: null, priceAmountUs: null }),
  "US",
);
assert.equal(ukOnly.affiliateLinks.amazon.asin, undefined);
assert.equal(ukOnly.marketPrice?.referenceOnly, true);
assert.equal(ukOnly.marketPrice?.amount, 90);

console.log("All merge market tests passed.");