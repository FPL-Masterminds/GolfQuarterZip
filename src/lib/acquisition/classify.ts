import { inferGender, textBlob } from "@/lib/acquisition/terminology";
import type { AcquisitionGender, NormalisedProduct } from "@/lib/acquisition/types";

export type CatalogueClass = "A" | "B" | "C" | "D";

export interface ClassificationResult {
  catalogueClass: CatalogueClass;
  label: string;
  reason: string;
  golfContext: boolean;
  midlayerSignal: boolean;
}

const NOT_RELEVANT_PATTERNS = [
  /\bhoodie\b/i,
  /\bhooded\b/i,
  /\bpolo\b/i,
  /\bvests?\b/i,
  /\bgilets?\b/i,
  /\bbodywarmers?\b/i,
  /\btrousers?\b/i,
  /\bpants?\b/i,
  /\bleggings?\b/i,
  /\bshorts?\b/i,
  /\bshoes?\b/i,
  /\bcardigan\b/i,
  /\bcrew necks?\b/i,
  /\bcrewnecks?\b/i,
  /\bcrew\b/i,
  /\bv-necks?\b/i,
  /\bcowl neck\b/i,
  /\bsnap mock\b/i,
  /\bsunshirts?\b/i,
];

const RELATED_PATTERNS = [
  /\bwindshirts?\b/i,
  /\bwind shirts?\b/i,
  /\bwindwear\b/i,
  /\bshirt jackets?\b/i,
  /\bshackets?\b/i,
  /\brain jackets?\b/i,
  /\bshell jackets?\b/i,
];

const MIDLAYER_PATTERNS = [
  /\bquarter[-\s]?zips?\b/i,
  /\b1\/4[-\s]?zips?\b/i,
  /\bhalf[-\s]?zips?\b/i,
  /\b1\/2[-\s]?zips?\b/i,
  /\bmid[-\s]?layers?\b/i,
  /\bmidlayers?\b/i,
  /\bgolf pullovers?\b/i,
  /\bgolf sweaters?\b/i,
  /\bperformance sweaters?\b/i,
  /\bquarter snap\b/i,
  /\bquarter[-\s]?zippers?\b/i,
  /\b1\/4[-\s]?zippers?\b/i,
];

const ZIP_PATTERNS = [
  /\bquarter[-\s]?zips?\b/i,
  /\b1\/4[-\s]?zips?\b/i,
  /\bhalf[-\s]?zips?\b/i,
  /\b1\/2[-\s]?zips?\b/i,
  /\bmid[-\s]?layers?\b/i,
  /\bmidlayers?\b/i,
  /\bquarter snap\b/i,
  /\bquarter[-\s]?zippers?\b/i,
  /\b1\/4[-\s]?zippers?\b/i,
];

const GOLF_PATTERNS = [/\bgolf\b/i, /\bcourse\b/i, /\bgreen\b/i, /\bswing\b/i, /\brounds?\b/i];
const GOLF_BRANDS = [
  "under armour",
  "nike",
  "adidas",
  "puma",
  "callaway",
  "galvin green",
  "footjoy",
  "peter millar",
  "travismathew",
  "j.lindeberg",
  "j lindeberg",
  "zero restriction",
  "macade",
  "maelreg",
];

function hasAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((pattern) => pattern.test(text));
}

function isResearchNote(description: string | undefined): boolean {
  const text = description?.trim() ?? "";
  if (!text) return true;
  return /candidate only|affiliate programme|not confirmed|also list this style|shows style|shows KG|was not written/i.test(text);
}

export function classifyProduct(
  product: {
    name: string;
    brandName: string;
    description?: string | null;
    category?: string | null;
    material?: string | null;
    styleCode?: string | null;
  },
): ClassificationResult {
  const description = isResearchNote(product.description ?? undefined) ? "" : (product.description ?? "");
  const text = [product.brandName, product.name, product.category, description, product.material].filter(Boolean).join(" ");
  const golfContext =
    hasAny(text, GOLF_PATTERNS) ||
    /golf/i.test(product.brandName) ||
    GOLF_BRANDS.some((brand) => product.brandName.toLowerCase().includes(brand));
  const midlayerSignal = hasAny(text, MIDLAYER_PATTERNS);
  const zipInDescription = hasAny(description, ZIP_PATTERNS);
  const zipInName = hasAny(product.name, ZIP_PATTERNS);

  if (/\bsunshirts?\b/i.test(product.name) && !zipInName) {
    return {
      catalogueClass: "D",
      label: "Not relevant",
      reason: "Product is a sunshirt rather than a golf midlayer.",
      golfContext,
      midlayerSignal,
    };
  }

  if (hasAny(product.name, NOT_RELEVANT_PATTERNS) && !zipInName) {
    return {
      catalogueClass: "D",
      label: "Not relevant",
      reason: "Title or category identifies a garment outside golf midlayers.",
      golfContext,
      midlayerSignal,
    };
  }

  if (/\bbomber shirt\b/i.test(product.name) && !zipInDescription && !zipInName) {
    return {
      catalogueClass: "C",
      label: "Related golf apparel",
      reason: "Bomber shirt without confirmed quarter-zip or midlayer construction.",
      golfContext,
      midlayerSignal,
    };
  }

  if (/\bsweatshirt\b/i.test(product.name) && !/\bgolf\b/i.test(`${product.name} ${description}`)) {
    return {
      catalogueClass: "D",
      label: "Not relevant",
      reason: "Description presents a general sweatshirt rather than a golf midlayer.",
      golfContext,
      midlayerSignal,
    };
  }

  if (
    hasAny(product.name, RELATED_PATTERNS) ||
    hasAny(product.category ?? "", RELATED_PATTERNS) ||
    ((/\bjacket\b/i.test(product.name) || /\bjackets\b/i.test(product.category ?? "")) && !midlayerSignal && !zipInDescription)
  ) {
    return {
      catalogueClass: "C",
      label: "Related golf apparel",
      reason: "Garment is golf outerwear or windwear rather than a core midlayer.",
      golfContext,
      midlayerSignal,
    };
  }

  if (/\bgolf shirt\b/i.test(product.name) && !zipInDescription && !midlayerSignal) {
    return {
      catalogueClass: "D",
      label: "Not relevant",
      reason: "Product is a golf shirt without a midlayer zip or pullover construction.",
      golfContext,
      midlayerSignal,
    };
  }

  if (/\bsun protection\b/i.test(product.name) && !midlayerSignal && !zipInDescription) {
    return {
      catalogueClass: "D",
      label: "Not relevant",
      reason: "Product is a sun shirt rather than a golf midlayer.",
      golfContext,
      midlayerSignal,
    };
  }

  if (midlayerSignal && golfContext && (description || product.category)) {
    return {
      catalogueClass: "A",
      label: "Confirmed golf midlayer",
      reason: "Manufacturer title, category or description identifies a golf quarter-zip, half-zip, pullover or midlayer.",
      golfContext,
      midlayerSignal,
    };
  }

  if (midlayerSignal || /\bzip mid layer\b/i.test(text) || /\blight zip\b/i.test(product.name)) {
    return {
      catalogueClass: "B",
      label: "Likely golf midlayer",
      reason: "The garment looks like a midlayer, but golf identity or construction still needs confirmation.",
      golfContext,
      midlayerSignal,
    };
  }

  if (/\blongsleeve shirt\b|\blong-sleeve\b|\blong sleeve\b/i.test(product.name) && golfContext) {
    return {
      catalogueClass: "C",
      label: "Related golf apparel",
      reason: "Long-sleeve golf top without confirmed midlayer construction.",
      golfContext,
      midlayerSignal,
    };
  }

  return {
    catalogueClass: "D",
    label: "Not relevant",
    reason: "Available manufacturer evidence does not identify a golf midlayer.",
    golfContext,
    midlayerSignal,
  };
}

export function inferCandidateGender(input: {
  gender?: string | null;
  name: string;
  description?: string | null;
  category?: string | null;
}): AcquisitionGender | undefined {
  if (/\bwomen|womens|woman|ladies\b/i.test(input.name)) return "women";
  if (/\b(men|mens)\b/i.test(input.name) && !/\bwomen|womens\b/i.test(input.name)) return "men";
  if (input.gender === "men" || input.gender === "women" || input.gender === "junior") return input.gender;
  const text = `${input.name} ${input.category ?? ""} ${input.description ?? ""}`;
  const inferred = inferGender(input.name, text);
  if (inferred) return inferred;
  if (/\bfor the guy\b|\bdude\b|\bmenswear\b/i.test(text)) return "men";
  if (/\bfor the girl\b|\bwomenswear\b/i.test(text)) return "women";
  return undefined;
}

export function classificationBlob(
  product: Pick<NormalisedProduct, "name" | "description" | "category" | "brandName">,
): string {
  return textBlob(product);
}
