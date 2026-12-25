import { requireAdminApi } from "@/lib/admin/auth";
import { getAcquisitionOverview } from "@/lib/acquisition/overview";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  return Response.json(await getAcquisitionOverview());
}
