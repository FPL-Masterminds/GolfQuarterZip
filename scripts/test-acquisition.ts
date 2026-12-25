/**
 * Offline acquisition tests — does not write catalogue products.
 * Run: npx tsx scripts/test-acquisition.ts
 */
import assert from "node:assert/strict";
import { mapTableToProducts } from "../src/lib/acquisition/adapters";
import { scoreProduct } from "../src/lib/acquisition/confidence";
import { findDuplicate } from "../src/lib/acquisition/duplicates";
import { parseCsvTable, parseJsonTable, parseXmlTable, parseXlsxTable } from "../src/lib/acquisition/parsers";
import ExcelJS from "exceljs";
import { isRelevantGolfMidlayer } from "../src/lib/acquisition/terminology";
import { candidatesToCsv } from "../src/lib/acquisition/export";
import { classifyProduct, inferCandidateGender } from "../src/lib/acquisition/classify";
import { inferGender } from "../src/lib/acquisition/terminology";
import { catalogueModelName, styleFamily, stylesCompatible } from "../src/lib/acquisition/identity";
import { confidenceBand } from "../src/lib/acquisition/confidence";

function run(name: string, fn: () => void) {
  try {
    fn();
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);
    throw error;
  }
}

run("csv parser", () => {
  const table = parseCsvTable("name,brandName,styleCode\nDrive Midlayer,Under Armour,6013943\n");
  assert.equal(table.rows[0]?.styleCode, "6013943");
});

run("json parser", () => {
  const table = parseJsonTable(JSON.stringify({ products: [{ name: "Victory Quarter Zip", brand: "Nike" }] }));
  assert.equal(table.rows[0]?.brand, "Nike");
});

run("xml parser", () => {
  const table = parseXmlTable("<feed><product><name>Cloud Quarter Zip</name><brand>TravisMathew</brand></product></feed>");
  assert.equal(table.rows[0]?.name, "Cloud Quarter Zip");
});

run("relevance filter", () => {
  assert.equal(isRelevantGolfMidlayer({ name: "UA Drive Midlayer 1/4 Zip", brandName: "Under Armour", category: "Golf", description: "" }), true);
  assert.equal(isRelevantGolfMidlayer({ name: "Training Hoodie", brandName: "Nike", category: "Gym", description: "" }), false);
  assert.equal(isRelevantGolfMidlayer({ name: "1/4 Zip Solid Golf Polo", brandName: "Callaway", category: "Golf", description: "" }), false);
  assert.equal(isRelevantGolfMidlayer({ name: "Mens Soft Touch Quarter Zip Golf Hoodie", brandName: "Callaway", category: "Hoodies", description: "quarter zip" }), false);
  assert.equal(isRelevantGolfMidlayer({ name: "Del - Insulating golf vest", brandName: "Galvin Green", category: "Bodywarmer", description: "quarter-zip thermal golf vest" }), false);
});

run("shopify json parser", () => {
  const table = parseJsonTable(
    JSON.stringify({
      products: [
        {
          title: "Dion - Insulating golf mid layer",
          handle: "dion-insulating-golf-mid-layer-black",
          vendor: "Galvin Green",
          product_type: "Mid layer - Half Zip",
          tags: ["Men"],
          body_html: "<p>Quarter zip golf mid layer</p>",
          variants: [{ sku: "C01000429403001", price: "119.00", available: true, option1: "S" }],
        },
      ],
    }),
  );
  assert.equal(table.rows[0]?.name, "Dion - Insulating golf mid layer");
  assert.equal(table.rows[0]?.styleCode, "C010004294");
});

run("mapping and markets", () => {
  const mapped = mapTableToProducts({
    table: parseCsvTable("name,brandName,styleCode,market,productUrl,price,currency\nDrive Midlayer 1/4 Zip,Under Armour,6013943,UK,https://www.underarmour.co.uk/p/6013943,58.16,GBP\n"),
    network: "research",
    mapping: {},
    sourceName: "test",
    filters: { brands: [], categories: [], genders: [], markets: [] },
  });
  assert.equal(mapped.products.length, 1);
  assert.equal(mapped.products[0]?.offers[0]?.market, "UK");
  assert.equal(mapped.products[0]?.offers[0]?.currency, "GBP");
});

run("duplicate detection", () => {
  const mapped = mapTableToProducts({
    table: parseCsvTable("name,brandName,styleCode,market,productUrl\nDrive Midlayer 1/4 Zip,Under Armour,6013943,UK,https://example.com\n"),
    network: "research",
    mapping: {},
    sourceName: "test",
    filters: { brands: [], categories: [], genders: [], markets: [] },
  });
  const product = mapped.products[0]!;
  const match = findDuplicate(product, [{ id: "p1", brandSlug: "under-armour", name: "UA Drive", styleCode: "6013943" }], []);
  assert.equal(match.kind, "exact");
  assert.equal(match.productId, "p1");
  const galvin = mapTableToProducts({
    table: parseCsvTable("name,brandName,styleCode,market,productUrl\nDrake Insulating golf mid layer,Galvin Green,C010002194,US,https://example.com\n"),
    network: "research",
    mapping: {},
    sourceName: "test",
    filters: { brands: [], categories: [], genders: [], markets: [] },
  }).products[0]!;
  const galvinMatch = findDuplicate(galvin, [{ id: "gg-drake-insula", brandSlug: "galvin-green", name: "Drake INSULA Half-Zip", styleCode: "C01000219403" }], []);
  assert.equal(galvinMatch.kind, "exact");
});

run("confidence scoring", () => {
  const mapped = mapTableToProducts({
    table: parseCsvTable("name,brandName,styleCode,gender,market,productUrl,material\nDrive Midlayer 1/4 Zip,Under Armour,6013943,men,UK,https://example.com,fleece\n"),
    network: "research",
    mapping: {},
    sourceName: "test",
    filters: { brands: [], categories: [], genders: [], markets: [] },
  });
  const score = scoreProduct(mapped.products[0]!);
  assert.equal(score.verificationLevel, "verified");
  assert.ok(score.score >= 75);
  assert.equal(confidenceBand(score.score), "good");
});

run("classification uses description and category", () => {
  assert.equal(
    classifyProduct({
      brandName: "Callaway",
      name: "Womens Geometric Floral Print Golf Shirt",
      category: "Jackets",
      description: "This long sleeve golf shirt uses a quarter-zip closure for layering on the course.",
    }).catalogueClass,
    "A",
  );
  assert.equal(
    classifyProduct({
      brandName: "Callaway",
      name: "Callaway Legacy Collection Mens Color Block Golf Cardigan Sweater",
      category: "Sweaters",
      description: "A merino golf cardigan for warmth around the course.",
    }).catalogueClass,
    "D",
  );
  assert.equal(
    classifyProduct({
      brandName: "Callaway",
      name: "Mens Quarter Zip Wind Shirt",
      category: "Jackets",
      description: "A lightweight 1/4 zip windshirt jacket.",
    }).catalogueClass,
    "C",
  );
  assert.equal(
    classifyProduct({
      brandName: "Zero Restriction",
      name: "Jolie Quarter Zip Performance Sweatshirt",
      category: "Pullovers & Quarter Zips",
      description: "Whether you're hitting the mat or going for a run.",
    }).catalogueClass,
    "D",
  );
  assert.equal(
    classifyProduct({
      brandName: "PUMA",
      name: "Women's Boulder LC Crew Golf Sweater",
      category: "Sweaters",
      description: "One crew does it all.",
    }).catalogueClass,
    "D",
  );
  assert.equal(
    classifyProduct({
      brandName: "Callaway",
      name: "Womens Geo Printed Sun Protection",
      category: "Jackets",
      description: "Mock Neck Collar with Quarter Zipper Closure.",
    }).catalogueClass,
    "A",
  );
});

run("gender inference prefers title over marketing copy", () => {
  assert.equal(inferGender("Womens Textured Abstract Print Sun Protection Quarter Zip Golf Pullover", "lunch with the girls"), "women");
  assert.equal(
    inferCandidateGender({
      gender: "junior",
      name: "Womens Textured Abstract Print Sun Protection Quarter Zip Golf Pullover",
      description: "lunch with the girls",
    }),
    "women",
  );
});

run("style family and model identity", () => {
  assert.equal(styleFamily("galvin-green", "C01000219403"), "C010002194");
  assert.equal(styleFamily("puma", "63482607"), "634826");
  assert.equal(stylesCompatible("galvin-green", "C010002194", "C01000219403"), true);
  assert.equal(catalogueModelName("Power Torque Half-Sleeve Waterproof Quarter-Zip"), "power torque half sleeve waterproof quarter zip");
});

run("csv export", () => {
  const csv = candidatesToCsv([]);
  assert.ok(csv.startsWith("slug,name,brandName"));
});

async function runAsync() {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Catalogue");
  sheet.addRow(["name", "brandName", "styleCode"]);
  sheet.addRow(["Drive Midlayer 1/4 Zip", "Under Armour", "6013943"]);
  const buffer = await workbook.xlsx.writeBuffer();
  const table = await parseXlsxTable(new Uint8Array(buffer as ArrayBuffer));
  assert.equal(table.rows[0]?.styleCode, "6013943");
  console.log("PASS xlsx parser");
}

void runAsync().then(() => {
  console.log("All acquisition tests passed.");
});
