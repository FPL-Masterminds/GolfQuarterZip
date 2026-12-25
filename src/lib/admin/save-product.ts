import { revalidatePath } from "next/cache";
import type { ProductRecord } from "@/data/products";
import { prisma } from "@/lib/prisma";
import { PROTECTED_PUBLIC_SLUGS } from "@/lib/admin/protected-products";
import { productToInput } from "@/lib/admin/import-partial";
import { toPublicRecord, validateProductInput, type ProductInput } from "@/lib/admin/product-input";
import type { ImportCsvField } from "@/lib/admin/import-partial";
import type { PublicationStatus } from "@/lib/admin/categories";

function refreshPublicPages() {
  const paths = [
    "/",
    "/products",
    "/brands",
    "/about",
    "/sitemap.xml",
    "/best-golf-quarter-zips",
    "/best-mens-golf-quarter-zips",
    "/best-womens-golf-quarter-zips",
    "/affordable-golf-quarter-zips",
    "/premium-golf-quarter-zips",
    "/lightweight-golf-quarter-zips",
    "/golf-quarter-zips-for-winter",
    "/us",
    "/us/products",
  ];
  for (const path of paths) {
    try {
      revalidatePath(path);
    } catch {
      // Scripted unpublished imports run outside a Next.js request.
    }
  }
}

function revalidateProductPaths(slug: string) {
  try {
    revalidatePath(`/products/${slug}`);
    revalidatePath(`/us/products/${slug}`);
  } catch {
    // Scripted unpublished imports run outside a Next.js request.
  }
}

export async function findDuplicate(input: {
  asin: string | null;
  amazonUkUrl: string | null;
  asinUs?: string | null;
  amazonUsUrl?: string | null;
  slug: string;
  ignoreId?: string;
}) {
  const clauses: Record<string, string>[] = [{ slug: input.slug }];
  if (input.asin) clauses.push({ asin: input.asin });
  if (input.amazonUkUrl) clauses.push({ amazonUkUrl: input.amazonUkUrl });
  if (input.asinUs) clauses.push({ asinUs: input.asinUs });
  if (input.amazonUsUrl) clauses.push({ amazonUsUrl: input.amazonUsUrl });
  return prisma.product.findFirst({
    where: {
      AND: [{ OR: clauses }, input.ignoreId ? { id: { not: input.ignoreId } } : {}],
    },
  });
}

function mergeUsColumns(
  existing: Awaited<ReturnType<typeof prisma.product.findUnique>>,
  next: NonNullable<ReturnType<typeof validateProductInput>["value"]>["usCommerce"],
  partial: boolean,
  touched?: ReadonlySet<string | ImportCsvField>,
) {
  const touch = (field: string) => Boolean(touched?.has(field as ImportCsvField) || touched?.has(field));
  if (!partial || !touched) {
    return {
      asinUs: next.asinUs,
      amazonUsUrl: next.amazonUsUrl,
      affiliateUrlUs: next.affiliateUrlUs,
      priceAmountUs: next.priceAmountUs,
      availabilityUs: next.availabilityUs,
      retailerUrlUs: next.retailerUrlUs,
      sourceNoteUs: next.sourceNoteUs,
      lastVerifiedDateUs: next.lastVerifiedDateUs,
    };
  }
  return {
    asinUs: touch("asinUs") ? next.asinUs : existing?.asinUs ?? null,
    amazonUsUrl: touch("amazonUsUrl") ? next.amazonUsUrl : existing?.amazonUsUrl ?? null,
    affiliateUrlUs: touch("affiliateUrlUs") ? next.affiliateUrlUs : existing?.affiliateUrlUs ?? null,
    priceAmountUs:
      touch("priceUs") || touch("priceAmountUs")
        ? next.priceAmountUs
        : existing?.priceAmountUs ?? null,
    availabilityUs: touch("availabilityUs") ? next.availabilityUs : existing?.availabilityUs ?? null,
    retailerUrlUs: touch("retailerUrlUs") ? next.retailerUrlUs : existing?.retailerUrlUs ?? null,
    sourceNoteUs: touch("sourceNoteUs") ? next.sourceNoteUs : existing?.sourceNoteUs ?? null,
    lastVerifiedDateUs: touch("lastVerifiedDateUs")
      ? next.lastVerifiedDateUs
      : existing?.lastVerifiedDateUs ?? null,
  };
}

function mergeUkColumns(
  existing: Awaited<ReturnType<typeof prisma.product.findUnique>>,
  value: NonNullable<ReturnType<typeof validateProductInput>["value"]>,
  partial: boolean,
  touched?: ReadonlySet<string | ImportCsvField>,
) {
  const touch = (field: string) => Boolean(touched?.has(field as ImportCsvField) || touched?.has(field));
  if (!partial || !touched) {
    return {
      asin: value.asin,
      amazonUkUrl: value.amazonUkUrl,
      affiliateUrl: value.affiliateUrl,
      priceAmount: value.priceAmount,
      priceCurrency: value.priceCurrency,
      availabilityUk: value.availabilityUk,
      retailerUrlUk: value.retailerUrlUk,
      sourceNote: value.sourceNote,
      lastVerifiedDate: value.lastVerifiedDate,
    };
  }
  const ukPriceTouched = touch("price") || touch("priceCurrency");
  return {
    asin:
      touch("asin") || touch("amazonUkUrl") || touch("affiliateUrl")
        ? value.asin
        : existing?.asin ?? null,
    amazonUkUrl:
      touch("amazonUkUrl") || touch("asin") ? value.amazonUkUrl : existing?.amazonUkUrl ?? null,
    affiliateUrl:
      touch("affiliateUrl") || touch("asin") || touch("amazonUkUrl")
        ? value.affiliateUrl
        : existing?.affiliateUrl ?? null,
    priceAmount: ukPriceTouched ? value.priceAmount : existing?.priceAmount ?? null,
    priceCurrency: ukPriceTouched ? value.priceCurrency : existing?.priceCurrency ?? null,
    availabilityUk: touch("availabilityUk") ? value.availabilityUk : existing?.availabilityUk ?? null,
    retailerUrlUk: touch("retailerUrlUk") ? value.retailerUrlUk : existing?.retailerUrlUk ?? null,
    sourceNote: touch("sourceNote") ? value.sourceNote : existing?.sourceNote ?? null,
    lastVerifiedDate: touch("lastVerifiedDate") ? value.lastVerifiedDate : existing?.lastVerifiedDate ?? null,
  };
}

function normalizeTouchedFields(touched?: ReadonlySet<string | ImportCsvField>) {
  if (!touched) return touched;
  const next = new Set<string | ImportCsvField>(touched);
  if (next.has("priceAmountUs")) next.add("priceUs");
  return next;
}

export async function saveProduct(options: {
  id?: string;
  input: ProductInput;
  publish?: boolean;
  partialUpdate?: boolean;
  touchedFields?: ReadonlySet<string | ImportCsvField>;
}) {
  const touchedFields = normalizeTouchedFields(options.touchedFields);
  const existing = options.id ? await prisma.product.findUnique({ where: { id: options.id } }) : null;
  if (options.id && !existing) return { error: "Product not found.", status: 404 };

  const alreadyPublicWithoutAsin = existing?.status === "published" && !existing.asin;
  const partialUpdate = Boolean(options.partialUpdate && existing);
  const publishing =
    Boolean(options.publish || options.input.status === "published") &&
    !alreadyPublicWithoutAsin &&
    !partialUpdate;
  const checked = validateProductInput(options.input, {
    publishing,
    partialUpdate,
    touchedFields,
  });
  if (!checked.value) return { error: checked.errors.join(" "), status: 400 };

  const duplicate = await findDuplicate({
    asin: checked.value.asin,
    amazonUkUrl: checked.value.amazonUkUrl,
    asinUs: checked.value.usCommerce.asinUs,
    amazonUsUrl: checked.value.usCommerce.amazonUsUrl,
    slug: existing?.slug ?? checked.value.slug,
    ignoreId: existing?.id,
  });
  if (duplicate) {
    return {
      error: `This matches an existing product: ${duplicate.brandName} ${duplicate.name}. Nothing was overwritten.`,
      status: 409,
      duplicateId: duplicate.id,
    };
  }

  const id = existing?.id ?? `admin-${checked.value.slug}`;
  const previous = existing ? (existing.record as unknown as ProductRecord) : undefined;
  const status: PublicationStatus = partialUpdate
    ? (existing!.status as PublicationStatus)
    : options.publish || options.input.status === "published"
      ? "published"
      : checked.value.status;
  if (status !== "published" && previous && PROTECTED_PUBLIC_SLUGS.has(previous.slug)) {
    return {
      error: "This product is used on the homepage or runway, so it cannot be unpublished.",
      status: 409,
    };
  }

  const ukColumns = mergeUkColumns(existing, checked.value, partialUpdate, touchedFields);
  const usColumns = mergeUsColumns(existing, checked.value.usCommerce, partialUpdate, touchedFields);

  const record = toPublicRecord(id, checked.value, previous, options.input);
  const data = {
    slug: record.slug,
    name: checked.value.name,
    brandSlug: checked.value.brandSlug,
    brandName: checked.value.brandName,
    gender: checked.value.gender,
    status,
    categories: checked.value.categories,
    ...ukColumns,
    ...usColumns,
    description: checked.value.description,
    imageUrl: checked.value.imageUrl,
    imageSource: checked.value.imageSource ?? existing?.imageSource ?? "illustration",
    record: JSON.parse(JSON.stringify(record)),
  };

  const saved = existing
    ? await prisma.product.update({ where: { id }, data })
    : await prisma.product.create({ data: { id, ...data } });

  refreshPublicPages();
  revalidateProductPaths(saved.slug);
  return { product: saved };
}

export async function setProductStatus(id: string, status: PublicationStatus) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return { error: "Product not found.", status: 404 };
  if (status !== "published" && PROTECTED_PUBLIC_SLUGS.has(existing.slug)) {
    return {
      error: "This product is used on the homepage or runway, so it cannot be unpublished.",
      status: 409,
    };
  }
  if (status === "published") {
    return saveProduct({ id, input: productToInput(existing), publish: true });
  }
  const saved = await prisma.product.update({ where: { id }, data: { status } });
  refreshPublicPages();
  revalidateProductPaths(saved.slug);
  return { product: saved };
}