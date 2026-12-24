import { revalidatePath } from "next/cache";
import type { ProductRecord } from "@/data/products";
import { prisma } from "@/lib/prisma";
import { PROTECTED_PUBLIC_SLUGS } from "@/lib/admin/protected-products";
import { toPublicRecord, validateProductInput, type ProductInput } from "@/lib/admin/product-input";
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
  ];
  for (const path of paths) revalidatePath(path);
}

export async function findDuplicate(input: { asin: string | null; amazonUkUrl: string | null; slug: string; ignoreId?: string }) {
  const clauses = [];
  if (input.asin) clauses.push({ asin: input.asin });
  if (input.amazonUkUrl) clauses.push({ amazonUkUrl: input.amazonUkUrl });
  clauses.push({ slug: input.slug });
  return prisma.product.findFirst({
    where: {
      AND: [{ OR: clauses }, input.ignoreId ? { id: { not: input.ignoreId } } : {}],
    },
  });
}

export async function saveProduct(options: {
  id?: string;
  input: ProductInput;
  publish?: boolean;
  partialUpdate?: boolean;
  touchedFields?: ReadonlySet<string>;
}) {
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
    touchedFields: options.touchedFields,
  });
  if (!checked.value) return { error: checked.errors.join(" "), status: 400 };

  const duplicate = await findDuplicate({
    asin: checked.value.asin,
    amazonUkUrl: checked.value.amazonUkUrl,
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

  const record = toPublicRecord(id, { ...checked.value, status }, previous);
  const data = {
    slug: record.slug,
    name: checked.value.name,
    brandSlug: checked.value.brandSlug,
    brandName: checked.value.brandName,
    gender: checked.value.gender,
    status,
    categories: checked.value.categories,
    asin: checked.value.asin,
    amazonUkUrl: checked.value.amazonUkUrl,
    affiliateUrl: checked.value.affiliateUrl,
    priceAmount: checked.value.priceAmount,
    priceCurrency: checked.value.priceCurrency,
    description: checked.value.description,
    imageUrl: checked.value.imageUrl,
    imageSource: checked.value.imageSource ?? existing?.imageSource ?? "illustration",
    lastVerifiedDate: checked.value.lastVerifiedDate,
    sourceNote: checked.value.sourceNote,
    record: JSON.parse(JSON.stringify(record)),
  };

  const saved = existing
    ? await prisma.product.update({ where: { id }, data })
    : await prisma.product.create({ data: { id, ...data } });

  refreshPublicPages();
  revalidatePath(`/products/${saved.slug}`);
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
    const record = existing.record as unknown as ProductRecord;
    const input: ProductInput = {
      name: existing.name,
      brandName: existing.brandName,
      asin: existing.asin ?? "",
      amazonUkUrl: existing.amazonUkUrl ?? "",
      affiliateUrl: existing.affiliateUrl ?? "",
      categories: existing.categories,
      gender: existing.gender,
      price: existing.priceAmount?.toString() ?? "",
      priceCurrency: existing.priceCurrency ?? "",
      description: existing.description ?? "",
      imageUrl: existing.imageUrl ?? "",
      imageSource: existing.imageSource ?? "",
      attributes: record.manufacturerSpecs?.join("\n") ?? "",
      sourceNote: existing.sourceNote ?? "",
      lastVerifiedDate: existing.lastVerifiedDate ?? "",
      status: "published",
      fabricComposition: record.fabricComposition ?? "",
      warmthRating: record.warmthRating?.toString() ?? "",
      temperatureRange: record.temperatureRange ?? "",
      weatherProtection: record.weatherProtection ?? "",
      weightClass: record.weightClass ?? "",
      fitProfile: record.fitProfile ?? "",
      sizeRun: record.sizeRun ?? "",
    };
    return saveProduct({ id, input, publish: true });
  }

  const saved = await prisma.product.update({ where: { id }, data: { status } });
  refreshPublicPages();
  revalidatePath(`/products/${saved.slug}`);
  return { product: saved };
}
