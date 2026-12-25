import type { ProductRecord } from "@/data/products";
import type { PublicMarket } from "@/lib/market/types";
import { priceReferenceLabel } from "@/lib/market/locale";

export function formatProductPrice(product: ProductRecord): string {
  const price = product.marketPrice;
  if (!price?.formatted) return "—";
  if (price.verified || price.referenceOnly) return price.formatted;
  return "—";
}

export function formatProductPriceReference(
  product: ProductRecord,
  market: PublicMarket,
): string {
  const price = product.marketPrice;
  if (price?.referenceOnly) {
    return market === "US" ? "Ref. US MSRP (not live retail)" : "Ref. UK RRP (not live retail)";
  }
  return priceReferenceLabel(market, Boolean(price?.verified), price?.kind);
}