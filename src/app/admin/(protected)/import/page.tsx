"use client";

import { useState } from "react";
import { PUBLICATION_STATUSES } from "@/lib/admin/categories";

const FIELDS = [
  "name",
  "brandName",
  "asin",
  "amazonUkUrl",
  "affiliateUrl",
  "categories",
  "gender",
  "price",
  "priceCurrency",
  "description",
  "imageUrl",
  "imageSource",
  "attributes",
  "sourceNote",
  "lastVerifiedDate",
  "fabricComposition",
  "warmthRating",
  "temperatureRange",
  "weatherProtection",
  "weightClass",
  "fitProfile",
  "sizeRun",
];

export default function ImportPage() {
  const [csv, setCsv] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState<Array<{ row: number; errors: string[]; duplicate: { name: string } | null; input: { name: string } }>>([]);
  const [decisions, setDecisions] = useState<Record<string, "skip" | "update">>({});
  const [status, setStatus] = useState("candidate");
  const [report, setReport] = useState("");

  async function onFile(file: File) {
    const text = await file.text();
    setCsv(text);
    const first = text.split(/\r?\n/)[0] ?? "";
    const nextHeaders = first.split(",").map((item) => item.trim().replace(/^"|"$/g, ""));
    setHeaders(nextHeaders);
    const nextMapping: Record<string, string> = {};
    for (const field of FIELDS) {
      const match = nextHeaders.find((header) => header.toLowerCase().replace(/[^a-z]/g, "") === field.toLowerCase());
      if (match) nextMapping[field] = match;
    }
    setMapping(nextMapping);
  }

  async function run(commit: boolean) {
    const response = await fetch("/api/admin/import/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv, mapping, commit, decisions, status }),
    });
    const data = await response.json();
    if (!response.ok) {
      setReport(data.error || "Import failed.");
      return;
    }
    if (!commit) {
      setHeaders(data.headers);
      setPreview(data.rows);
      setReport("");
      return;
    }
    setReport(`Imported ${data.imported.length}. Rejected ${data.rejected.length}. ${data.rejected.map((row: { row: number; reason: string }) => `Row ${row.row}: ${row.reason}`).join(" ")}`);
  }

  return (
    <div className="space-y-5">
      <h1 className="font-serif text-4xl text-navy-950">Import CSV</h1>
      <p className="text-sm text-slate-600">
        New rows stay unpublished candidates unless you choose another status. Existing products are never overwritten unless you choose Update.
      </p>
      <label className="block text-sm">
        Status for new imported rows
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="mt-1 w-full max-w-sm border border-stone-300 px-3 py-2">
          {PUBLICATION_STATUSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <input type="file" accept=".csv,text/csv" onChange={(event) => event.target.files?.[0] && void onFile(event.target.files[0])} />
      {headers.length > 0 ? (
        <div className="grid gap-3 border border-stone-200 bg-white p-4 md:grid-cols-2">
          {FIELDS.map((field) => (
            <label key={field} className="text-sm">
              {field}
              <select
                value={mapping[field] ?? ""}
                onChange={(event) => setMapping((current) => ({ ...current, [field]: event.target.value }))}
                className="mt-1 w-full border border-stone-300 px-3 py-2"
              >
                <option value="">Not mapped</option>
                {headers.map((header) => (
                  <option key={header} value={header}>
                    {header}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button type="button" onClick={() => void run(false)} className="bg-navy-950 px-4 py-2 text-sm font-semibold text-white md:col-span-2 md:w-fit">
            Preview
          </button>
        </div>
      ) : null}
      {preview.length > 0 ? (
        <div className="space-y-3">
          {preview.map((row) => (
            <div key={row.row} className="border border-stone-200 bg-white p-3 text-sm">
              <p>
                Row {row.row}: {row.input.name || "Unnamed"}
              </p>
              {row.errors.length > 0 ? <p className="text-red-800">{row.errors.join(" ")}</p> : <p>Ready to import as {status}.</p>}
              {row.duplicate ? (
                <label className="mt-2 block">
                  Duplicate of {row.duplicate.name}
                  <select
                    value={decisions[String(row.row)] ?? "skip"}
                    onChange={(event) =>
                      setDecisions((current) => ({ ...current, [String(row.row)]: event.target.value as "skip" | "update" }))
                    }
                    className="ml-2 border border-stone-300 px-2 py-1"
                  >
                    <option value="skip">Skip</option>
                    <option value="update">Update</option>
                  </select>
                </label>
              ) : null}
            </div>
          ))}
          <button type="button" onClick={() => void run(true)} className="bg-navy-950 px-4 py-2 text-sm font-semibold text-white">
            Import valid rows
          </button>
        </div>
      ) : null}
      {report ? <p className="text-sm">{report}</p> : null}
    </div>
  );
}
