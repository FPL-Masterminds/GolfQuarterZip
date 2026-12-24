import type { MarketCode } from "@/config/site";

/** Public site editions only (Canada stays config-only for future use). */
export type PublicMarket = Extract<MarketCode, "UK" | "US">;

export const MARKET_COOKIE = "gqz_market";
export const MARKET_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function isPublicMarket(value: string): value is PublicMarket {
  return value === "UK" || value === "US";
}

export function marketFromPathname(pathname: string): PublicMarket {
  return pathname.startsWith("/us") ? "US" : "UK";
}