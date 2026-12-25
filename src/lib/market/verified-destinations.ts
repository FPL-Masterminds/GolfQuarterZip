import type { AffiliateMerchant } from "@/config/affiliates";
import type { PublicMarket } from "@/lib/market/types";

export type LinkVerificationStatus =
  | "verified_exact"
  | "verified_unavailable"
  | "probable"
  | "unverified"
  | "broken";

export interface VerifiedPublicDestination {
  url: string;
  merchant: AffiliateMerchant;
}

/**
 * Public purchase destinations. Only verified exact, currently buyable product
 * pages belong here. Search, collection, probable, unverified, broken, and
 * unavailable destinations are omitted so they cannot render as buy buttons.
 */
export const VERIFIED_PUBLIC_DESTINATIONS: Record<
  string,
  Partial<Record<PublicMarket, VerifiedPublicDestination>>
> = {
  "adidas-ultimate365-classic-quarter-zip": {
    UK: {
      url: "https://www.clarkesgolf.co.uk/products/adidas-ultimate365-classic-1-4-zip-golf-mid-layer-jl5321-black",
      merchant: "clarkes-golf",
    },
  },
  "adidas-ultimate365-dwr-quarter-zip": {
    US: {
      url: "https://www.adidas.com/us/ultimate365-durable-water-repellant-quarter-zip-sweatshirt/KG4870.html",
      merchant: "adidas",
    },
  },
  "callaway-lightweight-quarter-zip-pullover": {
    US: {
      url: "https://www.callawayapparel.com/products/lightweight-14-zip-golf-pullover-cgkfd0r2",
      merchant: "callaway-apparel",
    },
  },
  "callaway-womens-quarter-zip-pullover": {
    US: {
      url: "https://www.callawayapparel.com/products/womens-14-zip-pullover-black-cgkfa0v1rt-002",
      merchant: "callaway-apparel",
    },
  },
  "footjoy-temposeries-tech-mid-layer": {
    US: {
      url: "https://www.footjoy.com/product/men/apparel-men/apparel-men-basemidlayers/temposeries-tech-mid-layer/032NAN.html",
      merchant: "footjoy",
    },
  },
  "footjoy-thermoseries-textured-half-zip": {
    US: {
      url: "https://www.footjoy.com/product/men/apparel-men/apparel-men-basemidlayers/thermoseries-textured-half-zip-pullover/031DOR.html",
      merchant: "footjoy",
    },
  },
  "footjoy-womens-thermoseries-quarter-zip-midlayer": {
    US: {
      url: "https://www.footjoy.com/product/apparel/1-4-zip-thermoseries-midlayer/066PIN.html",
      merchant: "footjoy",
    },
  },
  "galvin-green-drake-insula-half-zip": {
    UK: {
      url: "https://www.galvingreen.com/en-gb/products/drake-insulating-mid-layer-black",
      merchant: "galvin-green",
    },
    US: {
      url: "https://www.galvingreen.com/products/drake-insulating-mid-layer-black",
      merchant: "galvin-green",
    },
  },
  "nike-victory-dri-fit-mens-half-zip": {
    UK: {
      url: "https://www.clarkesgolf.co.uk/products/nike-dri-fit-victory-half-zip-golf-midlayer-fd5837",
      merchant: "clarkes-golf",
    },
    US: {
      url: "https://www.nike.com/t/victory-mens-dri-fit-1-2-zip-golf-top-vkXBMH/FD5837-100",
      merchant: "nike",
    },
  },
  "nike-victory-womens-dri-fit-quarter-zip": {
    UK: {
      url: "https://www.nike.com/gb/t/victory-womens-dri-fit-1-4-zip-golf-top-tL28u2cP/HF6586-580",
      merchant: "nike",
    },
    US: {
      url: "https://www.nike.com/t/victory-womens-dri-fit-1-4-zip-golf-top-X6vqfQ/HF6586-300",
      merchant: "nike",
    },
  },
  "peter-millar-perth-performance-quarter-zip": {
    UK: {
      url: "https://www.petermillar.co.uk/p/perth-performance-quarter-zip/me0ek40.html",
      merchant: "peter-millar",
    },
    US: {
      url: "https://www.petermillar.com/p/perth-performance-quarter-zip/me0ek40.html",
      merchant: "peter-millar",
    },
  },
  "peter-millar-stealth-performance-quarter-zip": {
    UK: {
      url: "https://www.petermillar.co.uk/p/stealth-performance-quarter-zip/me0xk60.html",
      merchant: "peter-millar",
    },
    US: {
      url: "https://www.petermillar.com/p/stealth-performance-quarter-zip/me0xk60.html",
      merchant: "peter-millar",
    },
  },
  "puma-cloudspun-tech-quarter-zip": {
    US: {
      url: "https://www.pumagolf.com/products/cloudspun-tech-ls-quarter-zip-golf-jacket",
      merchant: "puma",
    },
  },
  "travismathew-cloud-quarter-zip-2-0": {
    UK: {
      url: "https://www.function18.com/products/travismathew-cloud-2-0-1-4-zip-1ms309-0hmd-heather-medium-grey",
      merchant: "function18",
    },
    US: {
      url: "https://travismathew.com/products/cloud-quarter-zip-2-0",
      merchant: "travismathew",
    },
  },
  "under-armour-drive-midlayer-mens": {
    UK: {
      url: "https://www.underarmour.co.uk/en-gb/p/ua-drive-midlayer-mens-1-4-zip/6013943.html",
      merchant: "under-armour",
    },
    US: {
      url: "https://www.underarmour.com/en-us/p/ua_drive_midlayer_mens_1-4_zip/6013943.html",
      merchant: "under-armour",
    },
  },
  "under-armour-drive-midlayer-womens": {
    UK: {
      url: "https://www.underarmour.co.uk/en-gb/p/ua-drive-midlayer-womens-1-4-zip/6013990.html",
      merchant: "under-armour",
    },
    US: {
      url: "https://www.underarmour.com/en-us/p/ua_drive_midlayer_womens_1-4_zip/6013990.html",
      merchant: "under-armour",
    },
  },
  "under-armour-sweaterfleece-quarter-zip": {
    UK: {
      url: "https://www.underarmour.co.uk/en-gb/p/ua-sweaterfleece-mens-1-4-zip/6003722.html",
      merchant: "under-armour",
    },
    US: {
      url: "https://www.underarmour.com/en-us/p/ua_sweaterfleece_mens_1-4_zip/6003722.html",
      merchant: "under-armour",
    },
  },
  "zero-restriction-power-torque-waterproof-quarter-zip": {
    US: {
      url: "https://zerorestriction.com/products/power-torque-half-sleeve-waterproof-quarter-zip",
      merchant: "zero-restriction",
    },
  },
  "zero-restriction-z425-lightweight-quarter-zip": {
    US: {
      url: "https://zerorestriction.com/products/z425-lightweight-quarter-zip",
      merchant: "zero-restriction",
    },
  },
};

export function getVerifiedPublicDestination(
  slug: string,
  market: PublicMarket,
): VerifiedPublicDestination | undefined {
  return VERIFIED_PUBLIC_DESTINATIONS[slug]?.[market];
}

export function hasVerifiedAmazonOffer(asin?: string | null, affiliateUrl?: string | null): boolean {
  if (asin?.trim()) return true;
  return Boolean(affiliateUrl && /\/dp\/[A-Z0-9]{10}/i.test(affiliateUrl));
}
