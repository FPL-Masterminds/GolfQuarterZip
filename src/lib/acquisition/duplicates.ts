import { brandIdentity, catalogueModelName, stylesCompatible } from "@/lib/acquisition/identity";
import { identityKey } from "@/lib/acquisition/normalise";
import type { DuplicateMatch, NormalisedProduct } from "@/lib/acquisition/types";

export interface DuplicateIndexItem {
  id: string;
  brandSlug: string;
  brandName?: string;
  name: string;
  styleCode?: string | null;
  gtin?: string | null;
  colour?: string | null;
  gender?: string | null;
}

function sameBrand(item: DuplicateIndexItem, product: NormalisedProduct): boolean {
  return brandIdentity(item.brandSlug, item.brandName) === brandIdentity(product.brandSlug, product.brandName);
}

function sameGender(itemGender: string | null | undefined, productGender: string | undefined): boolean {
  if (!itemGender || !productGender) return true;
  return itemGender === productGender;
}

export function findDuplicate(
  product: NormalisedProduct,
  products: DuplicateIndexItem[],
  candidates: DuplicateIndexItem[],
): DuplicateMatch {
  if (product.gtin) {
    const productHit = products.find((item) => item.gtin && item.gtin === product.gtin);
    if (productHit) return { kind: "exact", productId: productHit.id, reason: "Matching GTIN/EAN/UPC." };
    const candidateHit = candidates.find((item) => item.gtin && item.gtin === product.gtin);
    if (candidateHit) return { kind: "exact", candidateId: candidateHit.id, reason: "Matching GTIN/EAN/UPC." };
  }

  if (product.styleCode) {
    const productHit = products.find(
      (item) =>
        sameBrand(item, product) &&
        sameGender(item.gender, product.gender) &&
        stylesCompatible(product.brandSlug, item.styleCode, product.styleCode),
    );
    if (productHit) {
      return { kind: "exact", productId: productHit.id, reason: "Matching brand and manufacturer style family." };
    }
    const candidateHit = candidates.find(
      (item) =>
        sameBrand(item, product) &&
        sameGender(item.gender, product.gender) &&
        stylesCompatible(product.brandSlug, item.styleCode, product.styleCode),
    );
    if (candidateHit) {
      return { kind: "exact", candidateId: candidateHit.id, reason: "Matching brand and manufacturer style family." };
    }
  }

  const key = identityKey(product);
  const nameHit = products.find(
    (item) => identityKey({ brandSlug: brandIdentity(item.brandSlug, item.brandName), name: item.name, colour: item.colour ?? undefined }) === key,
  );
  if (nameHit) {
    return { kind: "uncertain", productId: nameHit.id, reason: "Similar brand and product name. Review before merging." };
  }
  const candidateNameHit = candidates.find(
    (item) => identityKey({ brandSlug: brandIdentity(item.brandSlug, item.brandName), name: item.name, colour: item.colour ?? undefined }) === key,
  );
  if (candidateNameHit) {
    return {
      kind: "uncertain",
      candidateId: candidateNameHit.id,
      reason: "Similar brand and product name. Review before merging.",
    };
  }

  const modelHit = products.find(
    (item) =>
      sameBrand(item, product) &&
      sameGender(item.gender, product.gender) &&
      catalogueModelName(item.name) === catalogueModelName(product.name) &&
      stylesCompatible(product.brandSlug, item.styleCode, product.styleCode),
  );
  if (modelHit) {
    return {
      kind: "exact",
      productId: modelHit.id,
      reason: "Same brand, gender and model name, with compatible or missing style codes.",
    };
  }
  const candidateModelHit = candidates.find(
    (item) =>
      sameBrand(item, product) &&
      sameGender(item.gender, product.gender) &&
      catalogueModelName(item.name) === catalogueModelName(product.name),
  );
  if (candidateModelHit) {
    if (stylesCompatible(product.brandSlug, candidateModelHit.styleCode, product.styleCode)) {
      return {
        kind: "exact",
        candidateId: candidateModelHit.id,
        reason: "Same brand, gender and model name. Treated as a colourway or market copy.",
      };
    }
    return {
      kind: "uncertain",
      candidateId: candidateModelHit.id,
      reason: "Same brand and model name, but manufacturer style codes differ. Review before merging.",
    };
  }

  return { kind: "none", reason: "No duplicate found." };
}
