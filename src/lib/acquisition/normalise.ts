import { resolveBrand } from "@/lib/acquisition/brands";
import { inferCategory, inferGender, textBlob } from "@/lib/acquisition/terminology";
import type { FieldProvenance, NormalisedOffer, NormalisedProduct } from "@/lib/acquisition/types";

export function cleanText(value: string | undefined): string | undefined {
  const trimmed = value?.replace(/\s+/g, " ").trim();
  return trimmed ? trimmed : undefined;
}

export function normaliseStyleCode(value: string | undefined): string | undefined {
  const cleaned = cleanText(value)?.toUpperCase().replace(/\s+/g, "");
  if (!cleaned) return undefined;
  if (["N/A", "NA", "NONE", "UNKNOWN", "-"].includes(cleaned)) return undefined;
  return cleaned;
}

export function normaliseGtin(value: string | undefined): string | undefined {
  const digits = value?.replace(/\D/g, "");
  if (!digits) return undefined;
  if (![8, 12, 13, 14].includes(digits.length)) return undefined;
  return digits;
}

export function parsePrice(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const match = value.replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
  if (!match) return undefined;
  const amount = Number(match[0]);
  return Number.isFinite(amount) && amount >= 0 ? amount : undefined;
}

export function parseCurrency(value: string | undefined, market?: "UK" | "US"): string | undefined {
  const raw = value?.toUpperCase() ?? "";
  if (raw.includes("GBP") || raw.includes("£")) return "GBP";
  if (raw.includes("USD") || raw.includes("$")) return "USD";
  if (raw.includes("EUR") || raw.includes("€")) return "EUR";
  if (raw.includes("SEK")) return "SEK";
  if (market === "UK") return "GBP";
  if (market === "US") return "USD";
  return undefined;
}

export function manufacturerStyleFromSku(sku: string | undefined): string | undefined {
  const cleaned = cleanText(sku)?.toUpperCase();
  if (!cleaned) return undefined;
  const galvin = cleaned.replace(/^T-/, "");
  if (/^[A-Z]\d{14}$/.test(galvin)) return galvin.slice(0, -5);
  if (/^C\d{12}$/.test(galvin)) return galvin.slice(0, -2);
  const dotted = cleaned.split(/[.:]/)[0];
  if (dotted && dotted !== cleaned && /[A-Z0-9]{3,}/.test(dotted)) return dotted;
  const colourway = cleaned.match(/^([A-Z]{2,}[A-Z0-9]{3,})-([A-Z0-9]{3,5})$/);
  if (colourway) return colourway[1];
  const sized = cleaned.replace(/[-_/]?(XXXL|XXL|XXS|2XL|3XL|4XL|XL|XS|S|M|L)$/i, "");
  return sized || cleaned;
}

export function parseMarket(value: string | undefined, url?: string): "UK" | "US" | undefined {
  const raw = `${value ?? ""} ${url ?? ""}`.toLowerCase();
  if (/\buk\b|united kingdom|amazon\.co\.uk|\.co\.uk|\/gb\/|en-gb|en_gb/.test(raw)) return "UK";
  if (/\bus\b|united states|amazon\.com|\.com\/|en-us/.test(raw)) return "US";
  return undefined;
}

export function modelName(name: string): string {
  return name
    .replace(/\s+\/\s+[^/]+$/, "")
    .replace(/\s+-\s+[^-]+$/, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function identityKey(product: Pick<NormalisedProduct, "brandSlug" | "styleCode" | "gtin" | "name" | "colour">): string {
  if (product.gtin) return `gtin:${product.gtin}`;
  if (product.styleCode) return `style:${product.brandSlug}:${product.styleCode}`;
  return `name:${product.brandSlug}:${modelName(product.name)}:${(product.colour ?? "").toLowerCase()}`;
}

export function colourwayKey(styleCode: string | undefined, colour: string | undefined): string | undefined {
  if (!styleCode) return undefined;
  return `${styleCode}::${(colour ?? "").trim().toLowerCase()}`;
}

function provenance(field: string, sourceName: string, sourceUrl: string | undefined, importedAt: string): FieldProvenance {
  return { field, sourceName, sourceUrl, importedAt };
}

export function buildNormalisedProduct(input: {
  fields: Record<string, string | undefined>;
  sourceName: string;
  sourceUrl?: string;
  defaultMarket?: "UK" | "US";
  defaultRetailer?: string;
}): NormalisedProduct | null {
  const importedAt = new Date().toISOString();
  const name = cleanText(input.fields.name);
  const brand = resolveBrand(input.fields.brandName);
  if (!name || !brand) return null;

  const styleCode = normaliseStyleCode(input.fields.styleCode ?? manufacturerStyleFromSku(input.fields.sku) ?? input.fields.sku);
  const sku = cleanText(input.fields.sku);
  const gtin = normaliseGtin(input.fields.gtin);
  const description = cleanText(input.fields.description);
  const gender = inferGender(input.fields.gender, `${name} ${description ?? ""}`);
  const category = cleanText(input.fields.category) ?? inferCategory(`${name} ${description ?? ""}`);
  const market = parseMarket(input.fields.market, input.fields.productUrl) ?? input.defaultMarket;
  const priceAmount = parsePrice(input.fields.price);
  const currency = parseCurrency(input.fields.currency ?? input.fields.price, market);
  const productUrl = cleanText(input.fields.productUrl);
  const retailer = cleanText(input.fields.retailer) ?? input.defaultRetailer ?? brand.name;

  const offers: NormalisedOffer[] = [];
  if (market && (productUrl || priceAmount != null || input.fields.asinUk || input.fields.asinUs)) {
    offers.push({
      retailer,
      market,
      productUrl,
      affiliateUrl: cleanText(input.fields.affiliateUrl),
      retailerSku: sku ?? styleCode,
      asin: market === "UK" ? cleanText(input.fields.asinUk) : cleanText(input.fields.asinUs),
      priceAmount,
      currency,
      availability: cleanText(input.fields.availability),
      sourceName: input.sourceName,
      sourceUrl: input.sourceUrl ?? productUrl,
    });
  }

  const imageUrl = cleanText(input.fields.imageUrl);
  const licence = cleanText(input.fields.imageLicence) ?? "unconfirmed";
  const displayAllowed = licence === "publisher-display" || licence === "licensed" || licence === "manufacturer";

  const product: NormalisedProduct = {
    name,
    brandName: brand.name,
    brandSlug: brand.slug,
    styleCode,
    sku,
    gtin,
    gender,
    category,
    description,
    colour: cleanText(input.fields.colour),
    material: cleanText(input.fields.material),
    sizeInfo: cleanText(input.fields.sizeInfo),
    offers,
    images: imageUrl
      ? [{ url: imageUrl, sourceName: input.sourceName, licence, displayAllowed }]
      : [],
    amazonAsinUk: cleanText(input.fields.asinUk),
    amazonAsinUs: cleanText(input.fields.asinUs),
    sourceName: input.sourceName,
    sourceUrl: input.sourceUrl ?? productUrl,
    provenance: [],
    raw: Object.fromEntries(
      Object.entries(input.fields).filter((entry): entry is [string, string] => Boolean(entry[1])),
    ),
  };

  const tracked: Array<[string, string | undefined]> = [
    ["name", name],
    ["brandName", brand.name],
    ["styleCode", styleCode],
    ["gtin", gtin],
    ["gender", gender],
    ["productUrl", productUrl],
    ["price", priceAmount != null ? String(priceAmount) : undefined],
  ];
  product.provenance = tracked
    .filter(([, value]) => Boolean(value))
    .map(([field]) => provenance(field, input.sourceName, product.sourceUrl, importedAt));

  void textBlob(product);
  return product;
}

export function mergeOffers(existing: NormalisedOffer[], incoming: NormalisedOffer[]): NormalisedOffer[] {
  const next = [...existing];
  for (const offer of incoming) {
    const index = next.findIndex(
      (item) =>
        item.retailer.toLowerCase() === offer.retailer.toLowerCase() &&
        item.market === offer.market &&
        (item.productUrl ?? "") === (offer.productUrl ?? ""),
    );
    if (index >= 0) next[index] = { ...next[index], ...offer };
    else next.push(offer);
  }
  return next;
}
