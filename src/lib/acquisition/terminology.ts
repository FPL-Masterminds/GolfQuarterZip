import type { AcquisitionGender, DiscoveryFilters, NormalisedProduct } from "@/lib/acquisition/types";

const INCLUDE_PATTERNS = [
  /\bquarter[-\s]?zips?\b/i,
  /\b1\/4[-\s]?zips?\b/i,
  /\bhalf[-\s]?zips?\b/i,
  /\b1\/2[-\s]?zips?\b/i,
  /\bmid[-\s]?layers?\b/i,
  /\bpullovers?\b/i,
  /\bperformance sweaters?\b/i,
  /\bgolf sweaters?\b/i,
  /\bthermal\b/i,
  /\bwindproof\b/i,
  /\blightweight jackets?\b/i,
  /\bfleece\b/i,
  /\blong[-\s]?sleeve\b/i,
  /\bmidlayer\b/i,
];

const HARD_EXCLUDE_PATTERNS = [
  /\bhoodie\b/i,
  /\bhooded\b/i,
  /\bhood\b/i,
  /\bpolo\b/i,
  /\bvests?\b/i,
  /\bgilets?\b/i,
  /\bbodywarmers?\b/i,
  /\btrousers?\b/i,
  /\bpants?\b/i,
  /\bleggings?\b/i,
  /\bshell jackets?\b/i,
  /\bcompression tops?\b/i,
  /\brain jackets?\b/i,
  /\bshorts?\b/i,
  /\bshoes?\b/i,
  /\bcap\b/i,
  /\bhat\b/i,
];

const EXCLUDE_PATTERNS = [
  /\bfull[-\s]?zip\b/i,
  /\bfull zip\b/i,
  /\bsweatshirt\b/i,
  /\btraining top\b/i,
  /\bgym\b/i,
];

const GOLF_HINTS = [/\bgolf\b/i, /\bcourse\b/i, /\bmidlayer\b/i, /\bquarter/i, /\bhalf[-\s]?zip/i];

export function textBlob(product: Pick<NormalisedProduct, "name" | "description" | "category" | "brandName">): string {
  return [product.brandName, product.name, product.category, product.description].filter(Boolean).join(" ");
}

export function isRelevantGolfMidlayer(product: Pick<NormalisedProduct, "name" | "description" | "category" | "brandName">): boolean {
  const text = textBlob(product);
  if (!text.trim()) return false;
  if (HARD_EXCLUDE_PATTERNS.some((pattern) => pattern.test(text))) {
    return false;
  }
  if (/\bfz\b|\bfull zip\b/i.test(product.category ?? "") || /\bfull[-\s]?zip\b/i.test(product.name)) {
    return false;
  }
  if (EXCLUDE_PATTERNS.some((pattern) => pattern.test(text)) && !/\bquarter|\bhalf[-\s]?zip|\b1\/4|\b1\/2/i.test(text)) {
    return false;
  }
  const included = INCLUDE_PATTERNS.some((pattern) => pattern.test(text));
  if (!included) return false;
  if (GOLF_HINTS.some((pattern) => pattern.test(text))) return true;
  return /\bquarter|\bhalf[-\s]?zip|\b1\/4|\b1\/2|\bmidlayer/i.test(text);
}

export function inferGender(value: string | undefined, fallbackText = ""): AcquisitionGender | undefined {
  const primary = (value ?? "").toLowerCase();
  const text = `${primary} ${fallbackText}`.toLowerCase().replace(/\bthe girls\b/g, " ");
  if (/\b(women|womens|woman|ladies|female)\b/.test(primary)) return "women";
  if (/\b(men|mens|man|male)\b/.test(primary) && !/\bwomen|womens|woman\b/.test(primary)) return "men";
  if (/\b(junior|jnr|boys|girls|kids|youth)\b/.test(primary)) return "junior";
  if (/\b(women|womens|woman|ladies|female)\b/.test(text)) return "women";
  if (/\b(men|mens|man|male)\b/.test(text) && !/\bwomen|womens|woman\b/.test(text)) return "men";
  if (/\b(junior|jnr|boys|girls|kids|youth)\b/.test(text)) return "junior";
  if (/\bfor the guy\b/.test(text)) return "men";
  if (/\bfor the girl\b/.test(text)) return "women";
  return undefined;
}

export function inferCategory(text: string): string {
  if (/\bwinter|thermal|fleece|insula\b/i.test(text)) return "winter";
  if (/\blightweight|upf|sun\b/i.test(text)) return "lightweight";
  if (/\bmidlayer|mid-layer|pullover\b/i.test(text)) return "midlayers";
  return "pullovers";
}

export function matchesFilters(product: NormalisedProduct, filters: DiscoveryFilters): boolean {
  if (filters.brands.length > 0 && !filters.brands.includes(product.brandSlug)) return false;
  if (filters.genders.length > 0 && product.gender && !filters.genders.includes(product.gender)) return false;
  if (filters.categories.length > 0 && product.category && !filters.categories.includes(product.category)) return false;
  if (filters.markets.length === 1) {
    const market = filters.markets[0];
    if (!product.offers.some((offer) => offer.market === market) && product.offers.length > 0) return false;
  }
  return true;
}
