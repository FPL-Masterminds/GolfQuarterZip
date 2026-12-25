import { requireAdminApi } from "@/lib/admin/auth";
import { retryFeedJob } from "@/lib/acquisition/jobs";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const { id } = await context.params;
  const result = await retryFeedJob(id);
  if ("error" in result) return Response.json(result, { status: result.status });
  return Response.json(result);
}
