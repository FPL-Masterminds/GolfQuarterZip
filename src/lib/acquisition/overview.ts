import { prisma } from "@/lib/prisma";

export async function getAcquisitionOverview() {
  const [
    discovered,
    uniqueCandidates,
    published,
    unpublished,
    awaitingReview,
    duplicates,
    ukOffers,
    usOffers,
    bothMarkets,
    amazon,
    authorisedImages,
    byBrand,
  ] = await Promise.all([
    prisma.acquisitionCandidate.count(),
    prisma.acquisitionCandidate.count({
      where: {
        status: { not: "rejected" },
        OR: [{ duplicateKind: null }, { duplicateKind: "none" }],
      },
    }),
    prisma.product.count({ where: { status: "published" } }),
    prisma.product.count({ where: { status: { not: "published" } } }),
    prisma.acquisitionCandidate.count({ where: { status: "review" } }),
    prisma.acquisitionCandidate.count({ where: { duplicateKind: { in: ["exact", "uncertain"] } } }),
    prisma.acquisitionCandidate.count({ where: { ukAvailable: true } }),
    prisma.acquisitionCandidate.count({ where: { usAvailable: true } }),
    prisma.acquisitionCandidate.count({ where: { ukAvailable: true, usAvailable: true } }),
    prisma.acquisitionCandidate.count({
      where: { OR: [{ amazonAsinUk: { not: null } }, { amazonAsinUs: { not: null } }] },
    }),
    prisma.acquisitionCandidate.count({ where: { imageStatus: "authorised" } }),
    prisma.acquisitionCandidate.groupBy({
      by: ["brandName"],
      _count: { brandName: true },
      orderBy: { _count: { brandName: "desc" } },
    }),
  ]);

  return {
    discovered,
    uniqueCandidates,
    published,
    unpublished,
    awaitingReview,
    duplicates,
    ukOffers,
    usOffers,
    bothMarkets,
    amazon,
    authorisedImages,
    byBrand: byBrand.map((row) => ({ brand: row.brandName, count: row._count.brandName })),
  };
}
