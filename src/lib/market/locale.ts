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

export function priceReferenceLabel(
  market: PublicMarket,
  verified: boolean,
  kind?: "amazon" | "msrp" | "rrp" | "unverified" | null,
): string {
  if (!verified || kind === "unverified") {
    return market === "US" ? "US price unverified" : "UK price unverified";
  }
  if (kind === "amazon") {
    return market === "US" ? "Verified US Amazon price" : "Verified UK Amazon price";
  }
  return market === "US" ? "Ref. US MSRP" : "Ref. UK RRP";
}