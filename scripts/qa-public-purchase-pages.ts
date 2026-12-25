/**
 * Local public purchase-button QA. No database writes.
 * Run: npx tsx scripts/qa-public-purchase-pages.ts
 */
import { PRODUCTS } from "../src/data/products";
import { VERIFIED_PUBLIC_DESTINATIONS, getVerifiedPublicDestination } from "../src/lib/market/verified-destinations";

const BASE = process.env.QA_BASE_URL || "http://localhost:4321";
const SEARCH_OR_COLLECTION = [
  "/search",
  "/s?",
  "/collections/",
  "/w/",
  "men-golf-quarter_zip",
  "golf-quarter_zip",
  "golf-hoodies-and-pullovers",
];
const BROKEN = [
  "nike.com/gb/t/victory-mens-dri-fit-1-2-zip-golf-top",
  "therma-fit-victory-mens-1-4-zip-golf-top-4J04F3",
  "dri-fit-victory-mens-half-zip-golf-top-qwTn2B",
];
const AMAZON_URLS = new Set([
  "https://www.amazon.co.uk/dp/B0G1RY6FNB?tag=golfquarterzi-21",
  "https://www.amazon.co.uk/dp/B0GLDFSWHH?tag=golfquarterzi-21",
  "https://www.amazon.com/dp/B0GPNJBL8X?tag=golfquarterzip-20",
  "https://www.amazon.com/dp/B0GCY5KPLZ?tag=golfquarterzip-20",
  "https://www.amazon.com/dp/B0GLDQVPZR?tag=golfquarterzip-20",
]);

function sponsoredHrefs(html: string): string[] {
  return [...html.matchAll(/<a[^>]*href="(https?:\/\/[^"]+)"[^>]*rel="sponsored noopener noreferrer"/g)].map(
    (match) => match[1].replace(/&amp;/g, "&"),
  );
}

function allowedHrefs(market: "UK" | "US"): Set<string> {
  const allowed = new Set<string>();
  for (const destinations of Object.values(VERIFIED_PUBLIC_DESTINATIONS)) {
    const destination = destinations[market];
    if (destination) allowed.add(destination.url);
  }
  for (const amazon of AMAZON_URLS) {
    if (market === "UK" && amazon.includes("amazon.co.uk")) allowed.add(amazon);
    if (market === "US" && amazon.includes("amazon.com/")) allowed.add(amazon);
  }
  return allowed;
}

async function main() {
  const failures: string[] = [];
  let pages = 0;
  let buttons = 0;
  let suppressed = 0;

  for (const product of PRODUCTS) {
    for (const market of ["UK", "US"] as const) {
      const path =
        market === "US"
          ? `/us/products/${product.slug}/`
          : `/products/${product.slug}/`;
      const response = await fetch(`${BASE}${path}`);
      pages += 1;
      if (!response.ok) {
        failures.push(`${path} status ${response.status}`);
        continue;
      }
      const html = await response.text();
      const hrefs = sponsoredHrefs(html);
      buttons += hrefs.length;
      const verified = getVerifiedPublicDestination(product.slug, market);
      const allowed = allowedHrefs(market);
      const amazonExpected = [...AMAZON_URLS].some((url) => {
        if (market === "UK") {
          return (
            (product.slug === "under-armour-drive-midlayer-mens" && url.includes("B0G1RY6FNB")) ||
            (product.slug === "under-armour-sweaterfleece-quarter-zip" && url.includes("B0GLDFSWHH"))
          );
        }
        return (
          (product.slug === "callaway-lightweight-quarter-zip-pullover" && url.includes("B0GPNJBL8X")) ||
          (product.slug === "nike-victory-womens-dri-fit-quarter-zip" && url.includes("B0GCY5KPLZ")) ||
          (product.slug === "under-armour-sweaterfleece-quarter-zip" && url.includes("B0GLDQVPZR"))
        );
      });

      if (!verified && !amazonExpected) {
        suppressed += 1;
        if (!html.includes("No verified purchase destination is available for this market.")) {
          failures.push(`${path} missing unavailable message`);
        }
      }

      if (verified && !hrefs.includes(verified.url)) {
        failures.push(`${path} missing verified destination ${verified.url}`);
      }

      if (amazonExpected) {
        const expectedAmazon = [...AMAZON_URLS].find((url) => hrefs.includes(url) && (
          (market === "UK" && url.includes("amazon.co.uk")) ||
          (market === "US" && url.includes("amazon.com/"))
        ));
        if (!expectedAmazon) failures.push(`${path} missing preserved Amazon affiliate URL`);
      }

      for (const href of hrefs) {
        if (!allowed.has(href)) failures.push(`${path} unallowlisted purchase href ${href}`);
        for (const fragment of SEARCH_OR_COLLECTION) {
          if (href.includes(fragment)) failures.push(`${path} search/collection ${href}`);
        }
        for (const fragment of BROKEN) {
          if (href.includes(fragment)) failures.push(`${path} broken ${href}`);
        }
        if (market === "UK") {
          if (href.includes("amazon.com/") || href.includes("/en-us/") || href.includes("petermillar.com/") || href.includes("footjoy.com/") || href.includes("underarmour.com/") || href.includes("adidas.com/us/")) {
            failures.push(`${path} US destination on UK page ${href}`);
          }
        } else if (href.includes(".co.uk") || href.includes("/gb/") || href.includes("/en-gb/")) {
          failures.push(`${path} UK destination on US page ${href}`);
        }
      }
    }
  }

  console.log(JSON.stringify({ pages, buttons, suppressed, failures }, null, 2));
  if (failures.length) process.exit(1);
}

void main();
