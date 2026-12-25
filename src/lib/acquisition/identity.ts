import { resolveBrand, slugifyBrand } from "@/lib/acquisition/brands";
import { modelName } from "@/lib/acquisition/normalise";

export function brandIdentity(brandSlug: string | undefined, brandName?: string | null): string {
  if (brandSlug?.trim()) return brandSlug.trim();
  return resolveBrand(brandName ?? undefined)?.slug ?? slugifyBrand(brandName ?? "");
}

export function isGtinLike(value: string | null | undefined): boolean {
  return Boolean(value && /^\d{12,14}$/.test(value));
}

export function isPlaceholderStyle(value: string | null | undefined): boolean {
  if (!value) return true;
  return /^(AD|ML|PM)-/i.test(value) || value === "A1002";
}

export function styleFamily(brandSlug: string, styleCode: string | null | undefined): string | undefined {
  const style = styleCode?.trim().toUpperCase();
  if (!style || isGtinLike(style)) return undefined;
  if (brandSlug === "galvin-green") {
    if (/^C\d{12}$/.test(style) || /^C\d{11}$/.test(style)) return style.slice(0, -2);
    if (/^C\d{10}$/.test(style) || /^C\d{9}$/.test(style)) return style;
  }
  if (brandSlug === "puma" && /^\d{8}$/.test(style)) return style.slice(0, -2);
  if (brandSlug === "travismathew" && style.includes("_")) return style.split("_")[0];
  return style;
}

export function stylesCompatible(
  brandSlug: string,
  left: string | null | undefined,
  right: string | null | undefined,
): boolean {
  if (!left || !right) return true;
  if (left === right) return true;
  const leftFamily = styleFamily(brandSlug, left);
  const rightFamily = styleFamily(brandSlug, right);
  if (leftFamily && rightFamily && leftFamily === rightFamily) return true;
  if (left.startsWith(right) && /^\d{2,3}$/.test(left.slice(right.length))) return true;
  if (right.startsWith(left) && /^\d{2,3}$/.test(right.slice(left.length))) return true;
  return false;
}

export function catalogueModelName(name: string): string {
  return modelName(name)
    .replace(/[™®]/g, "")
    .replace(/half-sleeve/g, "half sleeve")
    .replace(/quarter-zip/g, "quarter zip")
    .replace(/1\/4-zip/g, "1/4 zip")
    .replace(/half-zip/g, "half zip")
    .replace(/\bgolf jacket\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function catalogueDisplayName(name: string): string {
  return name
    .replace(/\s+\/\s+[^/]+$/, "")
    .replace(/\s+-\s+[^-]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function modelIdentityKey(brandSlug: string, name: string, gender?: string | null): string {
  return `${brandSlug}::${catalogueModelName(name)}::${gender ?? "unknown"}`;
}

export function looksLikeSize(value: string | null | undefined): boolean {
  return Boolean(value && /^(XXXL|XXL|XXS|2XL|3XL|4XL|XL|XS|S|M|L|\dXL)$/i.test(value.trim()));
}
