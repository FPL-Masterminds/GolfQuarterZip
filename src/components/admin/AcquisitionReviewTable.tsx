"use client";

import { useState } from "react";

type Candidate = {
  id: string;
  name: string;
  brandName: string;
  styleCode: string | null;
  gender: string | null;
  category: string | null;
  sourceName: string;
  ukAvailable: boolean;
  usAvailable: boolean;
  amazonAsinUk: string | null;
  amazonAsinUs: string | null;
  imageStatus: string;
  duplicateKind: string | null;
  completeness: number;
  verificationLevel: string;
  status: string;
  offers: Array<{ market: string; priceAmount: number | null; currency: string | null }>;
};

export function AcquisitionReviewTable({
  initialCandidates,
  initialTotal,
}: {
  initialCandidates: Candidate[];
  initialTotal: number;
}) {
  const [candidates, setCandidates] = useState(initialCandidates);
  const [selected, setSelected] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(initialTotal);
  const [report, setReport] = useState("");

  async function load(nextPage = page) {
    const params = new URLSearchParams({ page: String(nextPage), q, status: "queue" });
    const response = await fetch(`/api/admin/acquisition/candidates/?${params.toString()}`);
    const data = await response.json();
    if (!response.ok) {
      setReport(data.error || "Could not load the review queue.");
      return;
    }
    setCandidates(data.candidates);
    setTotal(data.total);
    setPage(data.page);
  }

  async function act(id: string, action: string, extra?: Record<string, string>) {
    const response = await fetch(`/api/admin/acquisition/candidates/${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...extra }),
    });
    const data = await response.json();
    setReport(response.ok ? `${action} saved.` : data.error);
    await load();
  }

  async function editCandidate(candidate: Candidate) {
    const name = window.prompt("Product name", candidate.name);
    if (!name) return;
    const styleCode = window.prompt("Style code", candidate.styleCode ?? "") ?? "";
    await act(candidate.id, "edit", { name, styleCode });
  }

  async function assignCandidate(candidate: Candidate, action: "assign" | "merge") {
    const matchedProductId = window.prompt("Existing product ID");
    if (!matchedProductId) return;
    await act(candidate.id, action, { matchedProductId });
  }

  async function editAmazon(candidate: Candidate) {
    const amazonAsinUk = window.prompt("UK Amazon ASIN, if legitimately obtained", candidate.amazonAsinUk ?? "") ?? "";
    const amazonAsinUs = window.prompt("US Amazon ASIN, if legitimately obtained", candidate.amazonAsinUs ?? "") ?? "";
    await act(candidate.id, "amazon", { amazonAsinUk, amazonAsinUs });
  }

  async function bulk(action: "approve" | "reject" | "import" | "reject-related") {
    const response = await fetch("/api/admin/acquisition/candidates/bulk/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selected, action }),
    });
    const data = await response.json();
    setReport(response.ok ? `Bulk ${action} finished.` : data.error);
    setSelected([]);
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Search name, brand, style" className="border border-stone-300 px-3 py-2 text-sm" />
        <button type="button" onClick={() => void load(1)} className="bg-navy-950 px-4 py-2 text-sm font-semibold text-white">
          Filter
        </button>
        <button type="button" onClick={() => void bulk("approve")} className="border border-navy-950 px-3 py-2 text-sm">
          Bulk approve
        </button>
        <button type="button" onClick={() => void bulk("reject")} className="border border-stone-300 px-3 py-2 text-sm">
          Bulk reject
        </button>
        <button type="button" onClick={() => void bulk("reject-related")} className="border border-stone-300 px-3 py-2 text-sm">
          Reject related apparel
        </button>
        <button type="button" onClick={() => void bulk("import")} className="border border-stone-300 px-3 py-2 text-sm">
          Import approved
        </button>
        <a href="/api/admin/acquisition/export/" className="border border-stone-300 px-3 py-2 text-sm">
          Export approved CSV
        </a>
      </div>
      <p className="text-sm text-slate-600">{total} exceptions awaiting review. Page {page}.</p>
      <div className="overflow-x-auto border border-stone-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-paper-50 text-xs uppercase tracking-wide text-slate-600">
            <tr>
              <th className="px-2 py-2"></th>
              <th className="px-2 py-2">Product</th>
              <th className="px-2 py-2">Style</th>
              <th className="px-2 py-2">Markets</th>
              <th className="px-2 py-2">Price</th>
              <th className="px-2 py-2">ASIN</th>
              <th className="px-2 py-2">Image</th>
              <th className="px-2 py-2">Status</th>
              <th className="px-2 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((candidate) => (
              <tr key={candidate.id} className="border-b border-stone-100 align-top">
                <td className="px-2 py-2">
                  <input
                    type="checkbox"
                    checked={selected.includes(candidate.id)}
                    onChange={() =>
                      setSelected((current) =>
                        current.includes(candidate.id) ? current.filter((id) => id !== candidate.id) : [...current, candidate.id],
                      )
                    }
                  />
                </td>
                <td className="px-2 py-2">
                  <div className="font-medium">{candidate.brandName} {candidate.name}</div>
                  <div className="text-xs text-slate-600">{candidate.gender ?? "gender missing"} · {candidate.category ?? "category missing"} · {candidate.sourceName}</div>
                </td>
                <td className="px-2 py-2 font-mono text-xs">{candidate.styleCode ?? "—"}</td>
                <td className="px-2 py-2 text-xs">{candidate.ukAvailable ? "UK" : "—"} / {candidate.usAvailable ? "US" : "—"}</td>
                <td className="px-2 py-2 text-xs">
                  {candidate.offers.map((offer) => `${offer.market} ${offer.currency ?? ""} ${offer.priceAmount ?? ""}`).join(" · ") || "—"}
                </td>
                <td className="px-2 py-2 font-mono text-xs">{candidate.amazonAsinUk || candidate.amazonAsinUs || "—"}</td>
                <td className="px-2 py-2 text-xs">{candidate.imageStatus}</td>
                <td className="px-2 py-2 text-xs">
                  {candidate.verificationLevel}
                  <div>{candidate.completeness}%</div>
                  <div>{candidate.status}</div>
                  {candidate.duplicateKind && candidate.duplicateKind !== "none" ? <div className="text-amber-800">{candidate.duplicateKind} duplicate</div> : null}
                </td>
                <td className="px-2 py-2 text-xs space-x-2">
                  <button type="button" onClick={() => void act(candidate.id, "approve")} className="underline">Approve</button>
                  <button type="button" onClick={() => void act(candidate.id, "reject")} className="underline">Reject</button>
                  <button type="button" onClick={() => void editCandidate(candidate)} className="underline">Edit</button>
                  <button type="button" onClick={() => void assignCandidate(candidate, "assign")} className="underline">Assign</button>
                  <button type="button" onClick={() => void assignCandidate(candidate, "merge")} className="underline">Merge</button>
                  <button type="button" onClick={() => void editAmazon(candidate)} className="underline">ASIN</button>
                  <button type="button" onClick={() => void act(candidate.id, "keep")} className="underline">Keep unpublished</button>
                  <button type="button" onClick={() => void act(candidate.id, "import")} className="underline">Import</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-3 text-sm">
        {page > 1 ? <button type="button" onClick={() => void load(page - 1)} className="underline">Previous</button> : null}
        {page * 25 < total ? <button type="button" onClick={() => void load(page + 1)} className="underline">Next</button> : null}
      </div>
      {report ? <p className="text-sm">{report}</p> : null}
    </div>
  );
}
