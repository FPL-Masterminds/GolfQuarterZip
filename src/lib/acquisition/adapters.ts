import { buildNormalisedProduct } from "@/lib/acquisition/normalise";
import { CANONICAL_FEED_FIELDS, resolveMappedValue, type CanonicalFeedField } from "@/lib/acquisition/mappings";
import { isRelevantGolfMidlayer, matchesFilters } from "@/lib/acquisition/terminology";
import type { DiscoveryFilters, FeedNetwork, NormalisedProduct } from "@/lib/acquisition/types";
import type { ParsedTable } from "@/lib/acquisition/parsers";

export function mapTableToProducts(options: {
  table: ParsedTable;
  network: FeedNetwork;
  mapping: Record<string, string>;
  sourceName: string;
  defaultMarket?: "UK" | "US";
  defaultRetailer?: string;
  filters: DiscoveryFilters;
}): { products: NormalisedProduct[]; rejected: Array<{ row: number; reason: string }> } {
  const products: NormalisedProduct[] = [];
  const rejected: Array<{ row: number; reason: string }> = [];

  options.table.rows.forEach((row, index) => {
    const fields: Record<string, string | undefined> = {};
    for (const field of CANONICAL_FEED_FIELDS) {
      fields[field] = resolveMappedValue(row, options.mapping, field as CanonicalFeedField, options.network);
    }
    if (!fields.market && options.defaultMarket) fields.market = options.defaultMarket;
    const product = buildNormalisedProduct({
      fields,
      sourceName: options.sourceName,
      sourceUrl: fields.productUrl,
      defaultMarket: options.defaultMarket,
      defaultRetailer: options.defaultRetailer,
    });
    if (!product) {
      rejected.push({ row: index + 2, reason: "Missing product name or brand." });
      return;
    }
    if (!isRelevantGolfMidlayer(product)) {
      rejected.push({ row: index + 2, reason: "Not a golf midlayer, quarter-zip, half-zip, or pullover." });
      return;
    }
    if (!matchesFilters(product, options.filters)) {
      rejected.push({ row: index + 2, reason: "Does not match the selected discovery filters." });
      return;
    }
    products.push(product);
  });

  return { products, rejected };
}

export function networkFromName(value: string): FeedNetwork {
  const raw = value.toLowerCase();
  if (raw.includes("awin")) return "awin";
  if (raw.includes("cj")) return "cj";
  if (raw.includes("impact")) return "impact";
  if (raw.includes("avelon")) return "avelon";
  if (raw.includes("manufacturer")) return "manufacturer";
  if (raw.includes("research")) return "research";
  if (raw.includes("amazon")) return "amazon";
  return "generic";
}
