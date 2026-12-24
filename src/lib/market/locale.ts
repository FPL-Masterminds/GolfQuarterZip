import type { PublicMarket } from "@/lib/market/types";

export function htmlLang(market: PublicMarket): string {
  return market === "US" ? "en-US" : "en-GB";
}

export function openGraphLocale(market: PublicMarket): string {
  return market === "US" ? "en_US" : "en_GB";
}

export function editionLabel(market: PublicMarket): string {
  return market === "US" ? "United States (USD)" : "United Kingdom (GBP)";
}

export function datelineLabel(market: PublicMarket): string {
  return market === "US" ? "US Edition · Verified Manufacturer Specs" : "UK Edition · Verified Manufacturer Specs";
}

export function priceReferenceLabel(market: PublicMarket, verified: boolean): string {
  if (!verified) return market === "US" ? "US price unverified" : "UK price unverified";
  return market === "US" ? "Ref. US MSRP" : "Ref. UK RRP";
}