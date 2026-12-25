import { requireAdminApi } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";
import { createFeedJob, runFeedJob } from "@/lib/acquisition/jobs";
import { networkFromName } from "@/lib/acquisition/adapters";
import type { FeedFormat } from "@/lib/acquisition/types";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const { id } = await context.params;
  const source = await prisma.feedSource.findUnique({ where: { id } });
  if (!source) return Response.json({ error: "Feed source not found." }, { status: 404 });
  if (!source.downloadUrl) {
    return Response.json({ error: "This source has no download URL. Upload the feed file instead." }, { status: 400 });
  }
  const missing = source.credentialEnvKeys.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    return Response.json({ error: `Missing credentials: ${missing.join(", ")}` }, { status: 400 });
  }

  const headers: Record<string, string> = {};
  if (source.credentialEnvKeys[0] && process.env[source.credentialEnvKeys[0]]) {
    headers.Authorization = `Bearer ${process.env[source.credentialEnvKeys[0]]}`;
  }
  const response = await fetch(source.downloadUrl, { headers });
  if (!response.ok) {
    return Response.json({ error: `Feed download failed with status ${response.status}.` }, { status: 400 });
  }
  const format = (["csv", "xml", "json", "xlsx"].includes(source.format) ? source.format : "csv") as FeedFormat;
  const buffer = await response.arrayBuffer();
  const job = await createFeedJob({
    format,
    text: format === "xlsx" ? undefined : Buffer.from(buffer).toString("utf8"),
    xlsxBase64: format === "xlsx" ? Buffer.from(buffer).toString("base64") : undefined,
    network: networkFromName(source.network),
    mapping: (source.mapping as Record<string, string>) ?? {},
    sourceName: source.name,
    defaultMarket: source.market === "US" ? "US" : source.market === "UK" ? "UK" : undefined,
    filters: { brands: [], categories: [], genders: [], markets: [] },
  });
  await prisma.feedSource.update({ where: { id }, data: { lastImportedAt: new Date() } });
  return Response.json(await runFeedJob(job.id));
}
