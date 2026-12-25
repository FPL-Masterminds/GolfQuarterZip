import { requireAdminApi } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";
import { createFeedJob, runFeedJob } from "@/lib/acquisition/jobs";
import { networkFromName } from "@/lib/acquisition/adapters";
import { seedFromAvailableResearch } from "@/lib/acquisition/research-seed";
import type { DiscoveryFilters, FeedFormat } from "@/lib/acquisition/types";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const jobs = await prisma.acquisitionJob.findMany({ orderBy: { createdAt: "desc" }, take: 20 });
  return Response.json({ jobs });
}

export async function POST(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return Response.json({ error: "Upload a catalogue file." }, { status: 400 });
    const format = String(form.get("format") || file.name.split(".").pop() || "csv").toLowerCase() as FeedFormat;
    const sourceName = String(form.get("sourceName") || file.name);
    const network = networkFromName(String(form.get("network") || sourceName));
    const defaultMarket = String(form.get("market") || "") === "US" ? "US" : String(form.get("market") || "") === "UK" ? "UK" : undefined;
    const filters = JSON.parse(String(form.get("filters") || "{}")) as DiscoveryFilters;
    const mapping = JSON.parse(String(form.get("mapping") || "{}")) as Record<string, string>;
    const buffer = await file.arrayBuffer();
    const job = await createFeedJob({
      format: format === "xlsx" || format === "xml" || format === "json" || format === "csv" ? format : "csv",
      text: format === "xlsx" ? undefined : Buffer.from(buffer).toString("utf8"),
      xlsxBase64: format === "xlsx" ? Buffer.from(buffer).toString("base64") : undefined,
      network,
      mapping,
      sourceName,
      defaultMarket,
      filters: {
        brands: filters.brands ?? [],
        categories: filters.categories ?? [],
        genders: filters.genders ?? [],
        markets: filters.markets ?? [],
      },
    });
    const started = await runFeedJob(job.id);
    return Response.json(started);
  }

  const body = (await request.json()) as { action?: "seed-research" };
  if (body.action === "seed-research") {
    const result = await seedFromAvailableResearch();
    return Response.json(result);
  }
  return Response.json({ error: "Upload a feed file or start a research seed." }, { status: 400 });
}
