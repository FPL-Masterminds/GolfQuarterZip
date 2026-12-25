import { requireAdminApi } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const [imports, jobs] = await Promise.all([
    prisma.acquisitionImport.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.acquisitionJob.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
  ]);
  return Response.json({ imports, jobs });
}
