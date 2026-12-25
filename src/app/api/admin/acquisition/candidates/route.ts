import { requireAdminApi } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

export async function GET(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") || "1"));
  const pageSize = Math.min(50, Math.max(10, Number(url.searchParams.get("pageSize") || "25")));
  const q = url.searchParams.get("q")?.trim() ?? "";
  const brand = url.searchParams.get("brand")?.trim() ?? "";
  const status = url.searchParams.get("status")?.trim() ?? "";
  const gender = url.searchParams.get("gender")?.trim() ?? "";
  const verification = url.searchParams.get("verification")?.trim() ?? "";

  const where: Prisma.AcquisitionCandidateWhereInput = {
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { brandName: { contains: q, mode: "insensitive" } },
            { styleCode: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(brand ? { brandSlug: brand } : {}),
    ...(status === "queue" ? { status: "review" } : status ? { status } : {}),
    ...(gender ? { gender } : {}),
    ...(verification ? { verificationLevel: verification } : {}),
  };

  const [total, candidates] = await Promise.all([
    prisma.acquisitionCandidate.count({ where }),
    prisma.acquisitionCandidate.findMany({
      where,
      include: { offers: true },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return Response.json({ total, page, pageSize, candidates });
}
