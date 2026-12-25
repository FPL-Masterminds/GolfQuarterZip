import { AcquisitionNav } from "@/components/admin/AcquisitionNav";
import { AcquisitionDiscoveryForm } from "@/components/admin/AcquisitionDiscoveryForm";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AcquisitionDiscoveryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const page = Math.max(1, Number(params.page || "1"));
  const pageSize = 25;
  const where = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" as const } },
          { brandName: { contains: q, mode: "insensitive" as const } },
          { styleCode: { contains: q, mode: "insensitive" as const } },
        ],
      }
    : {};
  const [sources, total, candidates] = await Promise.all([
    prisma.feedSource.findMany({ orderBy: { name: "asc" } }),
    prisma.acquisitionCandidate.count({ where }),
    prisma.acquisitionCandidate.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl text-navy-950">Discovery</h1>
      <AcquisitionNav current="/admin/acquisition/discovery/" />
      <AcquisitionDiscoveryForm
        sources={sources.map((source) => ({
          id: source.id,
          name: source.name,
          network: source.network,
          downloadUrl: source.downloadUrl,
        }))}
      />
      <form className="flex flex-wrap gap-3">
        <input name="q" defaultValue={q} placeholder="Search discovered products" className="border border-stone-300 px-3 py-2 text-sm" />
        <button type="submit" className="bg-navy-950 px-4 py-2 text-sm font-semibold text-white">
          Search
        </button>
      </form>
      <p className="text-sm text-slate-600">{total} discovered records. Page {page}.</p>
      <div className="flex gap-3 text-sm">
        {page > 1 ? (
          <a href={`/admin/acquisition/discovery/?q=${encodeURIComponent(q)}&page=${page - 1}`} className="underline">
            Previous
          </a>
        ) : null}
        {page * pageSize < total ? (
          <a href={`/admin/acquisition/discovery/?q=${encodeURIComponent(q)}&page=${page + 1}`} className="underline">
            Next
          </a>
        ) : null}
      </div>
      <div className="overflow-x-auto border border-stone-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-paper-50 text-xs uppercase tracking-wide text-slate-600">
            <tr>
              <th className="px-2 py-2">Product</th>
              <th className="px-2 py-2">Style</th>
              <th className="px-2 py-2">Gender</th>
              <th className="px-2 py-2">Markets</th>
              <th className="px-2 py-2">Verification</th>
              <th className="px-2 py-2">Duplicate</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((candidate) => (
              <tr key={candidate.id} className="border-b border-stone-100">
                <td className="px-2 py-2">
                  {candidate.brandName} {candidate.name}
                </td>
                <td className="px-2 py-2 font-mono text-xs">{candidate.styleCode ?? "—"}</td>
                <td className="px-2 py-2">{candidate.gender ?? "—"}</td>
                <td className="px-2 py-2 text-xs">
                  {candidate.ukAvailable ? "UK" : "—"} / {candidate.usAvailable ? "US" : "—"}
                </td>
                <td className="px-2 py-2 text-xs">{candidate.verificationLevel}</td>
                <td className="px-2 py-2 text-xs">{candidate.duplicateKind ?? "none"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
