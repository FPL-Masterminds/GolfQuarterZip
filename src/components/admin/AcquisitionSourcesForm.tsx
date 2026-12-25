"use client";

import { FormEvent, useState } from "react";

type Source = {
  id: string;
  name: string;
  network: string;
  format: string;
  market: string;
  downloadUrl: string | null;
  credentialEnvKeys: string[];
  credentialsConfigured: boolean;
};

export function AcquisitionSourcesForm({ initialSources }: { initialSources: Source[] }) {
  const [sources, setSources] = useState(initialSources);
  const [report, setReport] = useState("");

  async function load() {
    const response = await fetch("/api/admin/acquisition/sources/");
    const data = await response.json();
    if (response.ok) setSources(data.sources);
    else setReport(data.error || "Could not load sources.");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    let mapping: Record<string, string> = {};
    const mappingText = String(form.get("mapping") || "").trim();
    if (mappingText) {
      try {
        mapping = JSON.parse(mappingText) as Record<string, string>;
      } catch {
        setReport("Field mapping must be valid JSON.");
        return;
      }
    }
    const response = await fetch("/api/admin/acquisition/sources/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        network: form.get("network"),
        format: form.get("format"),
        market: form.get("market"),
        downloadUrl: form.get("downloadUrl"),
        credentialEnvKeys: String(form.get("credentialEnvKeys") || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        mapping,
      }),
    });
    const data = await response.json();
    setReport(response.ok ? "Source saved." : data.error);
    await load();
  }

  async function fetchSource(id: string) {
    const response = await fetch(`/api/admin/acquisition/sources/${id}/fetch/`, { method: "POST" });
    const data = await response.json();
    setReport(response.ok ? `Fetch started: ${data.job?.status ?? "ok"}` : data.error);
  }

  return (
    <div className="space-y-4">
      <form onSubmit={(event) => void onSubmit(event)} className="grid gap-3 border border-stone-200 bg-white p-4 md:grid-cols-2">
        <input name="name" required placeholder="Source name" className="border border-stone-300 px-3 py-2 text-sm" />
        <select name="network" className="border border-stone-300 px-3 py-2 text-sm">
          <option value="awin">Awin</option>
          <option value="cj">CJ Affiliate</option>
          <option value="impact">Impact</option>
          <option value="avelon">Avelon</option>
          <option value="generic">Generic</option>
        </select>
        <select name="format" className="border border-stone-300 px-3 py-2 text-sm">
          <option value="csv">CSV</option>
          <option value="xml">XML</option>
          <option value="json">JSON</option>
          <option value="xlsx">XLSX</option>
        </select>
        <select name="market" className="border border-stone-300 px-3 py-2 text-sm">
          <option value="UK">UK</option>
          <option value="US">US</option>
          <option value="BOTH">Both</option>
        </select>
        <input name="downloadUrl" placeholder="Download URL if the network provides one" className="border border-stone-300 px-3 py-2 text-sm md:col-span-2" />
        <input name="credentialEnvKeys" placeholder="Credential env keys, comma separated" className="border border-stone-300 px-3 py-2 text-sm md:col-span-2" />
        <textarea name="mapping" placeholder='Optional field mapping JSON, e.g. {"name":"product_name"}' className="border border-stone-300 px-3 py-2 text-sm md:col-span-2" rows={3} />
        <button type="submit" className="bg-navy-950 px-4 py-2 text-sm font-semibold text-white md:w-fit">
          Save source
        </button>
      </form>
      <ul className="space-y-2 text-sm">
        {sources.map((source) => (
          <li key={source.id} className="border border-stone-200 bg-white p-3">
            {source.name} · {source.network} · {source.format} · {source.market}
            <div className="text-slate-600">
              Credentials: {source.credentialEnvKeys.length === 0 ? "none required" : source.credentialsConfigured ? "configured" : "missing"}
            </div>
            {source.downloadUrl ? (
              <button type="button" onClick={() => void fetchSource(source.id)} className="mt-2 underline">
                Fetch feed
              </button>
            ) : (
              <p className="mt-2 text-slate-600">Upload the feed file from Discovery.</p>
            )}
          </li>
        ))}
      </ul>
      {report ? <p className="text-sm">{report}</p> : null}
    </div>
  );
}
