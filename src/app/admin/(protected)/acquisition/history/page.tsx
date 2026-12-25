import { AcquisitionNav } from "@/components/admin/AcquisitionNav";
import { AcquisitionHistoryJobs } from "@/components/admin/AcquisitionHistoryJobs";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AcquisitionHistoryPage() {
  const [imports, jobs] = await Promise.all([
    prisma.acquisitionImport.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.acquisitionJob.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl text-navy-950">Import history</h1>
      <AcquisitionNav current="/admin/acquisition/history/" />
      <div className="overflow-x-auto border border-stone-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-paper-50 text-xs uppercase tracking-wide text-slate-600">
            <tr>
              <th className="px-3 py-2">Date</th>
              <th className="px-3 py-2">Source</th>
              <th className="px-3 py-2">Received</th>
              <th className="px-3 py-2">Valid</th>
              <th className="px-3 py-2">Duplicates</th>
              <th className="px-3 py-2">Rejected</th>
              <th className="px-3 py-2">Created</th>
              <th className="px-3 py-2">Updated</th>
              <th className="px-3 py-2">Errors</th>
            </tr>
          </thead>
          <tbody>
            {imports.map((item) => (
              <tr key={item.id} className="border-b border-stone-100">
                <td className="px-3 py-2">{item.createdAt.toISOString()}</td>
                <td className="px-3 py-2">{item.sourceName}</td>
                <td className="px-3 py-2">{item.received}</td>
                <td className="px-3 py-2">{item.valid}</td>
                <td className="px-3 py-2">{item.duplicates}</td>
                <td className="px-3 py-2">{item.rejected}</td>
                <td className="px-3 py-2">{item.created}</td>
                <td className="px-3 py-2">{item.updated}</td>
                <td className="px-3 py-2">{Array.isArray(item.errors) ? item.errors.length : 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AcquisitionHistoryJobs
        jobs={jobs.map((job) => ({
          id: job.id,
          createdAt: job.createdAt.toISOString(),
          sourceName: job.sourceName,
          type: job.type,
          status: job.status,
          processed: job.processed,
          total: job.total,
          error: job.error,
        }))}
      />
    </div>
  );
}
