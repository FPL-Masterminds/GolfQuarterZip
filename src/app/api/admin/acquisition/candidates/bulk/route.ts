import { requireAdminApi } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";
import { importApprovedCandidate } from "@/lib/acquisition/publish";

export async function POST(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const body = (await request.json()) as { ids?: string[]; action?: "approve" | "reject" | "import" | "reject-related" };
  const ids = body.ids ?? [];
  if (ids.length === 0) return Response.json({ error: "Select at least one candidate." }, { status: 400 });

  const results = [];
  for (const id of ids) {
    switch (body.action) {
      case "approve": {
        const candidate = await prisma.acquisitionCandidate.findUnique({ where: { id } });
        if (!candidate || candidate.verificationLevel === "unverified") {
          results.push({ id, error: "Unverified or missing candidate." });
          continue;
        }
        await prisma.acquisitionCandidate.update({ where: { id }, data: { status: "approved" } });
        results.push({ id, status: "approved" });
        break;
      }
      case "reject":
      case "reject-related": {
        const candidate = await prisma.acquisitionCandidate.findUnique({ where: { id } });
        if (body.action === "reject-related" && candidate && !/related golf apparel/i.test(candidate.reviewNote ?? "")) {
          results.push({ id, error: "Candidate is not marked as related golf apparel." });
          continue;
        }
        await prisma.acquisitionCandidate.update({
          where: { id },
          data: {
            status: "rejected",
            reviewNote: body.action === "reject-related" ? "Rejected as related golf apparel." : candidate?.reviewNote,
          },
        });
        results.push({ id, status: "rejected" });
        break;
      }
      case "import": {
        const imported = await importApprovedCandidate(id);
        results.push("error" in imported ? { id, error: imported.error } : { id, status: "imported" });
        break;
      }
      case undefined:
        return Response.json({ error: "Unknown bulk action." }, { status: 400 });
      default: {
        const exhaustive: never = body.action;
        return Response.json({ error: `Unknown bulk action: ${exhaustive}` }, { status: 400 });
      }
    }
  }
  return Response.json({ results });
}
