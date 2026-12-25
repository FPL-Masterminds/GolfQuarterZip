"use client";

import { useState } from "react";
import { ACQUISITION_BRANDS } from "@/lib/acquisition/brands";

const CATEGORIES = ["midlayers", "pullovers", "lightweight", "winter"] as const;

type Source = { id: string; name: string; network: string; downloadUrl: string | null };

export function AcquisitionDiscoveryForm({ sources }: { sources: Source[] }) {
  const [brands, setBrands] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [genders, setGenders] = useState<string[]>([]);
  const [markets, setMarkets] = useState<string[]>([]);
  const [network, setNetwork] = useState("generic");
  const [market, setMarket] = useState("");
  const [sourceId, setSourceId] = useState("");
  const [report, setReport] = useState("");
  const [jobId, setJobId] = useState("");
  const [progress, setProgress] = useState(0);

  function toggle(list: string[], value: string, setter: (next: string[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  }

  async function continueJob(id: string) {
    let done = false;
    while (!done) {
      const response = await fetch(`/api/admin/acquisition/jobs/${id}/run/`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) {
        setReport(data.error || "Job failed.");
        return;
      }
      setProgress(data.job.progress ?? 0);
      setReport(`Processed ${data.job.processed} of ${data.job.total}. Status: ${data.job.status}.`);
      done = data.job.status === "completed" || data.job.status === "failed";
      if (data.job.status === "failed") setReport(data.job.error || "Import failed.");
    }
  }

  async function onFile(file: File) {
    const form = new FormData();
    form.set("file", file);
    form.set("format", file.name.split(".").pop() || "csv");
    form.set("network", network);
    form.set("sourceName", file.name);
    form.set("market", market);
    form.set("filters", JSON.stringify({ brands, categories, genders, markets }));
    const response = await fetch("/api/admin/acquisition/jobs/", { method: "POST", body: form });
    const data = await response.json();
    if (!response.ok) {
      setReport(data.error || "Upload failed.");
      return;
    }
    setJobId(data.job.id);
    setProgress(data.job.progress ?? 0);
    if (data.job.status !== "completed") await continueJob(data.job.id);
    else setReport(`Imported ${data.job.processed} rows. Created candidates are in the review queue.`);
  }

  async function seedResearch() {
    const response = await fetch("/api/admin/acquisition/jobs/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "seed-research" }),
    });
    const data = await response.json();
    setReport(response.ok ? `Research seed created ${data.created} candidates, ${data.duplicates} duplicates.` : data.error);
  }

  async function runSource() {
    if (!sourceId) {
      setReport("Choose a connected feed first.");
      return;
    }
    const response = await fetch(`/api/admin/acquisition/sources/${sourceId}/fetch/`, { method: "POST" });
    const data = await response.json();
    setReport(response.ok ? `Feed run status: ${data.job?.status ?? "ok"}` : data.error);
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 border border-stone-200 bg-white p-4 md:grid-cols-2">
        <fieldset>
          <legend className="text-sm font-semibold">Brands</legend>
          <div className="mt-2 grid max-h-56 grid-cols-2 gap-1 overflow-auto text-sm">
            {ACQUISITION_BRANDS.map((brand) => (
              <label key={brand.slug} className="flex items-center gap-2">
                <input type="checkbox" checked={brands.includes(brand.slug)} onChange={() => toggle(brands, brand.slug, setBrands)} />
                {brand.name}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="space-y-3 text-sm">
          <div>
            <p className="font-semibold">Categories</p>
            {CATEGORIES.map((item) => (
              <label key={item} className="mr-3">
                <input type="checkbox" checked={categories.includes(item)} onChange={() => toggle(categories, item, setCategories)} /> {item}
              </label>
            ))}
          </div>
          <div>
            <p className="font-semibold">Gender</p>
            {["men", "women", "junior"].map((item) => (
              <label key={item} className="mr-3">
                <input type="checkbox" checked={genders.includes(item)} onChange={() => toggle(genders, item, setGenders)} /> {item}
              </label>
            ))}
          </div>
          <div>
            <p className="font-semibold">Markets</p>
            {["UK", "US"].map((item) => (
              <label key={item} className="mr-3">
                <input type="checkbox" checked={markets.includes(item)} onChange={() => toggle(markets, item, setMarkets)} /> {item}
              </label>
            ))}
          </div>
          <label className="block">
            Feed network
            <select value={network} onChange={(event) => setNetwork(event.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2">
              <option value="generic">Generic CSV/XML/JSON/XLSX</option>
              <option value="awin">Awin</option>
              <option value="cj">CJ Affiliate</option>
              <option value="impact">Impact</option>
              <option value="avelon">Avelon</option>
              <option value="manufacturer">Manufacturer catalogue</option>
              <option value="research">Research CSV</option>
            </select>
          </label>
          <label className="block">
            Default market if the file does not say
            <select value={market} onChange={(event) => setMarket(event.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2">
              <option value="">Detect from the row</option>
              <option value="UK">UK</option>
              <option value="US">US</option>
            </select>
          </label>
          <label className="block">
            Connected product feed
            <select value={sourceId} onChange={(event) => setSourceId(event.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2">
              <option value="">Select a saved source</option>
              {sources.map((source) => (
                <option key={source.id} value={source.id}>
                  {source.name} · {source.network}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <input type="file" accept=".csv,.xml,.json,.xlsx,text/csv,application/json,text/xml" onChange={(event) => event.target.files?.[0] && void onFile(event.target.files[0])} />
        <button type="button" onClick={() => void runSource()} className="border border-navy-950 px-4 py-2 text-sm font-semibold text-navy-950">
          Run connected feed
        </button>
        <button type="button" onClick={() => void seedResearch()} className="border border-navy-950 px-4 py-2 text-sm font-semibold text-navy-950">
          Load existing research files
        </button>
        <a href="/api/admin/acquisition/export/?template=1" className="border border-stone-300 px-4 py-2 text-sm">
          Download CSV template
        </a>
      </div>
      {jobId ? <p className="text-sm">Job {jobId}: {progress}%</p> : null}
      {report ? <p className="text-sm">{report}</p> : null}
    </div>
  );
}
