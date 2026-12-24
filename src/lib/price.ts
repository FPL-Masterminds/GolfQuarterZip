import type { ProductRecord } from "@/data/products";

/** Existing catalogue prices stay in dollars. A published UK price shows in pounds. */
export function formatProductPrice(product: ProductRecord): string {
  if (product.priceCurrency === "GBP") return `£${product.msrpUsd}`;
  return `$${product.msrpUsd}`;
}
