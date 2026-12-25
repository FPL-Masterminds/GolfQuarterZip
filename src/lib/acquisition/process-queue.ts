import { randomUUID } from "node:crypto";
import type { AcquisitionCandidate, Product, RetailerOffer } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { classifyProduct, inferCandidateGender, type CatalogueClass } from "@/lib/acquisition/classify";
import { confidenceBand, scoreProduct } from "@/lib/acquisition/confidence";
import {
  brandIdentity,
  catalogueDisplayName,
  catalogueModelName,
  looksLikeSize,
  styleFamily,
  stylesCompatible,
  isGtinLike,
} from "@/lib/acquisition/identity";
import { mergeOffers } from "@/lib/acquisition/normalise";
import { importApprovedCandidate } from "@/lib/acquisition/publish";
import { recordAcquisitionImport } from "@/lib/acquisition/history";
import type { FieldProvenance, NormalisedOffer, NormalisedProduct } from "@/lib/acquisition/types";

type CandidateRow = AcquisitionCandidate & { offers: RetailerOffer[] };

export interface MergeDecision {
  groupKey: string;
  canonicalId: string;
  memberIds: string[];
  reason: string;
  matchedProductId?: string;
}

export interface ProcessedCandidate {
  id: string;
  brandName: string;
  name: string;
  styleCode: string | null;
  catalogueClass: CatalogueClass;
  classLabel: string;
  classReason: string;
  score: number;
  band: string;
  gender: string | null;
  action: "approve" | "review" | "reject" | "merge";
  reason: string;
  matchedProductId?: string;
  sourceUrl: string | null;
}

export interface ProcessQueueReport {
  initialCandidates: number;
  distinctModels: number;
  confirmed: number;
  likely: number;
  related: number;
  rejected: number;
  exactDuplicates: number;
  colourwayGroups: number;
  marketMatches: number;
  existingProductMatches: number;
  autoApproved: number;
  imported: number;
  created: number;
  updated: number;
  remainingReview: number;
  retailerDestinations: number;
  amazonMatches: number;
  missingCommercial: number;
  mergeDecisions: MergeDecision[];
  importedProducts: Array<{ id: string; name: string; brandName: string; sourceUrl: string | null; action: string; productId?: string }>;
  exceptions: ProcessedCandidate[];
  processed: ProcessedCandidate[];
}

function asProduct(candidate: CandidateRow): NormalisedProduct {
  const payload = candidate.payload as unknown as Partial<NormalisedProduct>;
  return {
    name: candidate.name,
    brandName: candidate.brandName,
    brandSlug: candidate.brandSlug,
    styleCode: candidate.styleCode ?? undefined,
    sku: candidate.sku ?? undefined,
    gtin: candidate.gtin ?? undefined,
    gender: candidate.gender === "men" || candidate.gender === "women" || candidate.gender === "junior" ? candidate.gender : undefined,
    category: candidate.category ?? undefined,
    description: candidate.description ?? undefined,
    colour: looksLikeSize(candidate.colour) ? undefined : candidate.colour ?? undefined,
    material: candidate.material ?? undefined,
    offers: candidate.offers.map((offer) => ({
      retailer: offer.retailer,
      market: offer.market === "UK" ? "UK" : "US",
      productUrl: offer.productUrl ?? undefined,
      affiliateUrl: offer.affiliateUrl ?? undefined,
      retailerSku: offer.retailerSku ?? undefined,
      asin: offer.asin ?? undefined,
      priceAmount: offer.priceAmount ?? undefined,
      currency: offer.currency ?? undefined,
      availability: offer.availability ?? undefined,
      sourceName: offer.sourceName ?? candidate.sourceName,
      sourceUrl: offer.sourceUrl ?? undefined,
    })),
    images: [],
    amazonAsinUk: candidate.amazonAsinUk ?? undefined,
    amazonAsinUs: candidate.amazonAsinUs ?? undefined,
    sourceName: candidate.sourceName,
    sourceUrl: candidate.sourceUrl ?? undefined,
    provenance: Array.isArray(candidate.provenance) ? (candidate.provenance as unknown as FieldProvenance[]) : [],
    raw: payload.raw ?? {},
  };
}

function sourceRank(candidate: CandidateRow): number {
  if (/official manufacturer shopify/i.test(candidate.sourceName)) return 3;
  if (/official-manufacturer/i.test(candidate.sourceName)) return 2;
  return 1;
}

function pickCanonical(members: CandidateRow[]): CandidateRow {
  return [...members].sort((left, right) => {
    const rank = sourceRank(right) - sourceRank(left);
    if (rank) return rank;
    const description = (right.description?.length ?? 0) - (left.description?.length ?? 0);
    if (description) return description;
    return Number(right.ukAvailable) + Number(right.usAvailable) - Number(left.ukAvailable) - Number(left.usAvailable);
  })[0]!;
}

class UnionFind {
  private parent = new Map<string, string>();

  add(id: string) {
    if (!this.parent.has(id)) this.parent.set(id, id);
  }

  find(id: string): string {
    const parent = this.parent.get(id) ?? id;
    if (parent !== id) {
      const root = this.find(parent);
      this.parent.set(id, root);
      return root;
    }
    return id;
  }

  union(left: string, right: string) {
    const a = this.find(left);
    const b = this.find(right);
    if (a !== b) this.parent.set(b, a);
  }
}

function findExistingProduct(candidate: CandidateRow, products: Product[]): Product | undefined {
  const brand = brandIdentity(candidate.brandSlug, candidate.brandName);
  const gender = candidate.gender;
  const byStyle = products.find((product) => {
    const productBrand = brandIdentity(product.brandSlug, product.brandName);
    if (productBrand !== brand) return false;
    if (gender && product.gender && gender !== product.gender) return false;
    return stylesCompatible(brand, product.styleCode, candidate.styleCode);
  });
  if (byStyle && candidate.styleCode && byStyle.styleCode) return byStyle;

  return products.find((product) => {
    const productBrand = brandIdentity(product.brandSlug, product.brandName);
    if (productBrand !== brand) return false;
    if (gender && product.gender && gender !== product.gender) return false;
    if (catalogueModelName(product.name) !== catalogueModelName(candidate.name)) return false;
    return stylesCompatible(brand, product.styleCode, candidate.styleCode);
  });
}

async function fetchOfficialGender(candidate: CandidateRow): Promise<string | null> {
  const url = candidate.sourceUrl ?? candidate.offers.find((offer) => offer.productUrl)?.productUrl;
  if (!url) return null;
  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      headers: { "User-Agent": "GolfQuarterZipCatalogueVerifier/1.0" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const html = await response.text();
    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1] ?? "";
    const ogTitle = html.match(/property=["']og:title["'][^>]*content=["']([^"']+)["']/i)?.[1] ?? "";
    const genderMeta = html.match(/"gender"\s*:\s*"([^"]+)"/i)?.[1] ?? html.match(/gender_(men|women|unisex)/i)?.[1] ?? "";
    const fromPage = inferCandidateGender({
      name: `${candidate.name} ${title} ${ogTitle}`,
      description: genderMeta,
      category: candidate.category,
    });
    if (fromPage) return fromPage;
    const jsonUrl = url.replace(/\/?$/, "") + ".json";
    const jsonResponse = await fetch(jsonUrl, {
      headers: { "User-Agent": "GolfQuarterZipCatalogueVerifier/1.0" },
      signal: AbortSignal.timeout(8000),
    });
    if (jsonResponse.ok) {
      const payload = (await jsonResponse.json()) as { product?: { tags?: string } };
      const tags = payload.product?.tags ?? "";
      if (/\bgender_men\b|\bmens-/i.test(tags)) return "men";
      if (/\bgender_women\b|\bwomens-/i.test(tags)) return "women";
    }
    if (/travismathew\.com\/products\//i.test(url)) {
      const handle = url.split("/products/")[1]?.split(/[/?#]/)[0];
      if (handle) {
        const mens = await fetch("https://travismathew.com/collections/mens-quarter-zips/products.json?limit=250", {
          headers: { "User-Agent": "GolfQuarterZipCatalogueVerifier/1.0" },
          signal: AbortSignal.timeout(8000),
        });
        if (mens.ok) {
          const payload = (await mens.json()) as { products?: Array<{ handle?: string }> };
          if (payload.products?.some((product) => product.handle === handle)) return "men";
        }
        const womens = await fetch("https://travismathew.com/collections/women/products.json?limit=250", {
          headers: { "User-Agent": "GolfQuarterZipCatalogueVerifier/1.0" },
          signal: AbortSignal.timeout(8000),
        });
        if (womens.ok) {
          const payload = (await womens.json()) as { products?: Array<{ handle?: string }> };
          if (payload.products?.some((product) => product.handle === handle)) return "women";
        }
      }
    }
    return null;
  } catch {
    return null;
  }
}

async function enrichManufacturerMarkets(candidate: CandidateRow): Promise<void> {
  const source = candidate.sourceUrl ?? candidate.offers.find((offer) => offer.productUrl)?.productUrl;
  if (!source) return;
  const attempts: Array<{ market: "UK" | "US"; url: string }> = [];
  if (!candidate.ukAvailable) {
    if (source.includes("galvingreen.com/products/")) {
      attempts.push({ market: "UK", url: source.replace("galvingreen.com/products/", "galvingreen.com/en-gb/products/") });
    }
    if (source.includes("underarmour.com/en-us/")) {
      attempts.push({ market: "UK", url: source.replace("underarmour.com/en-us/", "underarmour.co.uk/en-gb/") });
    }
  }
  if (!candidate.usAvailable) {
    if (source.includes("galvingreen.com/en-gb/products/")) {
      attempts.push({ market: "US", url: source.replace("galvingreen.com/en-gb/products/", "galvingreen.com/products/") });
    }
    if (source.includes("underarmour.co.uk/en-gb/")) {
      attempts.push({ market: "US", url: source.replace("underarmour.co.uk/en-gb/", "underarmour.com/en-us/") });
    }
  }

  for (const attempt of attempts) {
    try {
      const response = await fetch(attempt.url, {
        method: "GET",
        redirect: "follow",
        headers: { "User-Agent": "GolfQuarterZipCatalogueVerifier/1.0" },
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) continue;
      const html = await response.text();
      const title = html.match(/<title>([^<]+)<\/title>/i)?.[1] ?? "";
      const model = catalogueModelName(candidate.name).split(" ").slice(0, 2).join(" ");
      if (model && !title.toLowerCase().includes(model.split(" ")[0] ?? "")) continue;
      const existing = candidate.offers.find((offer) => offer.market === attempt.market && offer.productUrl === attempt.url);
      if (existing) continue;
      await prisma.retailerOffer.create({
        data: {
          id: randomUUID(),
          candidateId: candidate.id,
          retailer: candidate.brandName,
          market: attempt.market,
          productUrl: attempt.url,
          sourceName: "Official manufacturer market check",
          sourceUrl: attempt.url,
          lastSeenAt: new Date(),
        },
      });
      await prisma.acquisitionCandidate.update({
        where: { id: candidate.id },
        data: attempt.market === "UK" ? { ukAvailable: true } : { usAvailable: true },
      });
    } catch {
      // Keep the manufacturer product even if the alternate market page cannot be confirmed.
    }
  }
}

export async function processAcquisitionQueue(options?: { apply?: boolean; enrich?: boolean }): Promise<ProcessQueueReport> {
  const apply = options?.apply ?? false;
  const [candidates, products] = await Promise.all([
    prisma.acquisitionCandidate.findMany({
      where: { status: "review" },
      include: { offers: true },
      orderBy: [{ brandName: "asc" }, { name: "asc" }],
    }),
    prisma.product.findMany(),
  ]);

  const prepared: CandidateRow[] = [];
  for (const candidate of candidates) {
    let gender = inferCandidateGender(candidate) ?? candidate.gender;
    if (!gender && options?.enrich) {
      gender = (await fetchOfficialGender(candidate)) ?? gender;
    }
    prepared.push({ ...candidate, gender });
  }

  const groups = new UnionFind();
  for (const candidate of prepared) groups.add(candidate.id);

  const byStyle = new Map<string, CandidateRow[]>();
  const byModel = new Map<string, CandidateRow[]>();
  for (const candidate of prepared) {
    const family = styleFamily(candidate.brandSlug, candidate.styleCode);
    if (family) {
      const key = `${candidate.brandSlug}::style::${family}::${candidate.gender ?? "unknown"}`;
      const list = byStyle.get(key) ?? [];
      list.push(candidate);
      byStyle.set(key, list);
    }
    const modelKey = `${candidate.brandSlug}::${catalogueModelName(candidate.name)}`;
    const modelList = byModel.get(modelKey) ?? [];
    modelList.push(candidate);
    byModel.set(modelKey, modelList);
  }

  const mergeDecisions: MergeDecision[] = [];
  for (const [key, members] of byStyle) {
    if (members.length < 2) continue;
    for (const member of members.slice(1)) groups.union(members[0]!.id, member.id);
    mergeDecisions.push({
      groupKey: key,
      canonicalId: members[0]!.id,
      memberIds: members.map((member) => member.id),
      reason: "Same brand, gender and manufacturer style family. Colourways and market copies grouped.",
    });
  }
  for (const [key, members] of byModel) {
    if (members.length < 2) continue;
    const genders = [...new Set(members.map((member) => member.gender).filter(Boolean))];
    if (genders.length > 1) {
      const byGender = new Map<string, CandidateRow[]>();
      for (const member of members) {
        const genderKey = member.gender ?? "unknown";
        const list = byGender.get(genderKey) ?? [];
        list.push(member);
        byGender.set(genderKey, list);
      }
      for (const [genderKey, genderMembers] of byGender) {
        if (genderKey === "unknown" || genderMembers.length < 2) continue;
        for (const member of genderMembers.slice(1)) groups.union(genderMembers[0]!.id, member.id);
      }
      mergeDecisions.push({
        groupKey: key,
        canonicalId: members[0]!.id,
        memberIds: members.map((member) => member.id),
        reason: "Same model name appears in more than one gender. Grouped colourways within each gender only.",
      });
      continue;
    }
    for (const member of members.slice(1)) groups.union(members[0]!.id, member.id);
    mergeDecisions.push({
      groupKey: key,
      canonicalId: members[0]!.id,
      memberIds: members.map((member) => member.id),
      reason: "Same brand and model name. Colourways, UK/US copies or repeated research rows grouped.",
    });
  }

  const grouped = new Map<string, CandidateRow[]>();
  for (const candidate of prepared) {
    const root = groups.find(candidate.id);
    const list = grouped.get(root) ?? [];
    list.push(candidate);
    grouped.set(root, list);
  }

  const processed: ProcessedCandidate[] = [];
  const importedProducts: ProcessQueueReport["importedProducts"] = [];
  let autoApproved = 0;
  let imported = 0;
  let created = 0;
  let updated = 0;
  let rejected = 0;
  let confirmed = 0;
  let likely = 0;
  let related = 0;
  let existingProductMatches = 0;
  let colourwayGroups = 0;
  let marketMatches = 0;
  let exactDuplicates = 0;

  for (const members of grouped.values()) {
    const genders = [...new Set(members.map((member) => member.gender).filter(Boolean))];
    if (genders.length === 1) {
      for (const member of members) member.gender = genders[0] ?? member.gender;
    }
    const canonical = pickCanonical(members);
    const richest = [...members].sort((left, right) => (right.description?.length ?? 0) - (left.description?.length ?? 0))[0];
    if (richest?.description && (canonical.description?.length ?? 0) < richest.description.length) {
      canonical.description = richest.description;
    }
    if (!canonical.material) {
      canonical.material = members.find((member) => member.material)?.material ?? canonical.material;
    }
    if (!canonical.styleCode || isGtinLike(canonical.styleCode)) {
      canonical.styleCode = members.find((member) => member.styleCode && !isGtinLike(member.styleCode))?.styleCode ?? canonical.styleCode;
    }
    if (members.length > 1) {
      colourwayGroups += 1;
      exactDuplicates += members.length - 1;
    }
    if (members.some((member) => member.ukAvailable) && members.some((member) => member.usAvailable)) marketMatches += 1;

    const classification = classifyProduct(asProduct(canonical));
    if (classification.catalogueClass === "A") confirmed += 1;
    if (classification.catalogueClass === "B") likely += 1;
    if (classification.catalogueClass === "C") related += 1;

    const matched = findExistingProduct(canonical, products);
    if (matched) existingProductMatches += 1;

    const scoredProduct = asProduct({ ...canonical, gender: canonical.gender });
    const score = scoreProduct(scoredProduct, {
      classification,
      duplicateResolved: true,
    });
    const band = confidenceBand(classification.catalogueClass === "D" ? Math.min(score.score, 49) : score.score);

    let action: ProcessedCandidate["action"] = "review";
    let reason = "Kept in the review queue.";
    if (classification.catalogueClass === "D" || band === "reject") {
      action = "reject";
      reason = classification.catalogueClass === "D" ? classification.reason : "Confidence below 50.";
      rejected += 1;
    } else if (classification.catalogueClass === "C" || classification.catalogueClass === "B") {
      action = "review";
      reason = classification.reason;
    } else if (/\bhalf[-\s]?zip\b/i.test(canonical.name) && /\bfull[-\s]?zip\b/i.test(canonical.description ?? "")) {
      action = "review";
      reason = "Conflicting manufacturer information: title and description disagree on half-zip versus full-zip construction.";
    } else if (!canonical.gender) {
      action = "review";
      reason = "Gender could not be established from manufacturer evidence.";
    } else if (!canonical.sourceUrl && !canonical.offers.some((offer) => offer.productUrl)) {
      action = "review";
      reason = "Manufacturer source URL is missing.";
    } else if (matched && classification.catalogueClass === "A" && score.verificationLevel !== "unverified") {
      action = "approve";
      reason = `Confirmed golf midlayer matching existing product ${matched.id}.`;
    } else if (band === "review") {
      action = "review";
      reason = "Confidence is between 50 and 74.";
    } else if (classification.catalogueClass === "A" && (band === "high" || band === "good") && score.verificationLevel !== "unverified") {
      action = "approve";
      reason = "Confirmed golf midlayer with verified manufacturer identity.";
    }

    for (const member of members) {
      const memberAction = member.id === canonical.id ? action : action === "reject" ? "reject" : "merge";
      processed.push({
        id: member.id,
        brandName: member.brandName,
        name: member.name,
        styleCode: member.styleCode,
        catalogueClass: classification.catalogueClass,
        classLabel: classification.label,
        classReason: classification.reason,
        score: score.score,
        band,
        gender: member.gender,
        action: memberAction,
        reason: member.id === canonical.id ? reason : `Grouped with ${canonical.id}. ${reason}`,
        matchedProductId: matched?.id,
        sourceUrl: member.sourceUrl,
      });
    }

    if (!apply) continue;

    const provenance = Array.isArray(canonical.provenance) ? [...(canonical.provenance as unknown as FieldProvenance[])] : [];
    if (canonical.gender && !candidates.find((row) => row.id === canonical.id)?.gender) {
      provenance.push({
        field: "gender",
        sourceName: "Automated identity verification",
        sourceUrl: canonical.sourceUrl ?? undefined,
        importedAt: new Date().toISOString(),
      });
    }

    const mergedOffers = members.reduce<NormalisedOffer[]>((offers, member) => mergeOffers(offers, asProduct(member).offers), []);
    await prisma.acquisitionCandidate.update({
      where: { id: canonical.id },
      data: {
        name: catalogueDisplayName(canonical.name) || canonical.name,
        gender: canonical.gender,
        confidenceScore: score.score,
        completeness: score.completeness,
        verificationLevel: score.verificationLevel,
        duplicateKind: matched ? "exact" : members.length > 1 ? "exact" : "none",
        duplicateOfProductId: matched?.id ?? null,
        matchedProductId: matched?.id ?? null,
        ukAvailable: members.some((member) => member.ukAvailable),
        usAvailable: members.some((member) => member.usAvailable),
        reviewNote: `${classification.label}. ${reason}`,
        provenance: JSON.parse(JSON.stringify(provenance)),
        payload: JSON.parse(
          JSON.stringify({
            ...(canonical.payload as object),
            classification,
            processScore: score,
            groupedCandidateIds: members.map((member) => member.id),
            offers: mergedOffers,
          }),
        ),
      },
    });

    for (const offer of mergedOffers) {
      const exists = await prisma.retailerOffer.findFirst({
        where: {
          candidateId: canonical.id,
          market: offer.market,
          productUrl: offer.productUrl ?? null,
        },
      });
      if (exists) continue;
      await prisma.retailerOffer.create({
        data: {
          id: randomUUID(),
          candidateId: canonical.id,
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

    if (action === "reject") {
      await prisma.acquisitionCandidate.updateMany({
        where: { id: { in: members.map((member) => member.id) } },
        data: { status: "rejected", reviewNote: `${classification.label}. ${reason}` },
      });
      continue;
    }

    for (const member of members) {
      if (member.id === canonical.id) continue;
      await prisma.acquisitionCandidate.update({
        where: { id: member.id },
        data: {
          status: "merged",
          duplicateKind: "exact",
          duplicateOfCandidateId: canonical.id,
          matchedProductId: matched?.id ?? null,
          reviewNote: `Grouped with ${canonical.id}. ${classification.label}.`,
          gender: member.gender,
        },
      });
    }

    if (action !== "approve") {
      await prisma.acquisitionCandidate.update({
        where: { id: canonical.id },
        data: { status: "review" },
      });
      continue;
    }

    autoApproved += 1;
    await prisma.acquisitionCandidate.update({
      where: { id: canonical.id },
      data: { status: "approved" },
    });

    if (options?.enrich) {
      const refreshed = await prisma.acquisitionCandidate.findUnique({ where: { id: canonical.id }, include: { offers: true } });
      if (refreshed) await enrichManufacturerMarkets(refreshed);
    }

    const result = await importApprovedCandidate(canonical.id);
    if ("error" in result) {
      await prisma.acquisitionCandidate.update({
        where: { id: canonical.id },
        data: { status: "review", reviewNote: `Import blocked: ${result.error}` },
      });
      processed[processed.length - members.length]!.action = "review";
      processed[processed.length - members.length]!.reason = `Import blocked: ${result.error}`;
      autoApproved -= 1;
      continue;
    }
    imported += 1;
    if (result.action === "created") created += 1;
    if (result.action === "updated") updated += 1;
    importedProducts.push({
      id: canonical.id,
      name: catalogueDisplayName(canonical.name) || canonical.name,
      brandName: canonical.brandName,
      sourceUrl: canonical.sourceUrl,
      action: result.action,
      productId: result.product.id,
    });
  }

  if (apply) {
    await recordAcquisitionImport({
      sourceName: "Automated acquisition queue processing 2026-12-25",
      received: candidates.length,
      valid: autoApproved,
      duplicates: exactDuplicates,
      rejected,
      created,
      updated,
      errors: processed.filter((row) => row.action === "review").map((row) => ({ id: row.id, reason: row.reason })),
    });
  }

  const remaining = apply
    ? await prisma.acquisitionCandidate.count({ where: { status: "review" } })
    : processed.filter((row) => row.action === "review").length;
  const importedRows = apply
    ? await prisma.product.findMany({
        where: { status: { not: "published" } },
        select: { retailerUrlUk: true, retailerUrlUs: true, asin: true, asinUs: true },
      })
    : [];

  return {
    initialCandidates: candidates.length,
    distinctModels: grouped.size,
    confirmed,
    likely,
    related,
    rejected: apply ? rejected : processed.filter((row) => row.action === "reject" && row.id).length,
    exactDuplicates,
    colourwayGroups,
    marketMatches,
    existingProductMatches,
    autoApproved: apply ? imported : processed.filter((row) => row.action === "approve").length,
    imported,
    created,
    updated,
    remainingReview: remaining,
    retailerDestinations: importedRows.filter((row) => row.retailerUrlUk || row.retailerUrlUs).length,
    amazonMatches: importedRows.filter((row) => row.asin || row.asinUs).length,
    missingCommercial: importedRows.filter((row) => !row.retailerUrlUk && !row.retailerUrlUs && !row.asin && !row.asinUs).length,
    mergeDecisions,
    importedProducts,
    exceptions: processed.filter((row) => row.action === "review"),
    processed,
  };
}
