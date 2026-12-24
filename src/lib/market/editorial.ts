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

export function applyEditorialSlice(record: ProductRecord, market: PublicMarket): ProductRecord {
  const slice = editorialSliceForMarket(record, market);
  return {
    ...record,
    shortSummary: slice.shortSummary,
    bestFor: slice.bestFor,
    editorialAssessment: slice.editorialAssessment,
    pros: slice.pros,
    cons: slice.cons,
  };
}