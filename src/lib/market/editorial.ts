import type { ProductRecord, ProductEditorialSlice } from "@/data/products";
import type { PublicMarket } from "@/lib/market/types";

export function editorialSliceForMarket(record: ProductRecord, market: PublicMarket): ProductEditorialSlice {
  const byMarket = record.editorialByMarket;
  const us = byMarket?.us;
  const uk = byMarket?.uk;
  if (market === "UK" && uk) {
    return {
      shortSummary: uk.shortSummary || record.shortSummary,
      bestFor: uk.bestFor || record.bestFor,
      editorialAssessment: uk.editorialAssessment || record.editorialAssessment,
      pros: uk.pros?.length ? uk.pros : record.pros,
      cons: uk.cons?.length ? uk.cons : record.cons,
    };
  }
  if (market === "US" && us) {
    return {
      shortSummary: us.shortSummary || record.shortSummary,
      bestFor: us.bestFor || record.bestFor,
      editorialAssessment: us.editorialAssessment || record.editorialAssessment,
      pros: us.pros?.length ? us.pros : record.pros,
      cons: us.cons?.length ? us.cons : record.cons,
    };
  }
  return {
    shortSummary: record.shortSummary,
    bestFor: record.bestFor,
    editorialAssessment: record.editorialAssessment,
    pros: record.pros,
    cons: record.cons,
  };
}

function localizeUkDollarCopy(text: string, record: ProductRecord): string {
  if (!text.includes("$")) return text;
  const gbp = record.marketPrice?.kind === "amazon" ? record.marketPrice.formatted : null;
  const usAmounts = [record.referenceMsrpUsd, record.msrpUsd].filter(
    (amount): amount is number => typeof amount === "number" && amount > 0,
  );

  let next = text;
  if (gbp) {
    for (const amount of usAmounts) {
      const token = `$${amount}`;
      next = next.replaceAll(`${token} MSRP price`, `${gbp} verified UK Amazon price`);
      next = next.replaceAll(`${token} MSRP`, `${gbp} verified UK Amazon price`);
      next = next.replaceAll(token, gbp);
    }
  }

  next = next.replace(/\$([0-9]+(?:\.[0-9]+)?)\s*MSRP/g, "US MSRP of $$$1");
  return localizeUkPublicCopy(next);
}

/** Labels remaining dollar figures on UK pages as US amounts without converting currency. */
export function localizeUkPublicCopy(text: string): string {
  if (!text.includes("$")) return text;
  const withMsrp = text.replace(/\$([0-9]+(?:\.[0-9]+)?)\s*MSRP/g, "US MSRP of $$$1");
  return withMsrp.replace(/\$([0-9]+(?:\.[0-9]+)?)/g, (match, amount: string, offset: number, source: string) => {
    const before = source.slice(Math.max(0, offset - 12), offset);
    if (before.endsWith("US MSRP of ") || before.endsWith("US ")) return match;
    return `US $${amount}`;
  });
}

export function localizeMarketCopy(text: string, market: PublicMarket): string {
  return market === "UK" ? localizeUkPublicCopy(text) : text;
}

function localizeUsAmazonCopy(text: string, record: ProductRecord): string {
  const formatted = record.marketPrice?.kind === "amazon" ? record.marketPrice.formatted : null;
  if (!formatted) return text;
  return text.replaceAll(`${formatted} MSRP`, `${formatted} verified Amazon price`);
}

export function applyEditorialSlice(record: ProductRecord, market: PublicMarket): ProductRecord {
  const slice = editorialSliceForMarket(record, market);
  const localize = market === "UK" ? localizeUkDollarCopy : localizeUsAmazonCopy;
  const localized = {
    shortSummary: localize(slice.shortSummary, record),
    bestFor: localize(slice.bestFor, record),
    editorialAssessment: localize(slice.editorialAssessment, record),
    pros: slice.pros.map((item) => localize(item, record)),
    cons: slice.cons.map((item) => localize(item, record)),
    buyerObservations: record.buyerObservations.map((item) => localize(item, record)),
    manufacturerSpecs: record.manufacturerSpecs.map((item) => localize(item, record)),
    msrpLabel: localize(record.msrpLabel, record),
  };
  return {
    ...record,
    shortSummary: localized.shortSummary,
    bestFor: localized.bestFor,
    editorialAssessment: localized.editorialAssessment,
    pros: localized.pros,
    cons: localized.cons,
    buyerObservations: localized.buyerObservations,
    manufacturerSpecs: localized.manufacturerSpecs,
    msrpLabel: localized.msrpLabel,
  };
}