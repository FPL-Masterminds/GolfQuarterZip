import { AcquisitionNav } from "@/components/admin/AcquisitionNav";
import { AcquisitionReviewTable } from "@/components/admin/AcquisitionReviewTable";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AcquisitionReviewPage() {
  const queueWhere = { status: "review" };
  const [total, candidates] = await Promise.all([
    prisma.acquisitionCandidate.count({ where: queueWhere }),
    prisma.acquisitionCandidate.findMany({
      where: queueWhere,
      include: { offers: true },
      orderBy: { updatedAt: "desc" },
      take: 25,
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl text-navy-950">Review queue</h1>
      <AcquisitionNav current="/admin/acquisition/review/" />
      <AcquisitionReviewTable
        initialTotal={total}
        initialCandidates={candidates.map((candidate) => ({
          ...candidate,
          offers: candidate.offers.map((offer) => ({
            market: offer.market,
            priceAmount: offer.priceAmount,
            currency: offer.currency,
          })),
        }))}
      />
    </div>
  );
}
