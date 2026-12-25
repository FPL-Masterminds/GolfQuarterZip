import type { PublicMarket } from "@/lib/market/types";

/**
 * Verified UK manufacturer destinations. These were checked against the live UK
 * product or brand pages; US URLs are never rewritten into UK URLs.
 */
export const UK_PRODUCT_DESTINATIONS: Record<string, string> = {
  "under-armour-drive-midlayer-mens":
    "https://www.underarmour.co.uk/en-gb/p/ua-drive-midlayer-mens-1-4-zip/6013943.html",
  "under-armour-drive-midlayer-womens":
    "https://www.underarmour.co.uk/en-gb/p/ua-drive-midlayer-womens-1-4-zip/6013990.html",
  "under-armour-sweaterfleece-quarter-zip":
    "https://www.underarmour.co.uk/en-gb/p/ua-sweaterfleece-mens-1-4-zip/6003722.html",
  "nike-victory-womens-dri-fit-quarter-zip":
    "https://www.nike.com/gb/t/victory-dri-fit-1-4-zip-golf-top-tL28u2cP/HF6586-010",
  "peter-millar-perth-performance-quarter-zip":
    "https://www.petermillar.co.uk/p/perth-performance-quarter-zip/me0ek40.html",
  "peter-millar-stealth-performance-quarter-zip":
    "https://www.petermillar.co.uk/p/stealth-performance-quarter-zip/me0xk60.html",
};

export const UK_BRAND_DESTINATIONS: Record<string, string> = {
  "under-armour": "https://www.underarmour.co.uk/en-gb/c/mens/clothing/hoodies-sweatshirts/",
  nike: "https://www.nike.com/gb/w/mens-golf-tops-t-shirts-23q9wz9om13znik1",
  adidas: "https://www.adidas.co.uk/golf",
  footjoy: "https://www.footjoy.co.uk/en_GB/men/clothing/base-mid-layers/",
  "peter-millar": "https://www.petermillar.co.uk/",
};

const US_ONLY_HOSTS = [
  "pgatoursuperstore.com",
  "tgw.com",
  "underarmour.com",
  "adidas.com",
  "footjoy.com",
  "petermillar.com",
];

export function isUkSafeDestination(url: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host.endsWith(".co.uk") || host.endsWith(".uk")) return true;
    if (parsed.pathname.startsWith("/gb/") || parsed.pathname.includes("/en-gb/") || parsed.pathname.includes("/en_GB/")) {
      return true;
    }
    if (host === "nike.com" && parsed.pathname.startsWith("/gb")) return true;
    return false;
  } catch {
    return false;
  }
}

export function isUsOnlyDestination(url: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (US_ONLY_HOSTS.includes(host)) return true;
    if (parsed.pathname.includes("/en-us/") || parsed.pathname.startsWith("/us/")) return true;
    if (host === "nike.com" && !parsed.pathname.startsWith("/gb")) return true;
    return false;
  } catch {
    return true;
  }
}

export function resolveDirectDestination(options: {
  market: PublicMarket;
  slug: string;
  storedUkUrl?: string | null;
  storedUsUrl?: string | null;
  seedUrl: string;
}): string {
  if (options.market === "US") {
    return options.storedUsUrl?.trim() || options.seedUrl;
  }

  const storedUk = options.storedUkUrl?.trim();
  if (storedUk && isUkSafeDestination(storedUk)) return storedUk;

  const mapped = UK_PRODUCT_DESTINATIONS[options.slug];
  if (mapped) return mapped;

  if (options.seedUrl && isUkSafeDestination(options.seedUrl) && !isUsOnlyDestination(options.seedUrl)) {
    return options.seedUrl;
  }

  return "";
}

const MANUFACTURER_HOSTS = [
  "underarmour.com",
  "underarmour.co.uk",
  "nike.com",
  "adidas.com",
  "adidas.co.uk",
  "footjoy.com",
  "footjoy.co.uk",
  "petermillar.com",
  "petermillar.co.uk",
  "puma.com",
  "pumagolf.com",
  "travismathew.com",
  "galvingreen.com",
  "zerorestriction.com",
  "callawayapparel.com",
  "maelreg.com",
];

export function isManufacturerDestination(url: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    return MANUFACTURER_HOSTS.some((item) => host === item || host.endsWith(`.${item}`));
  } catch {
    return false;
  }
}

export function resolveRetailerDestination(options: {
  market: PublicMarket;
  storedUsUrl?: string | null;
  seedUrl?: string;
}): string | undefined {
  const seed = options.seedUrl?.trim();
  if (options.market === "UK") {
    if (!seed || isUsOnlyDestination(seed) || !isUkSafeDestination(seed)) return undefined;
    return seed;
  }

  const stored = options.storedUsUrl?.trim();
  if (stored && !isManufacturerDestination(stored)) return stored;
  return seed || undefined;
}

export function resolveBrandDestination(options: {
  market: PublicMarket;
  brandSlug: string;
  seedUrl: string;
}): string {
  if (options.market === "US") return options.seedUrl;
  return UK_BRAND_DESTINATIONS[options.brandSlug] ?? "";
}
