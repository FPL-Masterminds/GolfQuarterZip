import { requireAdminApi } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";
import { importApprovedCandidate } from "@/lib/acquisition/publish";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const { id } = await context.params;
  const body = (await request.json()) as {
    action?: "approve" | "reject" | "keep" | "merge" | "assign" | "import" | "edit" | "amazon";
    matchedProductId?: string;
    reviewNote?: string;
    name?: string;
    brandName?: string;
    styleCode?: string;
    gender?: string;
    category?: string;
    description?: string;
    amazonAsinUk?: string;
    amazonAsinUs?: string;
  };

  const candidate = await prisma.acquisitionCandidate.findUnique({ where: { id } });
  if (!candidate) return Response.json({ error: "Candidate not found." }, { status: 404 });

  switch (body.action) {
    case "approve":
      if (candidate.verificationLevel === "unverified") {
        return Response.json({ error: "Unverified candidates cannot be approved." }, { status: 400 });
      }
      return Response.json({
        candidate: await prisma.acquisitionCandidate.update({ where: { id }, data: { status: "approved" } }),
      });
    case "reject":
      return Response.json({
        candidate: await prisma.acquisitionCandidate.update({
          where: { id },
          data: { status: "rejected", reviewNote: body.reviewNote ?? candidate.reviewNote },
        }),
      });
    case "keep":
      return Response.json({
        candidate: await prisma.acquisitionCandidate.update({ where: { id }, data: { status: "review" } }),
      });
    case "merge":
    case "assign":
      if (!body.matchedProductId) return Response.json({ error: "Choose an existing product." }, { status: 400 });
      return Response.json({
        candidate: await prisma.acquisitionCandidate.update({
          where: { id },
          data: {
            matchedProductId: body.matchedProductId,
            duplicateOfProductId: body.matchedProductId,
            duplicateKind: "exact",
            status: candidate.status === "approved" ? "approved" : "review",
            reviewNote: body.action === "merge" ? "Merged into the selected existing product." : candidate.reviewNote,
          },
        }),
      });
    case "edit":
      return Response.json({
        candidate: await prisma.acquisitionCandidate.update({
          where: { id },
          data: {
            name: body.name?.trim() || candidate.name,
            brandName: body.brandName?.trim() || candidate.brandName,
            styleCode: body.styleCode?.trim() || candidate.styleCode,
            gender: body.gender?.trim() || candidate.gender,
            category: body.category?.trim() || candidate.category,
            description: body.description?.trim() || candidate.description,
            reviewNote: body.reviewNote ?? candidate.reviewNote,
          },
        }),
      });
    case "amazon":
      return Response.json({
        candidate: await prisma.acquisitionCandidate.update({
          where: { id },
          data: {
            amazonAsinUk: body.amazonAsinUk?.trim() || candidate.amazonAsinUk,
            amazonAsinUs: body.amazonAsinUs?.trim() || candidate.amazonAsinUs,
          },
        }),
      });
    case "import": {
      const result = await importApprovedCandidate(id);
      if ("error" in result) return Response.json(result, { status: result.status });
      return Response.json(result);
    }
    case undefined:
      return Response.json({ error: "Unknown review action." }, { status: 400 });
    default: {
      const exhaustive: never = body.action;
      return Response.json({ error: `Unknown review action: ${exhaustive}` }, { status: 400 });
    }
  }
}
