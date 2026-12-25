import { randomUUID } from "node:crypto";
import { requireAdminApi } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const sources = await prisma.feedSource.findMany({ orderBy: { name: "asc" } });
  return Response.json({
    sources: sources.map((source) => ({
      ...source,
      credentialsConfigured: source.credentialEnvKeys.every((key) => Boolean(process.env[key])),
    })),
  });
}

export async function POST(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const body = (await request.json()) as {
    name?: string;
    network?: string;
    format?: string;
    market?: string;
    mapping?: Record<string, string>;
    credentialEnvKeys?: string[];
    downloadUrl?: string;
  };
  if (!body.name || !body.network || !body.format || !body.market) {
    return Response.json({ error: "Name, network, format, and market are required." }, { status: 400 });
  }
  const source = await prisma.feedSource.create({
    data: {
      id: randomUUID(),
      name: body.name,
      network: body.network,
      format: body.format,
      market: body.market,
      mapping: body.mapping ?? {},
      credentialEnvKeys: body.credentialEnvKeys ?? [],
      downloadUrl: body.downloadUrl,
    },
  });
  return Response.json({ source }, { status: 201 });
}
