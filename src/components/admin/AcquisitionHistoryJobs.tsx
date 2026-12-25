"use client";

import { useState } from "react";

type Job = {
  id: string;
  createdAt: string;
  sourceName: string | null;
  type: string;
  status: string;
  processed: number;
  total: number;
  error: string | null;
};

export function AcquisitionHistoryJobs({ jobs }: { jobs: Job[] }) {
  const [report, setReport] = useState("");

  async function retry(id: string) {
    const response = await fetch(`/api/admin/acquisition/jobs/${id}/retry/`, { method: "POST" });
    const data = await response.json();
    setReport(response.ok ? `Retry finished with status ${data.job?.status ?? "unknown"}.` : data.error);
  }

  return (
    <div className="border border-stone-200 bg-white p-4 text-sm">
      <h2 className="font-semibold">Jobs</h2>
      <ul className="mt-2 space-y-1">
        {jobs.map((job) => (
          <li key={job.id}>
            {job.createdAt} · {job.sourceName ?? job.type} · {job.status} · {job.processed}/{job.total}
            {job.error ? ` · ${job.error}` : ""}
            {job.status === "failed" ? (
              <button type="button" onClick={() => void retry(job.id)} className="ml-2 underline">
                Retry
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      {report ? <p className="mt-2">{report}</p> : null}
    </div>
  );
}
