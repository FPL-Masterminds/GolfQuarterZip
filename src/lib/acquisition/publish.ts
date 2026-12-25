import { randomUUID } from "node:crypto";
import type { ProductRecord } from "@/data/products";
import { prisma } from "@/lib/prisma";
import { saveProduct } from "@/lib/admin/save-product";
import type { ProductInput } from "@/lib/admin/product-input";
import { productToInput } from "@/lib/admin/import-partial";
import { candidateToImportRow } from "@/lib/acquisition/export";

function isProductDestination(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return !/\/collections\/|\/w\/|quarter_zip\/?$|\/golf-quarter_zip/i.test(parsed.pathname);
  } catch {
    return false;
  }
}

function emptyInput(): ProductInput {
  return {
    name: "",
    brandName: "",
    asin: "",
    amazonUkUrl: "",
    affiliateUrl: "",
    availabilityUk: "",
    retailerUrlUk: "",
    categories: [],
    gender: "men",
    price: "",
    priceCurrency: "",
    asinUs: "",
    amazonUsUrl: "",
    affiliateUrlUs: "",
    priceUs: "",
    availabilityUs: "",
    retailerUrlUs: "",
    sourceNoteUs: "",
    lastVerifiedDateUs: "",
    description: "",
    shortSummaryUk: "",
    shortSummaryUs: "",
    bestForUk: "",
    bestForUs: "",
    editorialAssessmentUk: "",
    editorialAssessmentUs: "",
    imageUrl: "",
    imageSource: "illustration",
    attributes: "",
    sourceNote: "",
    lastVerifiedDate: "",
    status: "candidate",
    fabricComposition: "",
    warmthRating: "",
    temperatureRange: "",
    weatherProtection: "",
    weightClass: "",
    fitProfile: "",
    sizeRun: "",
  };
}

export async function importApprovedCandidate(candidateId: string, options?: { publish?: boolean }) {
  const candidate = await prisma.acquisitionCandidate.findUnique({
    where: { id: candidateId },
    include: { offers: true, imageRefs: true },
  });
  if (!candidate) return { error: "Candidate not found.", status: 404 as const };
  if (candidate.status !== "approved" && candidate.status !== "imported") {
    return { error: "Approve the candidate before importing it.", status: 400 as const };
  }
  if (candidate.verificationLevel === "unverified") {
    return { error: "Unverified candidates cannot be imported into the catalogue.", status: 400 as const };
  }
  if (candidate.duplicateKind === "uncertain" && !candidate.matchedProductId) {
    return { error: "Resolve the duplicate warning before importing.", status: 400 as const };
  }
  if (candidate.gender !== "men" && candidate.gender !== "women" && candidate.gender !== "junior") {
    return { error: "Gender must be verified before importing.", status: 400 as const };
  }

  const row = candidateToImportRow(candidate);
  const matchedId = candidate.matchedProductId ?? candidate.duplicateOfProductId;
  if (matchedId) {
    const existing = await prisma.product.findUnique({ where: { id: matchedId } });
    if (!existing) return { error: "Matched product no longer exists.", status: 404 as const };
    const baseline = productToInput(existing);
    const merged = { ...baseline };
    if (!baseline.retailerUrlUk && isProductDestination(row.retailerUrlUk)) merged.retailerUrlUk = row.retailerUrlUk;
    if (!baseline.retailerUrlUs && isProductDestination(row.retailerUrlUs)) merged.retailerUrlUs = row.retailerUrlUs;
    if (!baseline.availabilityUk && row.availabilityUk) merged.availabilityUk = row.availabilityUk;
    if (!baseline.availabilityUs && row.availabilityUs) merged.availabilityUs = row.availabilityUs;
    if (!baseline.price && row.price) {
      merged.price = row.price;
      merged.priceCurrency = row.priceCurrency;
    }
    if (!baseline.priceUs && row.priceAmountUs) merged.priceUs = row.priceAmountUs;
    if (!baseline.description && row.description) merged.description = row.description;
    const saved = await saveProduct({
      id: existing.id,
      input: merged,
      partialUpdate: true,
      touchedFields: new Set(
        [
          !baseline.retailerUrlUk && isProductDestination(row.retailerUrlUk) ? "retailerUrlUk" : "",
          !baseline.retailerUrlUs && isProductDestination(row.retailerUrlUs) ? "retailerUrlUs" : "",
          !baseline.availabilityUk && row.availabilityUk ? "availabilityUk" : "",
          !baseline.availabilityUs && row.availabilityUs ? "availabilityUs" : "",
          !baseline.price && row.price ? "price" : "",
          !baseline.price && row.price ? "priceCurrency" : "",
          !baseline.priceUs && row.priceAmountUs ? "priceAmountUs" : "",
          !baseline.description && row.description ? "description" : "",
        ].filter(Boolean),
      ),
    });
    if ("error" in saved) return { error: saved.error, status: saved.status };
    await attachProductOffers(existing.id, candidate.id);
    await prisma.acquisitionCandidate.update({
      where: { id: candidate.id },
      data: { status: "imported", matchedProductId: existing.id },
    });
    return { product: saved.product, action: "updated" as const };
  }

  const slugGuess = `${row.brandName}-${row.name}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const existingBySlug = await prisma.product.findFirst({
    where: {
      gender: candidate.gender ?? undefined,
      OR: [{ slug: slugGuess }, { brandSlug: candidate.brandSlug, name: row.name }],
    },
  });
  if (existingBySlug) {
    await prisma.acquisitionCandidate.update({
      where: { id: candidate.id },
      data: { matchedProductId: existingBySlug.id, duplicateOfProductId: existingBySlug.id, duplicateKind: "exact" },
    });
    return importApprovedCandidate(candidateId, options);
  }
  const sameNameOtherGender = await prisma.product.findFirst({
    where: {
      brandSlug: candidate.brandSlug,
      name: row.name,
      gender: { not: candidate.gender ?? undefined },
    },
  });
  if (sameNameOtherGender) {
    row.name = `${candidate.gender === "women" ? "Women's" : candidate.gender === "junior" ? "Junior" : "Men's"} ${row.name}`;
    const genderedSlug = `${row.brandName}-${row.name}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const existingGendered = await prisma.product.findFirst({
      where: {
        gender: candidate.gender ?? undefined,
        OR: [{ slug: genderedSlug }, { brandSlug: candidate.brandSlug, name: row.name }],
      },
    });
    if (existingGendered) {
      await prisma.acquisitionCandidate.update({
        where: { id: candidate.id },
        data: { matchedProductId: existingGendered.id, duplicateOfProductId: existingGendered.id, duplicateKind: "exact" },
      });
      return importApprovedCandidate(candidateId, options);
    }
  }

  const input: ProductInput = {
    ...emptyInput(),
    name: row.name,
    brandName: row.brandName,
    asin: row.asin,
    amazonUkUrl: row.amazonUkUrl,
    availabilityUk: row.availabilityUk,
    retailerUrlUk: row.retailerUrlUk,
    categories: [
      candidate.gender === "women" ? "womens" : candidate.gender === "junior" ? "junior" : "mens",
      candidate.category === "lightweight" || candidate.category === "winter" || candidate.category === "pullovers"
        ? candidate.category
        : "midlayers",
    ],
    gender: candidate.gender ?? "",
    price: row.price,
    priceCurrency: row.priceCurrency,
    asinUs: row.asinUs,
    amazonUsUrl: row.amazonUsUrl,
    priceUs: row.priceAmountUs,
    availabilityUs: row.availabilityUs,
    retailerUrlUs: row.retailerUrlUs,
    description: row.description,
    attributes: row.attributes,
    sourceNote: row.sourceNote,
    sourceNoteUs: row.sourceNoteUs,
    fabricComposition: row.fabricComposition,
    status: "candidate",
    imageSource: "illustration",
  };

  const saved = await saveProduct({ input, publish: false });
  if ("error" in saved) return { error: saved.error, status: saved.status };

  const record = saved.product.record as unknown as ProductRecord;
  await prisma.product.update({
    where: { id: saved.product.id },
    data: {
      styleCode: candidate.styleCode,
      gtin: candidate.gtin,
      catalogueLevel: candidate.catalogueLevel,
      verificationLevel: candidate.verificationLevel,
      record: JSON.parse(
        JSON.stringify({
          ...record,
          styleCode: candidate.styleCode ?? record.styleCode,
        }),
      ),
    },
  });
  await attachProductOffers(saved.product.id, candidate.id);
  await prisma.acquisitionCandidate.update({
    where: { id: candidate.id },
    data: { status: "imported", matchedProductId: saved.product.id },
  });

  if (options?.publish) {
    return { error: "Publishing happens from the product editor after review.", status: 400 as const };
  }
  return { product: saved.product, action: "created" as const };
}

async function attachProductOffers(productId: string, candidateId: string) {
  const offers = await prisma.retailerOffer.findMany({ where: { candidateId } });
  for (const offer of offers) {
    await prisma.retailerOffer.create({
      data: {
        id: randomUUID(),
        productId,
        retailer: offer.retailer,
        market: offer.market,
        productUrl: offer.productUrl,
        affiliateUrl: offer.affiliateUrl,
        retailerSku: offer.retailerSku,
        asin: offer.asin,
        priceAmount: offer.priceAmount,
        currency: offer.currency,
        availability: offer.availability,
        sourceName: offer.sourceName,
        sourceUrl: offer.sourceUrl,
        lastSeenAt: offer.lastSeenAt,
      },
    });
  }
  const images = await prisma.productImageRef.findMany({ where: { candidateId } });
  for (const image of images) {
    await prisma.productImageRef.create({
      data: {
        id: randomUUID(),
        productId,
        url: image.url,
        sourceName: image.sourceName,
        licence: image.licence,
        displayAllowed: image.displayAllowed,
      },
    });
  }
}
