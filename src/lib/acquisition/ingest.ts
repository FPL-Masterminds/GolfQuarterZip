import { randomUUID } from "node:crypto";
import type { ProductRecord } from "@/data/products";
import { prisma } from "@/lib/prisma";
import { mapTableToProducts } from "@/lib/acquisition/adapters";
import { scoreProduct } from "@/lib/acquisition/confidence";
import { findDuplicate, type DuplicateIndexItem } from "@/lib/acquisition/duplicates";
import { mergeOffers } from "@/lib/acquisition/normalise";
import type { DiscoveryFilters, FeedNetwork, NormalisedProduct } from "@/lib/acquisition/types";
import type { ParsedTable } from "@/lib/acquisition/parsers";

const BATCH_SIZE = 40;

function productIndex(rows: Array<{ id: string; brandSlug: string; brandName: string; name: string; styleCode: string | null; gtin: string | null; record: unknown }>): DuplicateIndexItem[] {
  return rows.map((row) => {
    const record = row.record as ProductRecord;
    return {
      id: row.id,
      brandSlug: row.brandSlug || String(record.brandSlug ?? ""),
      brandName: row.brandName || record.brandName,
      name: row.name,
      styleCode: row.styleCode ?? record.styleCode ?? null,
      gtin: row.gtin ?? null,
    };
  });
}

async function loadIndexes() {
  const [products, candidates] = await Promise.all([
    prisma.product.findMany({
      select: { id: true, brandSlug: true, brandName: true, name: true, styleCode: true, gtin: true, record: true },
    }),
    prisma.acquisitionCandidate.findMany({
      where: { status: { in: ["review", "approved"] } },
      select: { id: true, brandSlug: true, brandName: true, name: true, styleCode: true, gtin: true, colour: true },
    }),
  ]);
  return {
    products: productIndex(products),
    candidates: candidates.map((row) => ({
      id: row.id,
      brandSlug: row.brandSlug,
      brandName: row.brandName,
      name: row.name,
      styleCode: row.styleCode,
      gtin: row.gtin,
      colour: row.colour,
    })),
  };
}

async function attachOffersAndImages(candidateId: string, product: NormalisedProduct) {
  for (const offer of product.offers) {
    await prisma.retailerOffer.create({
      data: {
        id: randomUUID(),
        candidateId,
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
        lastSeenAt: new Date(),
      },
    });
  }
  for (const image of product.images) {
    await prisma.productImageRef.create({
      data: {
        id: randomUUID(),
        candidateId,
        url: image.url,
        sourceName: image.sourceName,
        licence: image.licence,
        displayAllowed: image.displayAllowed,
      },
    });
  }
}

export async function ingestNormalisedProducts(options: {
  products: NormalisedProduct[];
  sourceName: string;
}): Promise<{ created: number; duplicates: number; updated: number }> {
  const indexes = await loadIndexes();
  let created = 0;
  let duplicates = 0;
  let updated = 0;

  for (const product of options.products) {
    const confidence = scoreProduct(product);
    const duplicate = findDuplicate(product, indexes.products, indexes.candidates);

    if (duplicate.kind === "exact" && duplicate.candidateId) {
      const existing = await prisma.acquisitionCandidate.findUnique({ where: { id: duplicate.candidateId } });
      if (existing) {
        const payload = existing.payload as unknown as NormalisedProduct;
        const mergedOffers = mergeOffers(payload.offers ?? [], product.offers);
        await prisma.acquisitionCandidate.update({
          where: { id: existing.id },
          data: {
            ukAvailable: existing.ukAvailable || product.offers.some((offer) => offer.market === "UK"),
            usAvailable: existing.usAvailable || product.offers.some((offer) => offer.market === "US"),
            payload: JSON.parse(JSON.stringify({ ...payload, offers: mergedOffers })),
          },
        });
        await attachOffersAndImages(existing.id, { ...product, images: product.images });
        updated += 1;
        duplicates += 1;
        continue;
      }
    }

    const id = randomUUID();
    await prisma.acquisitionCandidate.create({
      data: {
        id,
        status: "review",
        name: product.name,
        brandName: product.brandName,
        brandSlug: product.brandSlug,
        styleCode: product.styleCode ?? null,
        sku: product.sku ?? null,
        gtin: product.gtin ?? null,
        gender: product.gender ?? null,
        category: product.category ?? null,
        description: product.description ?? null,
        colour: product.colour ?? null,
        material: product.material ?? null,
        confidenceScore: confidence.score,
        verificationLevel: confidence.verificationLevel,
        catalogueLevel: 1,
        duplicateKind: duplicate.kind,
        duplicateOfProductId: duplicate.productId,
        duplicateOfCandidateId: duplicate.candidateId,
        matchedProductId: duplicate.kind === "exact" ? duplicate.productId : undefined,
        ukAvailable: product.offers.some((offer) => offer.market === "UK"),
        usAvailable: product.offers.some((offer) => offer.market === "US"),
        amazonAsinUk: product.amazonAsinUk ?? null,
        amazonAsinUs: product.amazonAsinUs ?? null,
        imageStatus: product.images.some((image) => image.displayAllowed)
          ? "authorised"
          : product.images.length > 0
            ? "unconfirmed"
            : "none",
        completeness: confidence.completeness,
        sourceName: options.sourceName,
        sourceUrl: product.sourceUrl ?? null,
        provenance: JSON.parse(JSON.stringify(product.provenance)),
        payload: JSON.parse(JSON.stringify(product)),
      },
    });
    await attachOffersAndImages(id, product);
    indexes.candidates.push({
      id,
      brandSlug: product.brandSlug,
      brandName: product.brandName,
      name: product.name,
      styleCode: product.styleCode ?? null,
      gtin: product.gtin ?? null,
      colour: product.colour ?? null,
    });
    created += 1;
    if (duplicate.kind !== "none") duplicates += 1;
  }

  return { created, duplicates, updated };
}

export async function processFeedBatch(options: {
  table: ParsedTable;
  offset: number;
  network: FeedNetwork;
  mapping: Record<string, string>;
  sourceName: string;
  defaultMarket?: "UK" | "US";
  filters: DiscoveryFilters;
}): Promise<{
  processed: number;
  done: boolean;
  created: number;
  duplicates: number;
  rejected: Array<{ row: number; reason: string }>;
}> {
  const sliceRows = options.table.rows.slice(options.offset, options.offset + BATCH_SIZE);
  const mapped = mapTableToProducts({
    table: { headers: options.table.headers, rows: sliceRows },
    network: options.network,
    mapping: options.mapping,
    sourceName: options.sourceName,
    defaultMarket: options.defaultMarket,
    filters: options.filters,
  });
  const ingested = await ingestNormalisedProducts({ products: mapped.products, sourceName: options.sourceName });
  const processed = options.offset + sliceRows.length;
  return {
    processed,
    done: processed >= options.table.rows.length,
    created: ingested.created,
    duplicates: ingested.duplicates,
    rejected: mapped.rejected.map((item) => ({ ...item, row: item.row + options.offset })),
  };
}

export async function rematchReviewCandidates() {
  const indexes = await loadIndexes();
  const candidates = await prisma.acquisitionCandidate.findMany({
    where: { status: "review" },
  });
  let updated = 0;
  for (const candidate of candidates) {
    const payload = candidate.payload as unknown as NormalisedProduct;
    const duplicate = findDuplicate(
      {
        ...payload,
        name: candidate.name,
        brandName: candidate.brandName,
        brandSlug: candidate.brandSlug,
        styleCode: candidate.styleCode ?? undefined,
        gtin: candidate.gtin ?? undefined,
        colour: candidate.colour ?? undefined,
        offers: payload.offers ?? [],
        images: payload.images ?? [],
        provenance: payload.provenance ?? [],
        raw: payload.raw ?? {},
        sourceName: candidate.sourceName,
      },
      indexes.products,
      indexes.candidates.filter((item) => item.id !== candidate.id),
    );
    if (
      duplicate.kind !== (candidate.duplicateKind ?? "none") ||
      (duplicate.productId ?? null) !== candidate.duplicateOfProductId ||
      (duplicate.candidateId ?? null) !== candidate.duplicateOfCandidateId
    ) {
      await prisma.acquisitionCandidate.update({
        where: { id: candidate.id },
        data: {
          duplicateKind: duplicate.kind,
          duplicateOfProductId: duplicate.productId ?? null,
          duplicateOfCandidateId: duplicate.candidateId ?? null,
          matchedProductId: duplicate.kind === "exact" ? duplicate.productId ?? candidate.matchedProductId : candidate.matchedProductId,
        },
      });
      updated += 1;
    }
  }
  return { updated, total: candidates.length };
}

export { BATCH_SIZE };
