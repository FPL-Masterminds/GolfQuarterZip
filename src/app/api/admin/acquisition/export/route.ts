import { requireAdminApi } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";
import { acquisitionTemplateCsv, candidatesToCsv } from "@/lib/acquisition/export";

export async function GET(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const url = new URL(request.url);
  if (url.searchParams.get("template") === "1") {
    return new Response(acquisitionTemplateCsv(), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=golfquarterzip-acquisition-template.csv",
      },
    });
  }
  const candidates = await prisma.acquisitionCandidate.findMany({
    where: { status: { in: ["approved", "imported"] } },
    include: { offers: true },
    orderBy: { brandName: "asc" },
  });
  return new Response(candidatesToCsv(candidates), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=golfquarterzip-approved-candidates.csv",
    },
  });
}
