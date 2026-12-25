/**
 * Public purchase-link gating tests — no database writes.
 * Run: npx tsx scripts/test-public-purchase-links.ts
 */
import assert from "node:assert/strict";
import { PRODUCTS } from "../src/data/products";
import { resolveDirectDestination, resolveRetailerDestination } from "../src/lib/market/destinations";
import {
  VERIFIED_PUBLIC_DESTINATIONS,
  getVerifiedPublicDestination,
  hasVerifiedAmazonOffer,
} from "../src/lib/market/verified-destinations";

const SEARCH_OR_COLLECTION = [
  "/search",
  "/s?",
  "/collections/",
  "/w/",
  "men-golf-quarter_zip",
  "golf-quarter_zip",
  "golf-hoodies-and-pullovers",
];

const BROKEN_NIKE = [
  "https://www.nike.com/gb/t/victory-mens-dri-fit-1-2-zip-golf-top",
  "https://www.nike.com/t/therma-fit-victory-mens-1-4-zip-golf-top-4J04F3",
  "https://www.nike.com/t/dri-fit-victory-mens-half-zip-golf-top-qwTn2B",
];

for (const product of PRODUCTS) {
  for (const market of ["UK", "US"] as const) {
    const destination = resolveDirectDestination({
      market,
      slug: product.slug,
      seedUrl: product.affiliateLinks.direct.url,
    });
    const retailer = resolveRetailerDestination({
      market,
      seedUrl: product.affiliateLinks.retailer?.url,
    });
    assert.equal(retailer, undefined, `${product.slug} ${market} retailer search must be suppressed`);

    if (!destination) continue;

    const verified = getVerifiedPublicDestination(product.slug, market);
    assert.ok(verified, `${product.slug} ${market} public destination must be allowlisted`);
    assert.equal(destination, verified.url);

    for (const fragment of SEARCH_OR_COLLECTION) {
      assert.equal(
        destination.includes(fragment),
        false,
        `${product.slug} ${market} must not use search/collection URL ${destination}`,
      );
    }
    assert.equal(BROKEN_NIKE.includes(destination), false);

    if (market === "UK") {
      assert.equal(destination.includes("amazon.com/"), false);
      assert.equal(destination.includes("/en-us/"), false);
      assert.equal(destination.includes("petermillar.com/"), false);
      assert.equal(destination.includes("footjoy.com/"), false);
      assert.equal(destination.includes("underarmour.com/"), false);
      assert.equal(destination.includes("adidas.com/us/"), false);
    } else {
      assert.equal(destination.includes(".co.uk"), false);
      assert.equal(destination.includes("/gb/"), false);
      assert.equal(destination.includes("/en-gb/"), false);
    }
  }
}

assert.equal(
  resolveDirectDestination({
    market: "UK",
    slug: "nike-victory-dri-fit-mens-half-zip",
    seedUrl: "https://www.nike.com/w/golf-hoodies-and-pullovers-23q9wz6rive",
  }),
  "https://www.clarkesgolf.co.uk/products/nike-dri-fit-victory-half-zip-golf-midlayer-fd5837",
);
assert.equal(
  resolveDirectDestination({
    market: "US",
    slug: "nike-victory-dri-fit-mens-half-zip",
    seedUrl: "https://www.nike.com/w/golf-hoodies-and-pullovers-23q9wz6rive",
  }),
  "https://www.nike.com/t/victory-mens-dri-fit-1-2-zip-golf-top-vkXBMH/FD5837-100",
);
assert.equal(
  resolveDirectDestination({
    market: "US",
    slug: "adidas-ultimate365-classic-quarter-zip",
    seedUrl: "https://www.adidas.com/us/ultimate365-classic-quarter-zip/JL5321.html",
  }),
  "",
);
assert.equal(
  resolveDirectDestination({
    market: "US",
    slug: "maelreg-lightweight-golf-quarter-zip",
    seedUrl: "https://www.maelreg.com/products/lightweight-golf-quarter-zip-pullover",
  }),
  "",
);
assert.equal(
  resolveDirectDestination({
    market: "UK",
    slug: "adidas-lightweight-upf-golf-quarter-zip",
    seedUrl: "https://www.adidas.com/us/men-golf-quarter_zip",
  }),
  "",
);
assert.equal(
  resolveDirectDestination({
    market: "UK",
    slug: "travismathew-cloud-quarter-zip-2-0",
    seedUrl: "https://travismathew.com/products/cloud-quarter-zip-2-0",
  }),
  "https://www.function18.com/products/travismathew-cloud-2-0-1-4-zip-1ms309-0hmd-heather-medium-grey",
);
assert.equal(
  resolveDirectDestination({
    market: "US",
    slug: "travismathew-cloud-quarter-zip-2-0",
    seedUrl: "https://travismathew.com/products/cloud-quarter-zip-2-0",
  }),
  "https://travismathew.com/products/cloud-quarter-zip-2-0",
);

assert.equal(hasVerifiedAmazonOffer(undefined, undefined), false);
assert.equal(hasVerifiedAmazonOffer("B0GPNJBL8X"), true);
assert.equal(
  hasVerifiedAmazonOffer(undefined, "https://www.amazon.com/dp/B0GPNJBL8X?tag=golfquarterzip-20"),
  true,
);
assert.equal(
  hasVerifiedAmazonOffer(undefined, "https://www.amazon.com/s?k=Callaway&tag=golfquarterzip-20"),
  false,
);

const publicUk = Object.values(VERIFIED_PUBLIC_DESTINATIONS).filter((row) => row.UK).length;
const publicUs = Object.values(VERIFIED_PUBLIC_DESTINATIONS).filter((row) => row.US).length;
assert.ok(publicUk >= 10, `expected improved UK public coverage, got ${publicUk}`);
assert.ok(publicUs >= 15, `expected US public coverage, got ${publicUs}`);

console.log("All public purchase-link tests passed.");
