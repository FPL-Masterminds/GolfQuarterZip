/**
 * Offline importer tests — does not read or write the database.
 * Run: npx tsx scripts/test-import-partial.ts
 */
import assert from "node:assert/strict";
import { PRODUCTS } from "../src/data/products";
import {
  mergePartialInput,
  parseCsvRowToPartial,
  productToInput,
  diffImportFields,
  isCsvCellBlank,
} from "../src/lib/admin/import-partial";
import { validateProductInput } from "../src/lib/admin/product-input";
import { toPublicRecord } from "../src/lib/admin/product-input";
import type { Product } from "../src/generated/prisma/client";

const sample = PRODUCTS[0];

function mockDbProduct(overrides?: Partial<Product>): Product {
  return {
    id: sample.id,
    slug: sample.slug,
    name: sample.name,
    brandSlug: sample.brandSlug,
    brandName: sample.brandName,
    gender: sample.gender,
    status: "published",
    categories: sample.categories,
    asin: null,
    amazonUkUrl: null,
    affiliateUrl: null,
    priceAmount: sample.msrpUsd,
    priceCurrency: "USD",
    description: sample.shortSummary,
    imageUrl: null,
    imageSource: "illustration",
    lastVerifiedDate: sample.lastVerifiedDate,
    sourceNote: "Test seed",
    availabilityUk: null,
    retailerUrlUk: null,
    asinUs: null,
    amazonUsUrl: null,
    affiliateUrlUs: null,
    priceAmountUs: null,
    availabilityUs: null,
    retailerUrlUs: null,
    lastVerifiedDateUs: null,
    sourceNoteUs: null,
    record: JSON.parse(JSON.stringify(sample)),
    styleCode: sample.styleCode ?? null,
    gtin: null,
    catalogueLevel: 3,
    verificationLevel: "verified",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function run(name: string, fn: () => void) {
  try {
    fn();
    console.log(`ok - ${name}`);
  } catch (error) {
    console.error(`fail - ${name}`);
    throw error;
  }
}

const headers = ["slug", "asin", "affiliateUrl", "imageUrl", "imageSource", "name"];
const product = mockDbProduct();
const baseline = productToInput(product);
const editorialPros = (product.record as unknown as typeof sample).pros.length;

run("blank cells are detected", () => {
  assert.equal(isCsvCellBlank(""), true);
  assert.equal(isCsvCellBlank("  "), true);
  assert.equal(isCsvCellBlank("B00TEST123"), false);
});

run("asin-only row preserves other fields", () => {
  const row = [sample.slug, "B0TEST1234", "", "", "", ""];
  const mapping = Object.fromEntries(headers.map((h) => [h, h]));
  const { partial, touched } = parseCsvRowToPartial(headers, row, mapping);
  assert.ok(touched.has("asin"));
  assert.equal(touched.has("name"), false);
  const merged = mergePartialInput(baseline, partial, touched);
  assert.equal(merged.name, baseline.name);
  assert.equal(merged.fabricComposition, baseline.fabricComposition);
  const checked = validateProductInput(merged, {
    partialUpdate: true,
    touchedFields: touched,
    publishing: false,
  });
  assert.equal(checked.errors.length, 0);
  assert.equal(checked.value?.asin, "B0TEST1234");
});

run("image-only row preserves editorial json", () => {
  const image = "https://example-cdn.test/product.jpg";
  const row = [sample.slug, "", "", image, "manufacturer", ""];
  const mapping = Object.fromEntries(headers.map((h) => [h, h]));
  const { partial, touched } = parseCsvRowToPartial(headers, row, mapping);
  const merged = mergePartialInput(baseline, partial, touched);
  const record = toPublicRecord(product.id, checkedValid(merged, touched), sample);
  assert.equal(record.authorizedImageUrl, image);
  assert.equal(record.pros.length, editorialPros);
  assert.equal(record.editorialAssessment, sample.editorialAssessment);
});

run("affiliate-only row keeps specs", () => {
  const affiliate = `https://www.amazon.co.uk/dp/B0TEST1234?tag=golfquarterzi-21`;
  const row = [sample.slug, "B0TEST1234", affiliate, "", "", ""];
  const mapping = Object.fromEntries(headers.map((h) => [h, h]));
  const { partial, touched } = parseCsvRowToPartial(headers, row, mapping);
  const merged = mergePartialInput(baseline, partial, touched);
  const checked = validateProductInput(merged, { partialUpdate: true, touchedFields: touched, publishing: false });
  assert.equal(checked.errors.length, 0);
  assert.equal(merged.fabricComposition, baseline.fabricComposition);
});

run("blank cells never merge into cleared values", () => {
  const row = [sample.slug, "", "", "", "", ""];
  const mapping = Object.fromEntries(headers.map((h) => [h, h]));
  const { partial, touched } = parseCsvRowToPartial(headers, row, mapping);
  assert.equal(touched.size, 0);
  const merged = mergePartialInput(baseline, partial, touched);
  assert.deepEqual(merged, baseline);
  const { changed } = diffImportFields(baseline, merged, touched);
  assert.equal(changed.length, 0);
});

run("published partial update skips full publication requirements", () => {
  const row = [sample.slug, "B0TEST1234", "", "", "", ""];
  const mapping = Object.fromEntries(headers.map((h) => [h, h]));
  const { partial, touched } = parseCsvRowToPartial(headers, row, mapping);
  const merged = mergePartialInput(baseline, partial, touched);
  merged.status = "published";
  const checked = validateProductInput(merged, { partialUpdate: true, touchedFields: touched, publishing: false });
  assert.equal(checked.errors.length, 0);
});

run("new publish still requires verified fields", () => {
  const partial = { ...baseline, status: "published", asin: "", affiliateUrl: "", sourceNote: "" };
  const touched = new Set(["status"]);
  const checked = validateProductInput(partial, { partialUpdate: false, publishing: true });
  assert.ok(checked.errors.some((e) => e.includes("ASIN")));
  assert.ok(checked.errors.some((e) => e.includes("affiliate")));
});

run("invalid asin rejected without partial merge", () => {
  const row = [sample.slug, "NOTANASIN", "", "", "", ""];
  const mapping = Object.fromEntries(headers.map((h) => [h, h]));
  const { partial, touched } = parseCsvRowToPartial(headers, row, mapping);
  const merged = mergePartialInput(baseline, partial, touched);
  const checked = validateProductInput(merged, { partialUpdate: true, touchedFields: touched, publishing: false });
  assert.ok(checked.errors.some((e) => e.includes("ASIN")));
});

run("uk-only csv leaves us commerce fields untouched", () => {
  const usBaseline = {
    asinUs: "B0USTEST01",
    amazonUsUrl: "https://www.amazon.com/dp/B0USTEST01",
    affiliateUrlUs: "https://www.amazon.com/dp/B0USTEST01?tag=us-20",
    priceUs: "99",
    sourceNoteUs: "US seed",
    lastVerifiedDateUs: "2026-01-01",
  };
  const fullBaseline = { ...baseline, ...usBaseline };
  const headers = ["slug", "asin", "price", "priceCurrency"];
  const row = [sample.slug, "B0UKTEST01", "58.16", "GBP"];
  const mapping = Object.fromEntries(headers.map((h) => [h, h]));
  const { partial, touched } = parseCsvRowToPartial(headers, row, mapping);
  const merged = mergePartialInput(fullBaseline, partial, touched);
  assert.equal(merged.asinUs, usBaseline.asinUs);
  assert.equal(merged.priceUs, usBaseline.priceUs);
  assert.equal(merged.price, "58.16");
});

run("us-only csv leaves uk commerce fields untouched", () => {
  const ukBaseline = {
    asin: "B0UKKEEP99",
    affiliateUrl: "https://www.amazon.co.uk/dp/B0UKKEEP99?tag=golfquarterzi-21",
    price: "45",
    priceCurrency: "GBP",
    sourceNote: "UK seed",
    lastVerifiedDate: "2026-01-01",
  };
  const fullBaseline = { ...baseline, ...ukBaseline };
  const headers = ["slug", "asinUs", "priceAmountUs", "affiliateUrlUs"];
  const row = [sample.slug, "B0NEWUS000", "120", "https://www.amazon.com/dp/B0NEWUS000?tag=us-20"];
  const mapping = Object.fromEntries(headers.map((h) => [h, h]));
  const { partial, touched } = parseCsvRowToPartial(headers, row, mapping);
  const merged = mergePartialInput(fullBaseline, partial, touched);
  assert.equal(merged.asin, ukBaseline.asin);
  assert.equal(merged.price, ukBaseline.price);
  assert.equal(merged.priceUs, "120");
});

run("mixed-market row touches both prefixes in diff labels", () => {
  const headers = ["slug", "price", "priceAmountUs"];
  const row = [sample.slug, "50", "80"];
  const mapping = Object.fromEntries(headers.map((h) => [h, h]));
  const { partial, touched } = parseCsvRowToPartial(headers, row, mapping);
  const merged = mergePartialInput(baseline, partial, touched);
  const { changed } = diffImportFields(baseline, merged, touched);
  assert.ok(changed.some((c) => c.label?.startsWith("[UK]")));
  assert.ok(changed.some((c) => c.label?.startsWith("[US]")));
});

run("all 23 catalogue slugs are valid slug identifiers", () => {
  assert.equal(PRODUCTS.length, 23);
  for (const item of PRODUCTS) {
    assert.match(item.slug, /^[a-z0-9-]+$/);
  }
});

function checkedValid(merged: ReturnType<typeof mergePartialInput>, touched: Set<string>) {
  const checked = validateProductInput(merged, { partialUpdate: true, touchedFields: touched, publishing: false });
  assert.equal(checked.errors.length, 0);
  return checked.value!;
}

console.log("\nAll import partial tests passed.");