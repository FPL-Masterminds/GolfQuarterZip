import { manufacturerStyleFromSku } from "@/lib/acquisition/normalise";
import type { ParsedTable } from "@/lib/acquisition/parsers";

interface ShopifyVariant {
  sku?: string | null;
  price?: string | null;
  available?: boolean;
  option1?: string | null;
  option2?: string | null;
}

interface ShopifyProduct {
  title?: string;
  handle?: string;
  body_html?: string;
  vendor?: string;
  product_type?: string;
  tags?: string[] | string;
  variants?: ShopifyVariant[];
}

function stripHtml(value: string | undefined): string {
  return (value ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function tagList(tags: string[] | string | undefined): string[] {
  if (Array.isArray(tags)) return tags;
  return (tags ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function styleFromProduct(product: ShopifyProduct): string | undefined {
  const tags = tagList(product.tags);
  const group = tags.find((tag) => /^ProductGroup:/i.test(tag));
  if (group) return group.split(":")[1]?.trim();
  const handleCode = product.handle?.match(/-([a-z]{2,}[a-z0-9]{4,})$/i)?.[1];
  const sku = product.variants?.find((variant) => variant.sku)?.sku ?? undefined;
  return manufacturerStyleFromSku(sku) ?? handleCode?.toUpperCase();
}

function genderFromProduct(product: ShopifyProduct): string {
  const text = `${product.title ?? ""} ${product.product_type ?? ""} ${tagList(product.tags).join(" ")}`.toLowerCase();
  if (/\b(women|womens|woman|ladies)\b/.test(text)) return "women";
  if (/\b(men|mens|man)\b/.test(text) && !/\bwomen|womens\b/.test(text)) return "men";
  if (/\b(junior|youth|boys|girls|kids)\b/.test(text)) return "junior";
  return "";
}

function colourFromProduct(product: ShopifyProduct): string {
  const colours = new Set(
    (product.variants ?? [])
      .map((variant) => variant.option1?.trim())
      .filter((value): value is string => Boolean(value) && !/^(xs|s|m|l|xl|xxl|xxxl|2xl|3xl)$/i.test(value ?? "")),
  );
  return [...colours].join(", ");
}

function priceFromProduct(product: ShopifyProduct): string {
  const available = (product.variants ?? []).filter((variant) => variant.available && variant.price);
  const pool = available.length > 0 ? available : (product.variants ?? []).filter((variant) => variant.price);
  const amounts = pool.map((variant) => Number(variant.price)).filter((amount) => Number.isFinite(amount));
  if (amounts.length === 0) return "";
  return String(Math.min(...amounts));
}

export function isShopifyProductFeed(value: unknown): value is { products: ShopifyProduct[] } {
  if (!value || typeof value !== "object" || !Array.isArray((value as { products?: unknown }).products)) return false;
  const first = (value as { products: unknown[] }).products[0];
  return Boolean(first && typeof first === "object" && "handle" in first && "variants" in first);
}

export function shopifyProductsToTable(
  products: ShopifyProduct[],
  options: {
    brandName: string;
    retailer: string;
    market: "UK" | "US";
    currency: string;
    baseUrl: string;
  },
): ParsedTable {
  const headers = [
    "name",
    "brandName",
    "styleCode",
    "sku",
    "gender",
    "category",
    "description",
    "colour",
    "material",
    "retailer",
    "market",
    "productUrl",
    "price",
    "currency",
    "availability",
    "sourceName",
    "sourceUrl",
  ];
  const rows = products.map((product) => {
    const productUrl = `${options.baseUrl.replace(/\/$/, "")}/products/${product.handle ?? ""}`;
    const description = stripHtml(product.body_html);
    const material = description.match(/(\d+%\s*[A-Za-z][A-Za-z\s/-]+(?:,?\s*\d+%\s*[A-Za-z][A-Za-z\s/-]+)*)/)?.[1];
    return {
      name: product.title ?? "",
      brandName: options.brandName || product.vendor || "",
      styleCode: styleFromProduct(product) ?? "",
      sku: product.variants?.find((variant) => variant.sku)?.sku ?? "",
      gender: genderFromProduct(product),
      category: product.product_type ?? "",
      description,
      colour: colourFromProduct(product),
      material: material ?? "",
      retailer: options.retailer,
      market: options.market,
      productUrl,
      price: priceFromProduct(product),
      currency: options.currency,
      availability: (product.variants ?? []).some((variant) => variant.available) ? "In stock" : "Out of stock",
      sourceName: options.retailer,
      sourceUrl: productUrl,
    };
  });
  return { headers, rows };
}
