import type { PublicMarket } from "@/lib/market/types";

/** Strip /us prefix and normalise trailing slash for internal path keys. */
export function stripMarketPrefix(pathname: string): string {
  const raw = pathname.split("?")[0] ?? "/";
  if (raw === "/us" || raw === "/us/") return "/";
  if (raw.startsWith("/us/")) {
    const rest = raw.slice(3);
    return rest.startsWith("/") ? rest : `/${rest}`;
  }
  return raw.endsWith("/") || !raw.includes(".") ? raw.replace(/\/?$/, "/") : raw;
}

/** Prefix a root-relative path for the requested market. Admin routes are never prefixed. */
export function marketPath(path: string, market: PublicMarket): string {
  if (path.startsWith("/admin")) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const base = stripMarketPrefix(normalized);
  if (market === "US") {
    if (base === "/") return "/us/";
    return `/us${base.endsWith("/") ? base : `${base}/`}`;
  }
  return base.endsWith("/") || base.includes(".") ? base : `${base}/`;
}

const STATIC_US_ROUTES = new Set([
  "/",
  "/products/",
  "/brands/",
  "/guides/",
  "/about/",
  "/contact/",
  "/affiliate-disclosure/",
  "/privacy-policy/",
  "/privacy/",
  "/terms-of-use/",
  "/terms/",
  "/best-golf-quarter-zips/",
  "/best-mens-golf-quarter-zips/",
  "/best-womens-golf-quarter-zips/",
  "/affordable-golf-quarter-zips/",
  "/premium-golf-quarter-zips/",
  "/lightweight-golf-quarter-zips/",
  "/golf-quarter-zips-for-winter/",
]);

/** Map the current path to the closest equivalent in another market. */
export function alternateMarketPath(pathname: string, target: PublicMarket): string {
  const base = stripMarketPrefix(pathname);
  if (target === "US" && base === "/") return "/us/";
  if (target === "UK" && (pathname.startsWith("/us") && stripMarketPrefix(pathname) === "/")) {
    return "/";
  }
  const candidate = marketPath(base, target);
  if (target === "US") {
    if (STATIC_US_ROUTES.has(base) || base.startsWith("/products/") || base.startsWith("/brands/") || base.startsWith("/guides/")) {
      return candidate;
    }
    return "/us/";
  }
  if (base.startsWith("/products/") || base.startsWith("/brands/") || base.startsWith("/guides/") || STATIC_US_ROUTES.has(base)) {
    return candidate;
  }
  return "/";
}