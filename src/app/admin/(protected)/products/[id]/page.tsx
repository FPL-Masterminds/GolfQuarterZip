import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/ProductForm";
import type { ProductRecord } from "@/data/products";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) notFound();
  const record = product.record as unknown as ProductRecord;

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-4xl text-navy-950">{product.name}</h1>
      <ProductForm
        id={product.id}
        publicSlug={product.status === "published" ? product.slug : undefined}
        referenceMsrpUsd={record.referenceMsrpUsd ?? record.msrpUsd}
        initial={{
          name: product.name,
          brandName: product.brandName,
          asin: product.asin ?? "",
          amazonUkUrl: product.amazonUkUrl ?? "",
          affiliateUrl: product.affiliateUrl ?? "",
          availabilityUk: product.availabilityUk ?? "",
          retailerUrlUk: product.retailerUrlUk ?? "",
          asinUs: product.asinUs ?? "",
          amazonUsUrl: product.amazonUsUrl ?? "",
          affiliateUrlUs: product.affiliateUrlUs ?? "",
          priceUs: product.priceAmountUs?.toString() ?? "",
          availabilityUs: product.availabilityUs ?? "",
          retailerUrlUs: product.retailerUrlUs ?? "",
          sourceNoteUs: product.sourceNoteUs ?? "",
          lastVerifiedDateUs: product.lastVerifiedDateUs ?? "",
          categories: product.categories,
          gender: product.gender,
          price: product.priceAmount?.toString() ?? "",
          priceCurrency: product.priceCurrency ?? "USD",
          description: product.description ?? "",
          shortSummaryUk: record.editorialByMarket?.uk?.shortSummary ?? "",
          shortSummaryUs: record.editorialByMarket?.us?.shortSummary ?? "",
          bestForUk: record.editorialByMarket?.uk?.bestFor ?? "",
          bestForUs: record.editorialByMarket?.us?.bestFor ?? "",
          editorialAssessmentUk: record.editorialByMarket?.uk?.editorialAssessment ?? "",
          editorialAssessmentUs: record.editorialByMarket?.us?.editorialAssessment ?? "",
          imageUrl: product.imageUrl ?? "",
          imageSource: product.imageSource ?? "illustration",
          attributes: record.manufacturerSpecs?.join("\n") ?? "",
          sourceNote: product.sourceNote ?? "",
          lastVerifiedDate: product.lastVerifiedDate ?? "",
          status: product.status,
          fabricComposition: record.fabricComposition ?? "",
          warmthRating: record.warmthRating?.toString() ?? "",
          temperatureRange: record.temperatureRange ?? "",
          weatherProtection: record.weatherProtection ?? "",
          weightClass: record.weightClass ?? "",
          fitProfile: record.fitProfile ?? "",
          sizeRun: record.sizeRun ?? "",
        }}
      />
    </div>
  );
}
