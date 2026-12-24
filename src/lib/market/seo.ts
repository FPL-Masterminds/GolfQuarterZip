import { SITE_CONFIG } from "@/config/site";
import type { PublicMarket } from "@/lib/market/types";
import { marketPath, stripMarketPrefix } from "@/lib/market/paths";

const base = SITE_CONFIG.url.replace(/\/$/, "");

export function absoluteMarketUrl(path: string, market: PublicMarket): string {
  const local = marketPath(path, market);
  return `${base}${local}`;
}

export function hreflangAlternates(path: string): Record<string, string> {
  const basePath = stripMarketPrefix(path.startsWith("/") ? path : `/${path}`);
  return {
    "en-GB": `${base}${marketPath(basePath, "UK")}`,
    "en-US": `${base}${marketPath(basePath, "US")}`,
    "x-default": `${base}${marketPath(basePath, "UK")}`,
  };
}

export function marketCanonical(path: string, market: PublicMarket): string {
  return absoluteMarketUrl(path, market);
}